/* Famille « Boulangeries », DA « La pâtisserie de créateur » (boulangeries--patisserie, 09/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : chaque gâteau est présenté comme une pièce de joaillerie ou un parfum de luxe. Un écrin de couleur unie
   qui prend la teinte de la création (pistache, framboise, vanille, cacao, citron), la vraie photo vue de dessus qui tourne
   lentement comme sur un présentoir, des macros de la matière dans lesquelles on entre au défilement, des « notes » comme
   un parfum (en tête, au cœur, en fond), une serif fine et très contrastée, une grotesque minuscule en capitales espacées.
   Ce qui bouge : l'ouverture (l'écrin s'ouvre en iris sur la création qui tourne, le nom se compose, puis tout glisse à sa place),
   les présentoirs qui tournent, les fonds qui changent de couleur d'une création à l'autre, les macros qui zooment,
   la carte où chaque pièce choisie prend la vitrine, le gâteau à composer (plaque en chocolat écrite en direct).
   Réglages d'adresse : ?sansbonjour (pas de chargement), ?calme=1 (rien ne bouge), ?fixe=1 (captures),
   ?image=N (le chargement figé à N ms, pour les captures image par image),
   ?date=AAAA-MM-JJ et ?heure=HH:MM (vérifier la saison et les horaires un autre jour). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q), FIXE = /[?&]fixe=1/.test(Q);
  var IMAGE = (Q.match(/[?&]image=(\d+)/) || [])[1];
  IMAGE = IMAGE == null ? null : +IMAGE;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var e = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------------- la date du jour (réglable pour vérifier) ---------------- */
  var REGLE = /[?&](date|heure)=/.test(Q);
  var MAINTENANT = (function () {
    var d = new Date(), m = Q.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)/), h = Q.match(/[?&]heure=(\d\d?):(\d\d)/);
    if (m) d = new Date(+m[1], +m[2] - 1, +m[3], d.getHours(), d.getMinutes());
    if (h) d.setHours(+h[1], +h[2], 0, 0);
    return d;
  })();
  function auj() { return REGLE ? new Date(MAINTENANT.getTime()) : new Date(); }

  /* ---------------- les mots du commerce ---------------- */
  var NOM = F.nom || 'Votre pâtisserie', VILLE = F.ville || '', METIER = F.metier || 'Pâtisserie';
  var TYPE = F.type || 'patisserie';
  var PREST = F.prestations || [];
  var a = function (k) { return PREST.indexOf(k) >= 0; };
  var CHOCO = TYPE === 'chocolatier';
  var SALON = TYPE === 'salon' || a('salon');
  var PAIN = TYPE === 'boulangerie' || a('pain') || a('levain');
  var MOBILE = F.mobile || '', FIXE_T = F.fixe || '', MAIL = F.mail || '';
  var TEL = MOBILE || FIXE_T;
  function intl(n) { n = String(n).replace(/[^\d+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var PH = '../_commun/photos/';
  var P = F.ph || {}, PR = F.pr || {}, CAD = F.cad || {};
  var PRO = F.photos || [];
  var empreinte = (function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; })(F.slug || NOM);
  var METIER_C = METIER.charAt(0).toUpperCase() + METIER.slice(1);

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- horaires ---------------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var HOR = null;
  if (F.horaires) {
    HOR = JOURS.map(function (j) {
      var t = (F.horaires[j] || '').toLowerCase(), r = [], m, re = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|-|a)\s*(\d{1,2})\s*h\s*(\d{2})?/g;
      while ((m = re.exec(t))) r.push([+m[1] * 60 + (+m[2] || 0), +m[3] * 60 + (+m[4] || 0)]);
      return r;
    });
    if (!HOR.some(function (r) { return r.length; })) HOR = null;
  }
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return h ? h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : '') : m + ' min'; }
  function joliJour(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function plages(j) { return HOR[j].map(function (r) { return hm(r[0]) + ' à ' + hm(r[1]); }).join(', '); }
  function statut() {
    if (!HOR) return null;
    var n = auj(), j = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    var r = HOR[j];
    for (var i = 0; i < r.length; i++) if (m >= r[i][0] && m < r[i][1]) return { ouvert: true, fin: r[i][1], reste: r[i][1] - m };
    for (i = 0; i < r.length; i++) if (r[i][0] > m) return { ouvert: false, quand: 'à ' + hm(r[i][0]), dans: r[i][0] - m, pause: i > 0 };
    for (var k = 1; k <= 7; k++) {
      var jj = (j + k) % 7;
      if (HOR[jj].length) return { ouvert: false, quand: (k === 1 ? 'demain' : JOURS[jj]) + ' à ' + hm(HOR[jj][0][0]) };
    }
    return null;
  }
  function statutTexte() {
    var s = statut();
    if (!s) return { cls: 'inconnu', mot: 'Vos horaires', court: 'Ici, vos horaires', long: 'Ouvert ou fermé : le site le dira tout seul, à la minute près.' };
    if (s.ouvert) return { cls: s.reste <= 45 ? 'bientot' : 'ouvert', mot: 'Ouvert', court: 'Ouvert, ferme dans ' + duree(s.reste), long: 'Jusqu’à ' + hm(s.fin) + ' aujourd’hui' };
    return { cls: 'ferme', mot: 'Fermé', court: s.pause ? 'Fermé, rouvre ' + s.quand : 'Fermé, rouvre ' + s.quand, long: s.dans != null && s.dans <= 90 ? 'Rouvre dans ' + duree(s.dans) : 'On rouvre ' + s.quand };
  }
  function fermetures() {
    if (!HOR) return '';
    var f = ORDRE.filter(function (j) { return !HOR[j].length; }).map(function (j) { return JOURS[j]; });
    if (!f.length) return 'Ouvert tous les jours';
    if (f.length === 1) return 'Fermé le ' + f[0];
    return 'Fermé le ' + f.slice(0, -1).join(', le ') + ' et le ' + f[f.length - 1];
  }
  function ouvertLe(d) { return !HOR || HOR[d.getDay()].length > 0; }

  /* ---------------- la saison, calculée à la date du jour ---------------- */
  function paques(y) {
    var a1 = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e1 = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a1 + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e1 + 2 * i - h - k) % 7, m = Math.floor((a1 + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function plus(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function jours(d1, d2) { return Math.round((Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate()) - Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate())) / 864e5); }
  function epiphanie(y) { var d = new Date(y, 0, 2); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); return d; }
  function dernierDimanche(y, m) { var d = new Date(y, m + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function saison() {
    var d = auj(), y = d.getFullYear(), m = d.getMonth(), j = new Date(y, m, d.getDate());
    var p = paques(y), noel = new Date(y, 11, 25), epi = epiphanie(y), meres = dernierDimanche(y, 4);
    var compte = function (cible, quoi) { var n = jours(j, cible); return n <= 0 ? { n: 0, mot: quoi + ', c’est aujourd’hui' } : { n: n, mot: (n === 1 ? 'jour avant ' : 'jours avant ') + quoi }; };
    if (m === 11 && d.getDate() <= 24) return CHOCO ?
      { k: 'buche', s: 'chocolat', mois: 'Décembre', t: 'Les chocolats de Noël', p: 'Ballotins, truffes, mendiants et orangettes : la boîte qu’on offre et celle qu’on garde pour soi. Les plus beaux coffrets partent les premiers.', c: compte(noel, 'Noël'), bt: 'Réserver mes chocolats', occ: 'noel' } :
      { k: 'buche', s: 'chocolat', mois: 'Décembre', t: 'La bûche de Noël', p: 'Pâtissière, glacée ou tout chocolat : la bûche se commande quelques jours avant, pour être sûr de l’avoir le soir du réveillon.', c: compte(noel, 'Noël'), bt: 'Commander ma bûche', occ: 'noel' };
    if (m === 11 || (m === 0 && d.getDate() <= 31)) {
      var ep = m === 11 ? epiphanie(y + 1) : epi;
      return { k: 'galette', s: 'caramel', mois: 'Janvier', t: 'La galette des rois', p: 'Frangipane fondante sous un feuilletage doré et rayé à la main du couteau, avec sa fève et sa couronne. L’Épiphanie tombe le dimanche ' + ep.getDate() + ' janvier.', c: jours(j, ep) >= 0 ? compte(ep, 'l’Épiphanie') : { n: null, mot: 'Tout le mois de janvier' }, bt: 'Réserver ma galette', occ: 'fete' };
    }
    if (jours(j, p) >= 0 && jours(j, p) <= 50) return { k: 'paques', s: 'chocolat', mois: 'Le printemps', t: CHOCO ? 'Les chocolats de Pâques' : 'Pâques, en chocolat', p: 'Œufs, poules, cloches et fritures : moulés et décorés à l’atelier, à cacher dans le jardin le matin de Pâques.', c: compte(p, 'Pâques'), bt: 'Réserver pour Pâques', occ: 'fete' };
    if (m <= 5) return { k: 'fraisier', s: 'fruits', mois: 'Le printemps', t: 'Le fraisier', p: 'Les premières fraises de saison, une crème mousseline vanille et une génoise légère : le gâteau du printemps, jusqu’à la fin de juin.', c: m === 4 && jours(j, meres) >= 0 ? compte(meres, 'la fête des mères') : { n: null, mot: 'Toute la saison des fraises' }, bt: 'Commander un fraisier', occ: 'anniv' };
    if (m <= 7) return { k: 'ete', s: 'fruits', mois: 'L’été', t: 'Les tartes de l’été', p: 'Abricots rôtis, pêches de vigne, framboises et myrtilles posées une à une : les fruits changent au fil du marché.', c: { n: null, mot: 'Au fil des fruits' }, bt: 'Commander une tarte', occ: 'fete' };
    return { k: m === 10 ? 'marron' : 'automne', s: 'caramel', mois: 'L’automne', t: m === 10 ? 'Le Mont-Blanc et les marrons' : 'Les pommes et les figues', p: m === 10 ? 'Crème de marron, chantilly légère et meringue croquante : le gâteau des premiers froids.' : 'Tarte fine aux pommes, tatin au caramel, figues rôties : l’automne se croque.', c: { n: null, mot: 'Toute la saison' }, bt: 'Commander', occ: 'fete' };
  }
  var SAISON = saison();

  /* ---------------- les saveurs et leurs écrins ---------------- */
  var SAV = {
    framboise: 'Framboise', pistache: 'Pistache', vanille: 'Vanille', chocolat: 'Chocolat', citron: 'Citron', caramel: 'Caramel', fruits: 'Fruits rouges'
  };
  var SAV_ORDRE = ['framboise', 'pistache', 'vanille', 'chocolat', 'citron', 'caramel', 'fruits'];
  function rondDe(s) { return P['rond-' + s] || P['rond-vanille'] || P.vedette; }

  /* ---------------- la collection, selon le métier ---------------- */
  var COLL = CHOCO ? [
    { s: 'chocolat', nom: 'Le bonbon praliné', sous: 'Noisette du Piémont, caramélisée', n: ['Cacao amer', 'Praliné noisette à l’ancienne', 'Croustillant feuilleté'], ph: 'piece-bonbons' },
    { s: 'caramel', nom: 'Le caramel au beurre salé', sous: 'Coulant, sous une fine coque', n: ['Fleur de sel', 'Caramel coulant', 'Chocolat au lait'], ph: 'macro-caramel' },
    { s: 'framboise', nom: 'La ganache framboise', sous: 'Fruitée, presque acidulée', n: ['Framboise', 'Ganache chocolat blanc', 'Coque chocolat noir'], ph: 'rond-framboise' },
    { s: 'vanille', nom: 'Les tablettes', sous: 'Blanc vanillé, noir grand cru', n: ['Vanille en gousse', 'Chocolat noir grand cru', 'Une pointe de fleur de sel'], ph: 'piece-tablette' },
    { s: 'chocolat', nom: 'La tarte au chocolat', sous: 'Ganache coulée, cacao poudré', n: ['Poudre de cacao', 'Ganache grand cru', 'Pâte sucrée au cacao'], ph: 'rond-chocolat' }
  ] : [
    { s: 'pistache', nom: 'L’éclair pistache', sous: 'Glaçage vert tendre, éclats torréfiés', n: ['Pistache grillée', 'Crème pâtissière à la pistache', 'Pâte à choux croustillante'], ph: 'piece-pistache' },
    { s: 'framboise', nom: 'La tarte framboise', sous: 'Les fruits posés un à un', n: ['Framboises fraîches', 'Crème vanille', 'Sablé breton'], ph: 'rond-framboise' },
    { s: 'chocolat', nom: 'Le grand chocolat', sous: 'Ganache noire, cacao intense', n: ['Cacao en poudre', 'Ganache chocolat noir', 'Pâte sucrée croustillante'], ph: 'rond-chocolat' },
    { s: 'citron', nom: 'La tarte au citron', sous: 'Meringue brûlée au chalumeau', n: ['Zeste de citron', 'Crémeux citron', 'Sablé croustillant'], ph: 'rond-citron' },
    { s: 'vanille', nom: 'L’entremets vanille', sous: 'Crème pochée, cœur fondant', n: ['Gousse de vanille', 'Mousse légère à la vanille', 'Biscuit moelleux'], ph: 'rond-vanille' }
  ];
  COLL = COLL.filter(function (c) { return P[c.ph]; });
  // la vedette de l'accueil : une création de la collection, toujours la même pour ce commerce
  var RONDS = COLL.filter(function (c) { return CAD[P[c.ph]]; });
  var VED = RONDS[empreinte % Math.max(1, RONDS.length)] || { s: 'vanille', nom: 'La création', ph: 'vedette', n: ['', '', ''] };
  var VED_PH = P[VED.ph] && CAD[P[VED.ph]] ? VED.ph : 'vedette';

  /* ---------------- la carte (celle de la fiche, sinon des pièces types sans prix) ---------------- */
  var CARTE_FICHE = F.carte || null;
  var RAYONS = [];
  function rayon(cle, titre, def) {
    var l = CARTE_FICHE && CARTE_FICHE[cle] && CARTE_FICHE[cle].length ? CARTE_FICHE[cle] : (CARTE_FICHE && CARTE_FICHE[cle] ? [] : def);
    if (l && l.length) RAYONS.push({ cle: cle, titre: titre, l: l.map(function (x) { return typeof x === 'string' ? { nom: x } : x; }) });
  }
  if (CHOCO) {
    rayon('chocolats', 'Les bonbons', [{ nom: 'Pralinés', texte: 'noisette, amande, sésame' }, { nom: 'Ganaches', texte: 'framboise, passion, thé fumé' }, { nom: 'Caramels coulants', texte: 'au beurre salé' }, { nom: 'Truffes', texte: 'roulées dans le cacao' }]);
    rayon('tablettes', 'Les tablettes', [{ nom: 'Noir intense', texte: 'grand cru' }, { nom: 'Lait noisettes', texte: 'noisettes entières' }, { nom: 'Blanc pistache', texte: 'pistaches torréfiées' }]);
    rayon('gourmandises', 'Les gourmandises', [{ nom: 'Mendiants', texte: 'fruits secs et chocolat noir' }, { nom: 'Orangettes', texte: 'écorces confites enrobées' }, { nom: 'Pâtes de fruits', texte: 'les fruits de saison' }, { nom: 'Pâte à tartiner', texte: 'noisette et cacao' }]);
    rayon('patisseries', 'Les pâtisseries', [{ nom: 'Tarte au chocolat' }, { nom: 'Éclair au chocolat' }]);
  } else {
    rayon('patisseries', 'Les pièces', [{ nom: 'Éclair', texte: 'chocolat, café ou vanille' }, { nom: 'Paris-Brest', texte: 'praliné noisette' }, { nom: 'Mille-feuille', texte: 'crème vanille, feuilletage caramélisé' }, { nom: 'Tarte au citron meringuée' }, { nom: 'Tarte aux fruits de saison' }, { nom: 'Macarons', texte: 'à l’unité ou en coffret' }]);
    rayon('gateaux', 'Les entremets', [{ nom: 'Fraisier', texte: 'au printemps' }, { nom: 'Framboisier' }, { nom: 'Trois chocolats' }, { nom: 'Entremets pistache' }, { nom: 'Saint-Honoré', texte: 'choux caramélisés, crème chiboust' }]);
    rayon('viennoiseries', 'Les viennoiseries', [{ nom: 'Croissant', texte: 'pur beurre' }, { nom: 'Pain au chocolat' }, { nom: 'Pain aux raisins' }, { nom: 'Chausson aux pommes' }, { nom: 'Brioche' }]);
    if (PAIN) rayon('pains', 'Les pains', [{ nom: 'Baguette de tradition' }, { nom: 'Pain de campagne' }, { nom: 'Pain au levain' }]);
    if (SALON) rayon('salon', 'Au salon de thé', [{ nom: 'Thés et infusions', texte: 'une belle carte, en théière' }, { nom: 'Chocolat chaud', texte: 'à l’ancienne' }, { nom: 'La part de gâteau du jour' }]);
    if (CARTE_FICHE && CARTE_FICHE.midi) rayon('midi', 'Le midi', []);
  }
  function saveurDe(nom) {
    var n = (nom || '').toLowerCase();
    if (/pistach/.test(n)) return 'pistache';
    if (/citron|passion|agrume|orange/.test(n)) return 'citron';
    if (/fraise|fraisier|framboi|fruits rouges|fruit/.test(n)) return 'framboise';
    if (/chocolat|cacao|noir|truffe|opéra|ganache|forêt|mendiant/.test(n)) return 'chocolat';
    if (/caramel|praliné|paris|noisette|pomme|galette|tatin|croissant|pain|brioche|viennois|chausson|baguette|levain|campagne/.test(n)) return 'caramel';
    return 'vanille';
  }
  function photoDe(nom) {
    var n = (nom || '').toLowerCase();
    var t = [[/éclair|eclair/, 'piece-eclair'], [/macaron/, 'piece-macarons'], [/paris/, 'piece-parisbrest'], [/mille/, 'piece-millefeuille'],
      [/croissant|viennois|chausson|raisins|pain au chocolat/, 'macro-feuilletage'], [/bonbon|praliné|ganache|truffe/, 'piece-bonbons'], [/tablette/, 'macro-chocolat'], [/thé|infusion/, 'maison-the']];
    for (var i = 0; i < t.length; i++) if (t[i][0].test(n) && P[t[i][1]]) return t[i][1];
    var sv = saveurDe(nom);
    return P['rond-' + sv] ? 'rond-' + sv : sv === 'pistache' && P['piece-pistache'] ? 'piece-pistache' : 'rond-vanille';
  }

  /* ---------------- petites briques ---------------- */
  function src(k) { return PH + P[k] + '.webp'; }
  function img(k, cls, alt, tard) {
    if (!P[k]) return '';
    return '<img class="' + (cls || '') + '" src="' + PH + P[k] + '-800.webp" srcset="' + PH + P[k] + '-800.webp 800w, ' + src(k) + ' 1600w" sizes="(max-width: 700px) 100vw, 60vw" alt="' + e(alt || '') + '"' + (tard ? ' loading="lazy"' : '') + ' decoding="async">';
  }
  // un présentoir : la photo vue de dessus, recadrée en cercle sur la pièce, qui tourne lentement
  function rond(k, cls, alt, tard) {
    var cle = P[k];
    if (!cle) return '<div class="rond vide ' + (cls || '') + '"><span>Ici, la photo de votre création</span></div>';
    var c = CAD[cle] || [0.5, 0.5, Math.min(1, 1 / (PR[cle] || 1))], r = PR[cle] || 1;
    var w = 100 / c[2], l = 50 - c[0] * w, t = 50 - c[1] * w / r;
    return '<div class="rond ' + (CAD[cle] ? '' : 'immobile ') + (cls || '') + '"><div class="tourne"><img src="' + PH + cle + '-800.webp" srcset="' + PH + cle + '-800.webp 800w, ' + PH + cle + '.webp 1600w" sizes="(max-width: 700px) 90vw, 50vw" alt="' + e(alt || '') + '"' + (tard ? ' loading="lazy"' : '') + ' decoding="async" style="width:' + w.toFixed(2) + '%;left:' + l.toFixed(2) + '%;top:' + t.toFixed(2) + '%"></div></div>';
  }
  // un titre dont les mots montent dans leur masque à l'arrivée
  function titre(t, tag, cls) {
    var i = 0;
    var html = String(t).split(/(<em>.*?<\/em>)/).map(function (part) {
      var em = /^<em>/.test(part);
      var txt = part.replace(/<\/?em>/g, '');
      return txt.split(/\s+/).filter(Boolean).map(function (m) {
        return '<span class="m"><span style="--i:' + (i++) + '">' + (em ? '<em>' + e(m) + '</em>' : e(m)) + '</span></span>';
      }).join(' ');
    }).join(' ');
    return '<' + (tag || 'h2') + ' class="titre ' + (cls || '') + '">' + html + '</' + (tag || 'h2') + '>';
  }
  function petit(t) { return '<p class="sur">' + t + '</p>'; }
  // le nom, composé comme un logotype : lettres séparées pour l'ouverture, mots insécables
  function logotype(cls) {
    var mots = NOM.split(/\s+/), k = 0;
    return '<span class="logo ' + (cls || '') + '">' + mots.map(function (m) {
      return '<span class="lm">' + Array.prototype.map.call(m, function (ch) { return '<span class="ll" style="--k:' + (k++) + '">' + e(ch) + '</span>'; }).join('') + '</span>';
    }).join(' ') + '</span>';
  }
  var LONG = NOM.length;
  var TAILLE_NOM = LONG <= 10 ? 'n1' : LONG <= 16 ? 'n2' : LONG <= 24 ? 'n3' : LONG <= 32 ? 'n4' : 'n5';
  var PROSPECT_TXT = PRO.length ? '' : '<span class="illus">Photos d’illustration, à remplacer par les vôtres</span>';
  function prix(x) { return x && x.prix ? '<span class="prix">' + e(x.prix) + '</span>' : '<span class="prix attente">Ici, votre prix</span>'; }

  /* ---------------- le contact ---------------- */
  function liens(texte, sujet) {
    var t = encodeURIComponent(texte), r = [];
    if (MOBILE) r.push('<a class="bt plein" href="sms:' + intl(MOBILE) + '?body=' + t + '">Envoyer par SMS</a>');
    if (MAIL) r.push('<a class="bt" href="mailto:' + e(MAIL) + '?subject=' + encodeURIComponent(sujet || 'Commande') + '&body=' + t + '">Envoyer par mail</a>');
    if (TEL) r.push('<a class="bt' + (r.length ? '' : ' plein') + '" href="tel:' + intl(TEL) + '">Appeler, ' + e(TEL) + '</a>');
    if (!r.length) r.push('<span class="bt attente">Ici, votre numéro</span>');
    return r.join('');
  }

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'collection', nom: 'La collection', s: VED.s },
    { id: 'creations', nom: CHOCO ? 'Les chocolats' : 'Les créations', s: 'framboise' },
    { id: 'commande', nom: 'Sur commande', s: 'pistache' },
    { id: 'maison', nom: 'La maison', s: 'vanille' }
  ];

  var st = statutTexte();
  var HERO_TXT = F.description || (CHOCO ? 'Des chocolats travaillés comme des bijoux, à offrir ou à garder pour soi' :
    SALON ? 'Des pâtisseries de créateur, à emporter ou à savourer au salon, avec un thé' :
    PAIN ? 'Le pain du jour et des pâtisseries de créateur, pensées comme des bijoux' : 'Des pâtisseries de créateur, pensées comme des bijoux, et vos gâteaux sur commande') + (VILLE && !F.description ? ', à ' + VILLE + '.' : (F.description ? '' : '.'));
  var LIGNE_METIER = METIER_C + (VILLE ? ', ' + VILLE : '');

  function entete() {
    return '<div class="bandeau"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
      '<header class="tete" data-sav="' + VED.s + '"><a class="marque" href="#collection" data-page="collection"><span class="marque-nom">' + e(NOM) + '</span><span class="marque-sous">' + e(LIGNE_METIER) + '</span></a>' +
      '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
      '<a class="etat ' + st.cls + '" href="#maison" data-page="maison"><i></i><span class="etat-mot">' + e(st.court) + '</span></a>' +
      '<button class="menu-bt" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
      '<div class="menu" id="menu" hidden><div class="menu-fond"></div><nav>' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-page="' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') +
      '</nav><p class="menu-etat ' + st.cls + '"><i></i>' + e(st.court) + '</p>' + (TEL ? '<a class="menu-tel" href="tel:' + intl(TEL) + '">' + e(TEL) + '</a>' : '') + '</div>';
  }

  /* ----- La collection (accueil) ----- */
  function pageCollection() {
    var mots = NOM.split(/\s+/);
    var hero = '<section class="hero" data-sav="' + VED.s + '">' +
      '<div class="hero-texte">' + petit(e(LIGNE_METIER)) + '<h1 class="hero-nom ' + TAILLE_NOM + '">' + logotype() + '</h1>' +
      '<p class="hero-phrase">' + e(HERO_TXT) + '</p>' +
      '<div class="hero-actions"><a class="bt plein" href="#commande" data-page="commande">' + (CHOCO ? 'Passer commande' : 'Commander un gâteau') + '</a><a class="bt" href="#maison" data-page="maison">Horaires et adresse</a></div>' +
      '<p class="hero-etat ' + st.cls + '"><i></i><b class="js-etat-court">' + e(st.court) + '</b><span class="js-etat-long">' + e(st.long) + '</span></p></div>' +
      '<figure class="hero-ecrin">' + (PRO.length && H.classList.contains('disp-c') ? '' : '') + rond(VED_PH, 'hero-rond', VED.nom) +
      '<figcaption><span class="ref">N° 01</span><span>' + e(VED.nom) + '</span><span class="illus">photo d’illustration</span></figcaption></figure>' +
      (PRO.length ? '<div class="hero-macro"><div class="zoom" data-zoom="0.22"><img src="' + e(PRO[0].f) + '" alt=""></div></div>' : P['hero-macro'] ? '<div class="hero-macro"><div class="zoom" data-zoom="0.22">' + img('hero-macro', '', '') + '</div></div>' : '') +
      '</section>';

    var auj1 = auj();
    var jourTxt = JOURS[auj1.getDay()];
    var aujourdhui = '<section class="aujour" data-sav="' + VED.s + '"><div class="aujour-in">' +
      '<p class="sur">Aujourd’hui, ' + e(joliJour(auj1)) + '</p>' +
      '<p class="aujour-grand js-etat-phrase">' + phraseAujourdhui() + '</p>' +
      '<div class="aujour-cote"><p><span class="sur">Le dimanche</span><b>' + (HOR ? (HOR[0].length ? e(plages(0)) : 'Fermé') : '<span class="attente">Ici, vos horaires du dimanche</span>') + '</b></p>' +
      '<p><span class="sur">L’adresse</span><b>' + (F.adresse ? e(F.adresse) + (VILLE ? ', ' + e(VILLE) : '') : '<span class="attente">Ici, votre adresse</span>' + (VILLE ? ', ' + e(VILLE) : '')) + '</b></p>' +
      '<a class="lien" href="#maison" data-page="maison">Toute la semaine</a></div></div></section>';

    var S = SAISON;
    var moment = '<section class="moment" data-sav="' + S.s + '"><div class="moment-photo"><div class="zoom" data-zoom="0.28">' + img('saison-' + S.k, '', S.t, true) + '</div>' +
      '<span class="legende">La création du moment, photo d’illustration</span></div>' +
      '<div class="moment-texte">' + petit(e(S.mois) + ', la création du moment') + titre(S.t, 'h2', 'grand') +
      '<p class="corps">' + e(S.p) + '</p>' +
      (S.c.n != null ? '<p class="compte"><b class="chiffre" data-compte="' + S.c.n + '">' + S.c.n + '</b><span>' + e(S.c.mot) + '</span></p>' : '<p class="compte"><span>' + e(S.c.mot) + '</span></p>') +
      '<a class="bt plein" href="#commande" data-page="commande" data-occ="' + S.occ + '">' + e(S.bt) + '</a></div></section>';

    var coll = '<section class="collection" data-sav="' + COLL[0].s + '">' +
      '<div class="coll-tete">' + petit('La collection') + titre(CHOCO ? 'Chaque chocolat, <em>une pièce</em>' : 'Chaque gâteau, <em>une pièce</em>', 'h2', 'grand') +
      '<p class="corps">Comme chez un joaillier : une création, sa couleur, ses notes. Faites défiler, la vitrine change de teinte.</p></div>' +
      COLL.map(function (c, i) {
        return '<article class="piece' + (i % 2 ? ' inverse' : '') + '" data-s="' + c.s + '">' +
          '<div class="piece-visuel">' + (P[c.ph] && CAD[P[c.ph]] ? rond(c.ph, '', c.nom, true) : '<div class="piece-cadre"><div class="zoom" data-zoom="0.2">' + img(c.ph, '', c.nom, true) + '</div></div>') + '</div>' +
          '<div class="piece-texte"><p class="ref">N° ' + (i < 9 ? '0' : '') + (i + 1) + ', ' + e(SAV[c.s] || '') + '</p>' + titre(c.nom, 'h3', 'moyen') + '<p class="piece-sous">' + e(c.sous) + '</p>' +
          '<dl class="notes"><div><dt>En tête</dt><dd>' + e(c.n[0]) + '</dd></div><div><dt>Au cœur</dt><dd>' + e(c.n[1]) + '</dd></div><div><dt>En fond</dt><dd>' + e(c.n[2]) + '</dd></div></dl>' +
          '<p class="piece-pied"><span class="prix attente">Ici, votre prix</span><a class="lien" href="#commande" data-page="commande" data-sav-choix="' + c.s + '">En grand format, sur commande</a></p></div></article>';
      }).join('') + '<p class="coll-suite"><a class="lien" href="#creations" data-page="creations">Toute la carte</a></p><p class="coll-note">Créations et photos d’illustration : la collection se remplit de vos pièces, de vos noms et de vos prix.</p></section>';

    var MAT = [['macro-glacage', 'Le glaçage miroir', 'Coulé à la bonne température, pour qu’il reflète la lumière.'],
      ['macro-feuilletage', 'Le feuilletage', 'Le beurre et la pâte, pliés et repliés, jusqu’à des centaines de feuillets.'],
      ['macro-creme', 'La crème pochée', 'À la douille, d’un seul geste, chaque pointe à sa place.'],
      ['macro-chocolat', 'Le chocolat', 'Tempéré pour briller et casser net.'],
      ['macro-sucre', 'Le sucre glace', 'La dernière touche, juste avant la vitrine.']].filter(function (m) { return P[m[0]]; });
    var MATV = innerWidth < 761 ? MAT.slice(0, 3) : MAT; /* 10/12 : trois matières au téléphone */
    var matiere = '<section class="matiere" style="--n:' + MATV.length + '"><div class="mat-colle">' +
      MATV.map(function (m, i) { return '<div class="mat-img" data-i="' + i + '">' + img(m[0], '', m[1], true) + '</div>'; }).join('') +
      '<div class="mat-voile"></div><div class="mat-texte">' + petit('La matière') +
      '<div class="mat-mots">' + MATV.map(function (m, i) { return '<div class="mat-mot" data-i="' + i + '"><p class="mat-titre">' + e(m[1]) + '</p><p class="mat-corps">' + e(m[2]) + '</p></div>'; }).join('') + '</div>' +
      '<div class="mat-jauge">' + MATV.map(function (m, i) { return '<i data-i="' + i + '"></i>'; }).join('') + '</div></div></div></section>';

    var appel = '<section class="appel" data-sav="framboise"><div class="appel-in">' + petit('Sur commande') +
      titre('Un gâteau pour <em>un jour précis</em> ?', 'h2', 'grand') +
      '<p class="corps">Anniversaire, baptême, mariage, pièce montée : composez-le ici, au moins 48 heures avant.</p>' +
      '<a class="bt plein" href="#commande" data-page="commande">Composer mon gâteau</a></div>' +
      '<div class="appel-rond">' + rond(COLL.length > 1 && CAD[P[(RONDS[(empreinte + 1) % RONDS.length] || VED).ph]] ? (RONDS[(empreinte + 1) % RONDS.length] || VED).ph : 'rond-framboise', '', '', true) + '</div></section>';

    return '<section class="page" id="p-collection" data-page="collection">' + hero + aujourdhui + moment + coll + matiere + appel + '</section>';
  }
  function phraseAujourdhui() {
    var s = statut(), n = auj();
    if (!HOR) return 'Ici, vos horaires du jour. <em>Ouvert ou fermé</em>, le site le dira tout seul.';
    var j = n.getDay();
    if (s && s.ouvert) return (HOR[j].length ? 'De ' + e(plages(j)) + '. ' : '') + '<em>Ferme dans ' + duree(s.reste) + '.</em>';
    if (s && s.dans != null) return 'Fermé pour l’instant. <em>Rouvre ' + e(s.quand) + '.</em>';
    if (s) return 'Fermé aujourd’hui. <em>On rouvre ' + e(s.quand) + '.</em>';
    return 'Fermé.';
  }

  /* ----- Les créations (la carte) ----- */
  function pageCreations() {
    var r0 = RAYONS[0] || { l: [] };
    var premier = r0.l[0] ? r0.l[0].nom : '';
    return '<section class="page" id="p-creations" data-page="creations">' +
      '<div class="carte" data-sav="' + saveurDe(premier) + '">' +
      '<div class="carte-vitrine"><div class="vitrine-in">' +
      '<div class="vitrine-rond">' + rond(photoDe(premier), '', premier) + '</div>' +
      '<p class="vitrine-nom js-vnom">' + e(premier) + '</p><p class="vitrine-sav js-vsav">' + e(SAV[saveurDe(premier)]) + '</p>' +
      '<p class="illus">photo d’illustration</p></div></div>' +
      '<div class="carte-liste">' + petit(CHOCO ? 'La carte de l’atelier' : 'La carte de la maison') +
      titre('Pièce <em>par pièce</em>', 'h1', 'grand') +
      '<p class="corps">' + (CARTE_FICHE ? 'Touchez une pièce : elle prend la vitrine.' : 'Touchez une pièce : elle prend la vitrine. La carte et les prix seront les vôtres.') + '</p>' +
      '<div class="rayons" role="tablist">' + RAYONS.map(function (r, i) { return '<button type="button" role="tab" aria-selected="' + (i ? 'false' : 'true') + '" data-r="' + i + '">' + e(r.titre) + '</button>'; }).join('') + '</div>' +
      RAYONS.map(function (r, i) {
        return '<ol class="liste' + (i ? '' : ' active') + '" data-r="' + i + '">' + r.l.map(function (x, j) {
          return '<li><button type="button" class="art" data-nom="' + e(x.nom) + '"><span class="art-ref">Réf. ' + (i + 1) + (j < 9 ? '0' : '') + (j + 1) + '</span>' +
            '<span class="art-nom">' + e(x.nom) + '</span>' + (x.texte ? '<span class="art-txt">' + e(x.texte) + '</span>' : '') + prix(x) + '</button></li>';
        }).join('') + '</ol>';
      }).join('') +
      '<p class="carte-note">' + (PAIN ? 'Le pain et les viennoiseries, chaque matin. ' : '') + 'Les pièces changent avec les saisons et les arrivages.</p>' +
      '</div></div>' + pageCreationsSuite() + '</section>';
  }
  function pageCreationsSuite() {
    var ph = PRO.length ? PRO.slice(0, 6) : null;
    return '<div class="atelier" data-sav="caramel"><div class="atelier-texte">' + petit('L’atelier') + titre('Le geste, <em>au millimètre</em>', 'h2', 'grand') +
      '<p class="corps">' + (CHOCO ? 'Le chocolat se tempère, se moule, se décore. Chaque bonbon passe par les mains avant d’entrer dans sa boîte.' :
        'Une crème montée au bon moment, une pâte qui repose la nuit, des fruits choisis le matin : la pâtisserie se fait avant l’aube, et se goûte dans la journée.') + '</p></div>' +
      '<div class="atelier-photos">' + (ph ? ph.slice(0, 3).map(function (p, i) { return '<figure class="ap ap' + i + '"><div class="zoom" data-zoom="0.16"><img src="' + e(p.f) + '" alt="" loading="lazy"></div></figure>'; }).join('') :
        ['macro-creme', 'macro-feuilletage', 'macro-sucre'].map(function (k, i) { return '<figure class="ap ap' + i + '"><div class="zoom" data-zoom="0.16">' + img(k, '', '', true) + '</div></figure>'; }).join('')) +
      '</div></div>';
  }

  /* ----- Sur commande : composer son gâteau ----- */
  var OCC = [['anniv', 'Un anniversaire'], ['mariage', 'Un mariage'], ['bapteme', 'Un baptême'], ['fete', 'Une fête de famille'], ['noel', 'Noël'], ['plaisir', 'Pour le plaisir']];
  if (!(auj().getMonth() === 11)) OCC = OCC.filter(function (o) { return o[0] !== 'noel'; });
  function pageCommande() {
    return '<section class="page" id="p-commande" data-page="commande"><div class="compo" data-sav="framboise">' +
      '<div class="compo-visuel"><div class="compo-colle">' +
      '<div class="gateau"><div class="gateau-taille">' + SAV_ORDRE.map(function (s) { return '<div class="g-rond" data-s="' + s + '">' + rond(P['rond-' + s] ? 'rond-' + s : 'rond-vanille', '', '', true) + '</div>'; }).join('') +
      '<div class="plaque"><span class="plaque-txt" aria-live="polite"></span></div></div></div>' +
      '<p class="compo-legende"><span class="js-diam">20 cm de diamètre</span><span class="js-parts">8 parts</span><span class="js-savs">Framboise</span></p>' +
      '</div></div>' +
      '<form class="compo-form" novalidate>' + petit('Sur commande') + titre('Composer <em>votre gâteau</em>', 'h1', 'grand') +
      '<p class="corps">Choisissez, le gâteau se compose à côté, puis envoyez la commande par SMS ou par mail.</p>' +
      '<fieldset><legend>L’occasion</legend><div class="choix" data-champ="occ">' + OCC.map(function (o, i) { return '<button type="button" aria-pressed="' + (i ? 'false' : 'true') + '" data-v="' + o[0] + '">' + e(o[1]) + '</button>'; }).join('') + '</div>' +
      '<p class="aide js-occ-aide"></p></fieldset>' +
      '<fieldset><legend>Combien de parts ?</legend><div class="parts"><output class="parts-n">8</output><input type="range" min="4" max="40" step="2" value="8" aria-label="Nombre de parts"></div></fieldset>' +
      '<fieldset><legend>Les saveurs <small>(deux au plus)</small></legend><div class="choix saveurs" data-champ="sav">' + SAV_ORDRE.map(function (s, i) { return '<button type="button" aria-pressed="' + (i ? 'false' : 'true') + '" data-v="' + s + '" data-sav="' + s + '"><i></i>' + e(SAV[s]) + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Le mot sur la plaque en chocolat</legend><input class="champ" type="text" maxlength="26" name="plaque" placeholder="Joyeux anniversaire Léa" autocomplete="off"></fieldset>' +
      '<fieldset><legend>Pour quand ?</legend><input class="champ" type="date" name="date"><p class="aide js-date-aide"></p></fieldset>' +
      '<fieldset class="duo"><label><span>Votre prénom</span><input class="champ" type="text" name="prenom" autocomplete="given-name"></label>' +
      '<label><span>Un mot <small>(facultatif)</small></span><input class="champ" type="text" name="mot" placeholder="sans gluten, une bougie..."></label></fieldset>' +
      '<div class="bon"><p class="sur">Votre demande</p><p class="bon-txt js-bon"></p><div class="bon-actions js-bon-actions"></div>' +
      '<p class="bon-note">' + (TEL ? 'La pâtisserie vous confirme le prix et l’heure de retrait.' : 'Ici, votre numéro : la demande partira directement vers vous.') + '</p></div>' +
      '</form></div>' +
      '<div class="pieces-montees" data-sav="vanille">' + (P['commande-mariage'] ? '<div class="pm-photo"><div class="zoom" data-zoom="0.2">' + img('commande-mariage', '', '', true) + '</div></div>' : '') +
      '<div class="pm-texte">' + petit('Les grands jours') + titre('Pièces montées, <em>wedding cakes</em>', 'h2', 'grand') +
      '<p class="corps">Pour un mariage ou une communion, on en parle de vive voix : le nombre d’invités, les couleurs, la présentation. Comptez plutôt deux à trois semaines.</p>' +
      (TEL ? '<a class="bt" href="tel:' + intl(TEL) + '">En parler, ' + e(TEL) + '</a>' : '') + '</div></div></section>';
  }

  /* ----- La maison ----- */
  function pageMaison() {
    var s = statut(), n = auj();
    var semaine = ORDRE.map(function (j) {
      var ici = j === n.getDay();
      var v = HOR ? (HOR[j].length ? e(plages(j)) : 'Fermé') : '<span class="attente">Ici, vos horaires</span>';
      return '<li class="' + (ici ? 'ici' : '') + (HOR && !HOR[j].length ? ' clos' : '') + (j === 0 ? ' dim' : '') + '"><span class="j">' + JOURS[j] + (ici ? ' <small>aujourd’hui</small>' : '') + '</span><span class="h">' + v + '</span></li>';
    }).join('');
    var photos = PRO.length ? PRO : ['maison-a', 'maison-b', 'maison-c'].filter(function (k) { return P[k]; }).map(function (k) { return { k: k, r: PR[P[k]] || 1.4 }; });
    var gal = '<div class="galerie g' + Math.min(photos.length, 6) + '">' + photos.slice(0, 12).map(function (p, i) {
      return '<figure style="--r:' + (p.r || 1.4) + '"><div class="zoom" data-zoom="0.12">' + (p.f ? '<img src="' + e(p.f) + '" alt="" loading="lazy">' : img(p.k, '', '', true)) + '</div></figure>';
    }).join('') + '</div>';
    var adr = F.adresse ? e(F.adresse) : '<span class="attente">Ici, votre adresse</span>';
    var carte = F.adresse ? 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(F.adresse + ', ' + (F.cp ? F.cp + ' ' : '') + VILLE) : '';
    return '<section class="page" id="p-maison" data-page="maison">' +
      '<div class="maison-tete" data-sav="vanille"><div class="mt-gauche">' + petit('La maison, ' + e(VILLE)) +
      '<p class="mt-etat ' + st.cls + ' js-mt-etat">' + (s ? (s.ouvert ? 'Ouvert' : 'Fermé') : '<span class="attente-mot">Ouvert ?</span>') + '</p>' +
      '<p class="mt-phrase js-etat-phrase">' + phraseAujourdhui() + '</p>' + (HOR ? '<p class="mt-ferme">' + e(fermetures()) + '.</p>' : '') + '</div>' +
      '<ol class="semaine">' + semaine + '</ol></div>' +
      '<div class="venir" data-sav="pistache"><div class="venir-txt">' + petit('Venir') + '<p class="adr">' + adr + '<br>' + e((F.cp ? F.cp + ' ' : '') + VILLE) + '</p>' +
      (carte ? '<a class="lien" href="' + carte + '" target="_blank" rel="noopener">Voir le plan</a>' : '') +
      (F.communes && F.communes.length ? '<p class="communes">On vient aussi de ' + e(F.communes.slice(0, 6).join(', ')) + '.</p>' : '') + '</div>' +
      '<div class="venir-txt">' + petit('Appeler, écrire') +
      (MOBILE ? '<a class="gros-tel" href="tel:' + intl(MOBILE) + '">' + e(MOBILE) + '</a>' : '') + (FIXE_T ? '<a class="gros-tel" href="tel:' + intl(FIXE_T) + '">' + e(FIXE_T) + '</a>' : '') +
      (!TEL ? '<p class="gros-tel attente">Ici, votre numéro</p>' : '') + (MAIL ? '<a class="lien" href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') +
      (F.instagram || F.facebook ? '<p class="reseaux">' + (F.instagram ? '<a class="lien" href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') + (F.facebook ? '<a class="lien" href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') + '</p>' : '') + '</div></div>' +
      '<div class="mots" data-sav="framboise"><div class="mots-in">' + petit(F.prenom ? 'Les mots de ' + e(F.prenom) : 'Ses mots') +
      (F.description ? '<blockquote class="citation">' + e(F.description) + '</blockquote>' : '<blockquote class="citation attente-cit">Ici, votre histoire en quelques lignes : depuis quand, pourquoi la pâtisserie, ce qui vous rend fier.</blockquote>') +
      (F.creation ? '<p class="depuis">Depuis ' + e(F.creation) + '</p>' : '') + '</div></div>' +
      '<div class="lieu">' + petit(PRO.length ? 'La boutique' : 'La boutique, en photos') + gal + (PRO.length ? '' : '<p class="illus">Photos d’illustration, à remplacer par les vôtres</p>') + '</div></section>';
  }

  /* ----- le pied de page ----- */
  function pied() {
    var plus = CHOCO ? ['Les coffrets cadeaux', 'Pâques à l’atelier', 'Les commandes d’entreprise', 'La visite de l’atelier'] :
      SALON ? ['Le brunch du dimanche', 'La carte des thés', 'Les goûters d’anniversaire', 'Privatiser le salon'] :
      PAIN ? ['Les pains spéciaux', 'Le midi', 'Les galettes de janvier', 'Les commandes d’entreprise'] : ['Les mariages', 'Les ateliers de pâtisserie', 'Les glaces de l’été', 'Les coffrets de macarons'];
    return '<footer class="pied" data-sav="' + VED.s + '"><div class="pied-nom ' + TAILLE_NOM + '">' + e(NOM) + '</div>' +
      '<div class="pied-cols"><div><p class="sur">Les pages</p>' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</div>' +
      '<div><p class="sur">Et autant d’autres qu’on veut</p><p class="pied-plus">' + plus.map(e).join('<br>') + '</p></div>' +
      '<div><p class="sur">' + e(LIGNE_METIER) + '</p><p>' + (F.adresse ? e(F.adresse) + '<br>' : '') + (TEL ? '<a href="tel:' + intl(TEL) + '">' + e(TEL) + '</a>' : 'Ici, votre numéro') + '</p>' +
      '<p class="pied-etat js-etat-court">' + e(st.court) + '</p></div></div>' +
      '<div class="pied-bas"><p class="credits">Photos : ' + e((F.credits || []).join(', ')) + ' (Pexels)' + (PRO.length ? '' : ', d’illustration') + '.</p>' +
      '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>';
  }

  /* ---------------- écriture de la page ---------------- */
  var racine = D.createElement('div');
  racine.className = 'site';
  racine.innerHTML = entete() + '<main>' + pageCollection() + pageCreations() + pageCommande() + pageMaison() + '</main>' + pied() +
    '<div class="voile" aria-hidden="true"><div class="voile-in"><p class="voile-nom"></p></div></div>';
  B.appendChild(racine);
  /* 10/12 : espaces insécables avant ? ! : ; et après « (aucun signe orphelin en début de ligne), y compris dans les textes qui changent */
  (function () {
    function fx(n) {
      if (n.nodeType === 3) { var v = n.nodeValue, w = v.replace(/[ \u00a0]([?!;])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); if (w !== v) n.nodeValue = w; }
      else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) for (var c = n.firstChild; c; c = c.nextSibling) fx(c);
    }
    fx(document.body);
    if ('MutationObserver' in window) new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fx(m.target); else m.addedNodes.forEach(fx); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  })();
  var tete = $('.tete');

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (window.Lenis && !CALME && !FIXE) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.9 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- les effets liés au défilement (mesures prises au redimensionnement) ---------------- */
  var ZOOMS = [], MAT = null, HAUT_ECRAN = innerHeight;
  function mesurer() {
    HAUT_ECRAN = innerHeight;
    var bd = $('.bandeau'); HB = bd ? bd.offsetHeight : 30; H.style.setProperty('--haut-bandeau', HB + 'px');
    var y = scrollY;
    ZOOMS = $$('.page.active [data-zoom]').map(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      return { el: el, haut: r.top + y, h: r.height, f: +el.getAttribute('data-zoom') };
    });
    var m = $('.page.active .matiere');
    if (m) { var r = m.getBoundingClientRect(); MAT = { el: m, haut: r.top + y, h: r.height, imgs: $$('.mat-img', m), mots: $$('.mat-mot', m), jauge: $$('.mat-jauge i', m), dernier: -1 }; }
    else MAT = null;
    defile();
  }
  var colle = false, HB = 30;
  function teinteTete() {
    if (!tete) return;
    var prem = $('.page.active [data-sav]');
    tete.setAttribute('data-sav', prem ? prem.getAttribute('data-sav') : VED.s);
  }
  function defile() {
    var y = lenis ? lenis.scroll : scrollY;
    if (tete && (y > HB) !== colle) { colle = y > HB; tete.classList.toggle('colle', colle); }
    for (var i = 0; i < ZOOMS.length; i++) {
      var z = ZOOMS[i];
      var p = (y + HAUT_ECRAN - z.haut) / (HAUT_ECRAN + z.h);
      if (p < -0.1 || p > 1.1) continue;
      p = Math.max(0, Math.min(1, p));
      z.el.style.transform = 'scale(' + (1 + z.f * (1 - p)).toFixed(4) + ')';
    }
    if (MAT) {
      var n = MAT.imgs.length, q = (y - MAT.haut) / (MAT.h - HAUT_ECRAN);
      q = Math.max(0, Math.min(0.9999, q));
      var k = Math.floor(q * n), loc = q * n - k;
      if (k !== MAT.dernier) {
        MAT.imgs.forEach(function (im, j) { im.classList.toggle('on', j === k); im.classList.toggle('passe', j < k); });
        MAT.mots.forEach(function (m2, j) { m2.classList.toggle('on', j === k); });
        MAT.jauge.forEach(function (g, j) { g.classList.toggle('on', j <= k); });
        MAT.dernier = k;
      }
      var cur = MAT.imgs[k];
      if (cur) cur.firstChild.style.transform = 'scale(' + (1.02 + loc * 0.45).toFixed(4) + ')';
    }
  }
  if (lenis) lenis.on('scroll', defile); else addEventListener('scroll', defile, { passive: true });
  var tMes = 0;
  addEventListener('resize', function () { clearTimeout(tMes); tMes = setTimeout(mesurer, 150); });
  addEventListener('load', function () { mesurer(); });

  /* ---------------- arrivées, présentoirs en pause hors écran, fond de la collection ---------------- */
  var vus = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); vus.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px' }); /* 10/12 : un peu plus haut dans l'écran */
  var tourne = new IntersectionObserver(function (es) {
    es.forEach(function (en) { en.target.classList.toggle('arret', !en.isIntersecting); });
  });
  var fondColl = $('.collection');
  var teinte = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting && fondColl) fondColl.setAttribute('data-sav', en.target.getAttribute('data-s')); });
  }, { rootMargin: '-40% 0px -40% 0px' });
  $$('.titre, .sur, .corps, .piece, .notes, .compte, .semaine, .galerie figure, .citation, .rond, .bon, .hero-phrase, .aujour-grand, .atelier-photos figure, .pm-photo, .moment-photo').forEach(function (el) { vus.observe(el); });
  $$('.rond').forEach(function (el) { tourne.observe(el); });
  $$('.piece').forEach(function (el) { teinte.observe(el); });

  /* ---------------- les pages et leur transition (un écrin qui s'ouvre) ---------------- */
  var voile = $('.voile'), voileNom = $('.voile-nom'), pageCourante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-page]').forEach(function (l) { if (l.tagName === 'A') l.classList.toggle('ici', l.getAttribute('data-page') === id && !l.classList.contains('bt') && !l.classList.contains('lien')); });
    pageCourante = id;
    H.setAttribute('data-ici', id);
    teinteTete();
    enHaut();
    requestAnimationFrame(mesurer);
  }
  function aller(id, x, y) {
    if (!$('#p-' + id)) id = 'collection';
    fermerMenu();
    if (id === pageCourante) { if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (CALME || enCours || !voile.animate) { montrer(id); return; }
    enCours = true;
    var pg = PAGES.filter(function (p) { return p.id === id; })[0];
    voile.setAttribute('data-sav', pg ? pg.s : 'vanille');
    voileNom.textContent = pg ? pg.nom : '';
    x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight / 2 : y;
    var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    voile.style.visibility = 'visible';
    var ouvre = voile.animate([{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)' }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    voileNom.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 200, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
    ouvre.onfinish = function () {
      montrer(id);
      setTimeout(function () {
        var ferme = voile.animate([{ clipPath: 'circle(' + R + 'px at 50% 50%)', opacity: 1 }, { clipPath: 'circle(0px at 50% 50%)', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
        ferme.onfinish = function () { voile.style.visibility = 'hidden'; ouvre.cancel(); ferme.cancel(); enCours = false; };
      }, 180);
    };
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest('[data-page]');
    if (!l || l.tagName !== 'A') return;
    ev.preventDefault();
    var id = l.getAttribute('data-page');
    if (l.hasAttribute('data-occ')) choisir('occ', l.getAttribute('data-occ'));
    if (l.hasAttribute('data-sav-choix')) choisirSav(l.getAttribute('data-sav-choix'));
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    aller(id, ev.clientX || null, ev.clientY || null);
  });
  addEventListener('hashchange', function () { aller(location.hash.slice(1) || 'collection'); });

  /* ---------------- le menu du téléphone ---------------- */
  var menu = $('#menu'), menuBt = $('.menu-bt');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; menuBt.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  menuBt.addEventListener('click', function () {
    if (menu.hidden) { menu.hidden = false; menuBt.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); if (lenis) lenis.stop(); }
    else fermerMenu();
  });
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- la carte : la pièce touchée prend la vitrine ---------------- */
  var carte = $('.carte');
  $$('.rayons button').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.getAttribute('data-r');
      $$('.rayons button').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      $$('.liste').forEach(function (l) { l.classList.toggle('active', l.getAttribute('data-r') === r); });
      var prem = $('.liste.active .art');
      if (prem) vitrine(prem);
      requestAnimationFrame(mesurer);
    });
  });
  function vitrine(btn) {
    var nom = btn.getAttribute('data-nom'), s = saveurDe(nom), k = photoDe(nom);
    $$('.art').forEach(function (x) { x.classList.toggle('choisi', x === btn); });
    carte.setAttribute('data-sav', s); teinteTete();
    var v = $('.vitrine-rond');
    var neuf = D.createElement('div');
    neuf.innerHTML = rond(k, 'entre', nom);
    var ancien = v.firstChild;
    v.appendChild(neuf.firstChild);
    if (ancien) { ancien.classList.add('sort'); setTimeout(function () { if (ancien.parentNode) ancien.parentNode.removeChild(ancien); }, 700); }
    tourne.observe(v.lastChild);
    $('.js-vnom').textContent = nom;
    $('.js-vsav').textContent = SAV[s];
  }
  $$('.art').forEach(function (b) {
    b.addEventListener('click', function () { vitrine(b); });
    b.addEventListener('mouseenter', function () { if (matchMedia('(hover: hover)').matches) vitrine(b); });
  });
  var art0 = $('.art'); if (art0) art0.classList.add('choisi');

  /* ---------------- composer son gâteau ---------------- */
  var C = { occ: OCC[0][0], parts: 8, sav: ['framboise'], plaque: '', date: '', prenom: '', mot: '' };
  var compo = $('.compo'), form = $('.compo-form');
  var OCC_AIDE = { anniv: 'Une bougie, un prénom sur la plaque : dites-le dans le mot.', mariage: 'Pour une pièce montée ou un wedding cake, mieux vaut en parler : comptez deux à trois semaines.',
    bapteme: 'Dragées, couleurs douces : précisez-le dans le mot.', fete: 'Pour une grande tablée, pensez aux parts en plus.', noel: SAISON.k === 'buche' ? 'Pour la bûche, commandez quelques jours avant le réveillon.' : '', plaisir: 'Le meilleur des prétextes.' };
  var MOTS_OCC = { anniv: 'un anniversaire', mariage: 'un mariage', bapteme: 'un baptême', fete: 'une fête de famille', noel: 'Noël', plaisir: 'le plaisir' };
  function auPlusTot() {
    var d = plus(auj(), 2), k = 0;
    while (!ouvertLe(d) && k++ < 7) d = plus(d, 1);
    return d;
  }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var dateIn = $('input[name=date]', form), MIN = auPlusTot();
  dateIn.min = iso(MIN);
  function choisir(champ, v) {
    var g = $('.choix[data-champ=' + champ + ']');
    if (!g) return;
    $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); });
    C[champ] = v; majCompo();
  }
  function choisirSav(s) { C.sav = [s]; majSav(); majCompo(); }
  function majSav() {
    $$('.saveurs button').forEach(function (b) { b.setAttribute('aria-pressed', C.sav.indexOf(b.getAttribute('data-v')) >= 0 ? 'true' : 'false'); });
  }
  $$('.choix[data-champ=occ] button').forEach(function (b) { b.addEventListener('click', function () { choisir('occ', b.getAttribute('data-v')); }); });
  $$('.saveurs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.getAttribute('data-v'), i = C.sav.indexOf(s);
      if (i >= 0) { if (C.sav.length > 1) C.sav.splice(i, 1); }
      else { C.sav.push(s); if (C.sav.length > 2) C.sav.shift(); }
      majSav(); majCompo();
    });
  });
  var range = $('.parts input'), partsN = $('.parts-n');
  range.addEventListener('input', function () { C.parts = +range.value; majCompo(); });
  var plaqueIn = $('input[name=plaque]', form), plaqueTxt = $('.plaque-txt'), ecrit = '', tEcrit = 0;
  function ecrire() {
    clearTimeout(tEcrit);
    var cible = C.plaque;
    if (CALME) { ecrit = cible; plaqueTxt.textContent = ecrit; return; }
    var pas = function () {
      if (ecrit === cible) return;
      if (cible.indexOf(ecrit) !== 0) ecrit = ecrit.slice(0, -1);
      else ecrit = cible.slice(0, ecrit.length + 1);
      plaqueTxt.innerHTML = e(ecrit).replace(/(.)$/, '<span class="frais">$1</span>');
      tEcrit = setTimeout(pas, cible.indexOf(ecrit) === 0 ? 70 : 25);
    };
    pas();
  }
  plaqueIn.addEventListener('input', function () { C.plaque = plaqueIn.value; ecrire(); majCompo(true); });
  dateIn.addEventListener('change', function () { C.date = dateIn.value; majCompo(); });
  $('input[name=prenom]', form).addEventListener('input', function (ev) { C.prenom = ev.target.value; majCompo(true); });
  $('input[name=mot]', form).addEventListener('input', function (ev) { C.mot = ev.target.value; majCompo(true); });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  function diametre(p) { return Math.round(Math.sqrt(p / 8) * 20 / 2) * 2; }
  function majCompo(texteSeul) {
    var s0 = C.sav[0];
    if (!texteSeul) {
      compo.setAttribute('data-sav', s0); teinteTete();
      $$('.g-rond').forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-s') === s0); });
      var sc = 0.76 + 0.24 * Math.min(1, (C.parts - 4) / 26);
      $('.gateau-taille').style.transform = 'scale(' + sc.toFixed(3) + ')';
      partsN.textContent = C.parts;
      $('.js-diam').textContent = C.parts > 30 ? 'Sur deux étages' : diametre(C.parts) + ' cm de diamètre';
      $('.js-parts').textContent = C.parts + ' parts';
      $('.js-savs').textContent = C.sav.map(function (s) { return SAV[s]; }).join(' et ');
      $('.js-occ-aide').textContent = OCC_AIDE[C.occ] || '';
    }
    // la date : au plus tôt 48 heures, jamais un jour de fermeture
    var aide = 'Au plus tôt ' + joliJour(MIN) + ' : il faut 48 heures pour le préparer.';
    var choisie = null;
    if (C.date) {
      var m = C.date.split('-'); choisie = new Date(+m[0], +m[1] - 1, +m[2]);
      if (jours(MIN, choisie) < 0) { aide = 'C’est un peu court : 48 heures au moins. Au plus tôt ' + joliJour(MIN) + '.'; choisie = null; }
      else if (!ouvertLe(choisie)) { aide = 'La boutique est fermée ce ' + JOURS[choisie.getDay()] + '. Choisissez un autre jour.'; choisie = null; }
      else aide = 'Parfait, pour le ' + joliJour(choisie) + '.';
    }
    $('.js-date-aide').textContent = aide;
    var quand = choisie ? 'pour le ' + joliJour(choisie) : 'au plus tôt le ' + joliJour(MIN) + ' si c’est possible';
    var txt = 'Bonjour, je voudrais commander un gâteau pour ' + MOTS_OCC[C.occ] + ' : ' + C.parts + ' parts, ' + C.sav.map(function (s) { return SAV[s].toLowerCase(); }).join(' et ') +
      (C.plaque ? ', avec « ' + C.plaque + ' » écrit sur la plaque en chocolat' : '') + ', ' + quand + '.' + (C.mot ? ' ' + C.mot.replace(/^\s+/, '') + '.' : '') +
      ' Est-ce possible ? Merci !' + (C.prenom ? ' ' + C.prenom : '');
    $('.js-bon').textContent = txt;
    $('.js-bon-actions').innerHTML = liens(txt, 'Commande de gâteau');
  }
  dateIn.value = ''; majCompo();
  if (SAISON.k === 'buche' && OCC.some(function (o) { return o[0] === 'noel'; })) { /* la saison propose Noël, sans le forcer */ }

  /* ---------------- l'état d'ouverture, mis à jour à la minute ---------------- */
  function majEtat() {
    var t = statutTexte();
    $$('.js-etat-court').forEach(function (x) { x.textContent = t.court; });
    $$('.js-etat-long').forEach(function (x) { x.textContent = t.long; });
    $$('.js-etat-phrase').forEach(function (x) { x.innerHTML = phraseAujourdhui(); });
    $$('.etat, .hero-etat, .menu-etat, .mt-etat').forEach(function (x) { x.classList.remove('ouvert', 'ferme', 'bientot', 'inconnu'); x.classList.add(t.cls); });
    $$('.etat-mot').forEach(function (x) { x.textContent = t.court; });
  }
  if (!REGLE) setInterval(majEtat, 30000);

  /* ---------------- le compte à rebours de la saison, qui défile jusqu'au bon chiffre ---------------- */
  var ch = $('.chiffre');
  if (ch && !CALME && !FIXE) {
    var io2 = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io2.disconnect();
      var fin = +ch.getAttribute('data-compte'), t0 = performance.now(), dep = Math.min(99, fin + 40);
      (function pas(t) { var p = Math.min(1, (t - t0) / 1400), v = Math.round(dep + (fin - dep) * (1 - Math.pow(1 - p, 3))); ch.textContent = v; if (p < 1) requestAnimationFrame(pas); })(t0);
    });
    io2.observe(ch);
  }

  /* ---------------- l'ouverture : l'écrin s'ouvre en iris sur la création qui tourne, le nom se compose, puis tout glisse à sa place ---------------- */
  var depart = location.hash.slice(1);
  montrer($('#p-' + depart) ? depart : 'collection');
  var heroRond = $('.hero-rond'), heroNom = $('.hero-nom'), hero = $('.hero');
  function ouvrir() { H.classList.remove('ouverture'); H.classList.add('ouvert'); mesurer(); }
  if (!H.classList.contains('ouverture') || !heroRond || !heroRond.animate) { H.classList.add('ouvert'); }
  else {
    if (lenis) lenis.stop();
    H.style.setProperty('--fond-hero', getComputedStyle(hero).backgroundColor);
    var anims = [];
    var T_IRIS = 1250, T_LIBRE = 1400, T_PLACE = 1000;
    var cadre = function () {
      var rr = heroRond.getBoundingClientRect(), rn = heroNom.getBoundingClientRect();
      var cx = innerWidth / 2, petitEcran = innerWidth < 700;
      var tailleR = Math.min(innerWidth * (petitEcran ? 0.62 : 0.3), innerHeight * 0.42);
      var sR = tailleR / rr.width;
      var cyR = innerHeight * 0.42;
      var dxR = cx - (rr.left + rr.width / 2), dyR = cyR - (rr.top + rr.height / 2);
      var sN = Math.min(1, (innerWidth * 0.86) / rn.width, (innerHeight * 0.13) / rn.height);
      var cyN = cyR + tailleR / 2 + 30 + rn.height * sN / 2;
      var dxN = cx - (rn.left + rn.width / 2), dyN = cyN - (rn.top + rn.height / 2);
      return { r: 'translate(' + dxR.toFixed(1) + 'px,' + dyR.toFixed(1) + 'px) scale(' + sR.toFixed(4) + ')', n: 'translate(' + dxN.toFixed(1) + 'px,' + dyN.toFixed(1) + 'px) scale(' + sN.toFixed(4) + ')' };
    };
    var c = cadre();
    var EASE = 'cubic-bezier(.65,0,.2,1)';
    // l'iris : la création apparaît dans un cercle qui s'ouvre, en tournant
    anims.push(heroRond.animate([{ transform: c.r, clipPath: 'circle(0% at 50% 50%)' }, { transform: c.r, clipPath: 'circle(50% at 50% 50%)' }], { duration: T_IRIS, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'both' }));
    anims.push($('.tourne', heroRond).animate([{ rotate: '-140deg', scale: '1.35' }, { rotate: '0deg', scale: '1' }], { duration: T_IRIS + T_PLACE * 0.6, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' }));
    anims.push(heroNom.animate([{ transform: c.n }, { transform: c.n }], { duration: T_LIBRE, fill: 'both' }));
    // le nom se compose lettre à lettre
    var lettres = $$('.ll', heroNom), nL = lettres.length;
    lettres.forEach(function (l, i) {
      anims.push(l.animate([{ opacity: 0, transform: 'translateY(0.35em)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 520, delay: 150 + i * Math.min(55, 800 / Math.max(1, nL)), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
    });
    // le fil de progression, sous le nom
    var fil = D.createElement('div'); fil.className = 'fil'; fil.innerHTML = '<i></i>'; hero.appendChild(fil);
    anims.push(fil.firstChild.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: T_LIBRE, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }));
    var place = function (delai) {
      var ret = [];
      ret.push(heroRond.animate([{ transform: c.r }, { transform: 'none' }], { duration: T_PLACE, delay: delai, easing: EASE, fill: 'both' }));
      ret.push(heroNom.animate([{ transform: c.n }, { transform: 'none' }], { duration: T_PLACE, delay: delai, easing: EASE, fill: 'both' }));
      ret.push(fil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: delai, fill: 'both' }));
      $$('.hero .sur, .hero-phrase, .hero-actions, .hero-etat, .hero-ecrin figcaption, .hero-macro').forEach(function (el, i) {
        ret.push(el.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: delai + 620 + i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
      });
      ret.push($('.tete').animate([{ opacity: 0, transform: 'translateY(-100%)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: delai + 500, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
      return ret;
    };
    var fini = function (liste) {
      var der = liste[liste.length - 1];
      der.onfinish = function () { anims.concat(liste).forEach(function (x) { x.cancel(); }); fil.remove(); if (lenis) lenis.start(); ouvrir(); };
    };
    if (IMAGE != null) {
      var toutes = anims.concat(place(T_LIBRE));
      toutes.forEach(function (x) { x.pause(); x.currentTime = IMAGE; });
      H.classList.add('fige');
    } else {
      var t0 = performance.now(), parti = false;
      var go = function () {
        if (parti) return; parti = true;
        var l = place(Math.max(0, T_LIBRE - (performance.now() - t0)));
        fini(l);
      };
      var heroImg = $('img', heroRond);
      var pret = [D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve(), heroImg && heroImg.decode ? heroImg.decode().catch(function () {}) : Promise.resolve()];
      Promise.all(pret).then(go);
      setTimeout(go, 2500 - T_PLACE);
      H.addEventListener('click', function abr() { H.removeEventListener('click', abr); go(); });
    }
  }
})();
