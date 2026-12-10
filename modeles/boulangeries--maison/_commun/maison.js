/* Famille « Boulangeries », DA « La maison » (boulangeries--maison, 04/12/2026). Archétype sobre et classique.
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : la boulangerie pâtisserie qui a pignon sur rue depuis des générations, ou le jeune artisan exigeant. Le site est
   une devanture peinte (une couleur profonde par palette) sur un fond blanc farine, avec des lettres de devanture dorées,
   des filets et des cartouches, de grandes photos réelles. Le fil : la journée de la boutique (la première fournée, la vitrine
   du matin, le midi si la fiche le dit, le goûter, les commandes du week-end et des fêtes).
   Le geste : le papier de soie qui se déplie (changements de page, photos qui se découvrent, menu) ; à l'ouverture,
   les lettres dorées se posent sur le panneau peint, qui devient l'enseigne de l'accueil.
   Moments à toucher : l'horloge de la boutique (on tourne l'aiguille, la journée suit), « Commander pour dimanche »
   (le paquet noué se remplit, jours fermés barrés, bûches et galettes selon la date), le miroir doré des pains.
   Réglages d'adresse : ?sansbonjour (pas de chargement), ?calme=1 (rien ne bouge), ?fixe=1 (captures),
   ?image=N (le chargement figé à N ms, pour les captures image par image),
   ?date=AAAA-MM-JJ et ?heure=HH:MM (vérifier la saison et les horaires un autre jour). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q), FIXE = /[?&]fixe=1/.test(Q);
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
  var NOM = F.nom || 'Votre boulangerie', VILLE = F.ville || '', METIER = F.metier || 'Boulangerie';
  var PRENOM = F.prenom || '';
  var TYPE = F.type || 'boulangerie';
  var PREST = F.prestations || [];
  var a = function (k) { return PREST.indexOf(k) >= 0; };
  var PATISSERIE = TYPE === 'patisserie' || a('patisserie') || a('gateaux');
  var LEVAIN = TYPE === 'levain' || a('levain');
  var DOUCEURS = PATISSERIE || TYPE === 'boulangerie';
  var MIDI = a('snacking') || a('traiteur');
  var METIER_COURT = TYPE === 'patisserie' ? 'Boulangerie pâtisserie' : METIER;
  var MOBILE = F.mobile || '', FIXE_T = F.fixe || '', MAIL = F.mail || '';
  var TEL = MOBILE || FIXE_T;
  function intl(n) { n = String(n).replace(/[^\d+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var PH = F.ph || {}, PR = F.pr || {}, PRO = F.photos || [];
  var DOSSIER = '../_commun/photos/';
  var INITIALES = NOM.replace(/^(boulangerie|pâtisserie|maison|la|le|les|au|aux|l’|l')\s+/i, '').replace(/^(de|du|des)\s+/i, '');
  INITIALES = (INITIALES.match(/[A-ZÀ-Ý]/g) || [NOM.charAt(0)]).slice(0, 2).join('');

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  /* l'épi de la maison : un seul ornement, plein, tracé simplement */
  var EPI = '<svg class="epi" viewBox="0 0 40 120" aria-hidden="true"><path d="M20 118V28" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    [0, 1, 2, 3, 4].map(function (i) {
      var y = 34 + i * 16;
      return '<path d="M20 ' + y + 'c-9-3-13-11-12-19 8 1 13 8 12 19z" fill="currentColor"/><path d="M20 ' + y + 'c9-3 13-11 12-19-8 1-13 8-12 19z" fill="currentColor"/>';
    }).join('') + '<path d="M20 30c-4-7-3-15 0-22 3 7 4 15 0 22z" fill="currentColor"/></svg>';

  /* ---------------- horaires ---------------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JCOURT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MCOURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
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
  function joliJour(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function plages(j) { return HOR[j].map(function (r) { return hm(r[0]) + ' à ' + hm(r[1]); }).join(', '); }
  function statut() {
    if (!HOR) return null;
    var n = auj(), j = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    var r = HOR[j];
    for (var i = 0; i < r.length; i++) if (m >= r[i][0] && m < r[i][1]) return { ouvert: true, fin: r[i][1] };
    for (i = 0; i < r.length; i++) if (r[i][0] > m) return { ouvert: false, quand: 'à ' + hm(r[i][0]), pause: i > 0 };
    for (var k = 1; k <= 7; k++) {
      var jj = (j + k) % 7;
      if (HOR[jj].length) return { ouvert: false, quand: (k === 1 ? 'demain' : JOURS[jj]) + ' à ' + hm(HOR[jj][0][0]) };
    }
    return null;
  }
  function statutTexte() {
    var s = statut();
    if (!s) return { cls: 'inconnu', court: 'Ici, vos horaires', long: 'le site dira tout seul, à la minute près, si la boutique est ouverte.' };
    if (s.ouvert) return { cls: 'ouvert', court: 'La boutique est ouverte', long: 'jusqu’à ' + hm(s.fin) + '.' };
    return { cls: 'ferme', court: s.pause ? 'La boutique fait sa pause' : 'La boutique est fermée', long: 'on rouvre ' + s.quand + '.' };
  }
  function ferme(d) { return HOR ? !HOR[d.getDay()].length : false; }
  function fermetures() {
    if (!HOR) return '';
    var f = ORDRE.filter(function (j) { return !HOR[j].length; }).map(function (j) { return JOURS[j]; });
    if (!f.length) return 'Ouvert tous les jours';
    if (f.length === 1) return 'Fermé le ' + f[0];
    return 'Fermé le ' + f.slice(0, -1).join(', le ') + ' et le ' + f[f.length - 1];
  }

  /* ---------------- le calendrier ---------------- */
  function paques(y) {
    var a1 = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e1 = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a1 + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e1 + 2 * i - h - k) % 7, m = Math.floor((a1 + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function plus(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function jours(d1, d2) { return Math.round((Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate()) - Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate())) / 864e5); }
  function dimanche(y, m, n) { var d = new Date(y, m, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; }
  function dernierDimanche(y, m) { var d = new Date(y, m + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function epiphanie(y) { var d = new Date(y, 0, 2); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); return d; }
  function dans(n) { return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  var FETES = {};
  (function () {
    var y = auj().getFullYear();
    [y, y + 1].forEach(function (an) {
      FETES[an + '-11-24'] = 'Réveillon'; FETES[an + '-11-25'] = 'Noël'; FETES[an + '-11-31'] = 'Réveillon'; FETES[an + '-0-1'] = 'Jour de l’an';
      var ep = epiphanie(an); FETES[an + '-0-' + ep.getDate()] = 'Épiphanie';
      var p = paques(an); FETES[an + '-' + p.getMonth() + '-' + p.getDate()] = 'Pâques';
    });
  })();
  function fete(d) { return FETES[d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()] || ''; }

  /* La saison, calculée à la date du jour : ce qui passe en tête de vitrine et de la commande */
  function saison() {
    var d = auj(), y = d.getFullYear(), m = d.getMonth(), j = new Date(y, m, d.getDate());
    var p = paques(y), mardiGras = plus(p, -47), pentecote = plus(p, 49);
    var meres = dernierDimanche(y, 4); if (jours(meres, pentecote) === 0) meres = dimanche(y, 5, 1);
    var peres = dimanche(y, 5, 3);
    var noel = new Date(y, 11, 25), epi = epiphanie(y), epi2 = epiphanie(y + 1);
    if (m === 11 && d.getDate() <= 24) {
      if (LEVAIN && !PATISSERIE) return { k: 'noel', t: 'Les pains de fête', p: 'Miches aux fruits, couronnes à partager, pains de seigle pour les huîtres : la table de Noël se commande quelques jours avant.', c: 'Noël ' + dans(jours(j, noel)), ph: 'fournee-04', items: ['painfete', 'couronne'], bt: 'Commander pour les fêtes' };
      return { k: 'noel', t: 'Les bûches de Noël', p: 'Pâtissière, glacée ou tout chocolat : la bûche se commande quelques jours avant, pour être sûr de l’avoir le soir venu. Et la galette des rois arrive avec janvier.', c: 'Noël ' + dans(jours(j, noel)), ph: 'fetes-01', items: ['buche', 'bucheglacee'], bt: 'Commander sa bûche' };
    }
    if (m === 11) return { k: 'galette', t: 'Bientôt, la galette des rois', p: 'Frangipane ou brioche des rois : l’Épiphanie tombe le dimanche ' + epi2.getDate() + ' janvier. Pour la réveillonner ou la tirer en famille, elle se commande.', c: 'Épiphanie ' + dans(jours(j, epi2)), ph: 'fetes-04', items: ['galette', 'briocherois'], bt: 'Commander sa galette' };
    if (m === 0) return { k: 'galette', t: 'La galette des rois', p: 'Frangipane, pommes, ou brioche des rois aux fruits confits : avec sa fève et sa couronne, tout le mois de janvier.', c: jours(j, epi) >= 0 ? 'Épiphanie ' + dans(jours(j, epi)) : 'Tout le mois de janvier', ph: 'fetes-04', items: ['galette', 'briocherois'], bt: 'Commander sa galette' };
    if (jours(j, mardiGras) >= 0 && m <= 2) return { k: 'gras', t: 'Mardi gras', p: 'Beignets, bugnes ou merveilles selon les régions : Mardi gras tombe le ' + mardiGras.getDate() + ' ' + MOIS[mardiGras.getMonth()] + '.', c: 'Mardi gras ' + dans(jours(j, mardiGras)), ph: 'vienno-10', items: ['beignets'], bt: 'Commander' };
    if (jours(j, p) >= 0) return { k: 'paques', t: 'Pâques, le ' + p.getDate() + ' ' + MOIS[p.getMonth()], p: 'Brioches tressées, nids, chocolats : la table de Pâques se prépare, et se commande.', c: 'Pâques ' + dans(jours(j, p)), ph: 'vienno-10', items: ['brioche'], bt: 'Commander pour Pâques' };
    if (jours(j, meres) >= 0) return { k: 'meres', t: 'La fête des mères', p: 'Un entremets, une tarte, quelques mots écrits dessus : un gâteau pour elle, le dimanche ' + meres.getDate() + ' ' + MOIS[meres.getMonth()] + '.', c: 'Fête des mères ' + dans(jours(j, meres)), ph: 'patisserie-11', items: ['entremets', 'grandetarte'], bt: 'Commander son gâteau' };
    if (jours(j, peres) >= 0) return { k: 'peres', t: 'La fête des pères', p: 'Une tarte, son pain préféré, les croissants du dimanche : c’est le ' + peres.getDate() + ' juin.', c: 'Fête des pères ' + dans(jours(j, peres)), ph: 'patisserie-08', items: ['grandetarte'], bt: 'Commander' };
    if (m <= 7) return { k: 'ete', t: 'Les tartes de l’été', p: 'Fraises, abricots, framboises : les tartes suivent le marché, semaine après semaine.', c: 'Selon les fruits du moment', ph: 'patisserie-08', items: ['grandetarte'], bt: 'Commander une tarte' };
    if (m === 8) return { k: 'rentree', t: 'La rentrée des goûters', p: 'Pains au chocolat, brioches, tartes aux quetsches : les goûters reprennent, le pain des tartines aussi.', c: 'Le mois des quetsches', ph: 'vienno-07', items: ['grandetarte'], bt: 'Commander' };
    if (m === 9) return { k: 'pommes', t: 'Le temps des pommes', p: 'Tartes fines, chaussons aux pommes, pain aux noix : l’automne passe au four.', c: 'Le mois des pommes', ph: 'patisserie-06', items: ['grandetarte'], bt: 'Commander' };
    return { k: 'novembre', t: 'Bientôt, les fêtes', p: 'Pains aux noix et aux figues, et les premières commandes de bûches : la saison des fêtes commence.', c: 'Noël ' + dans(jours(j, noel)), ph: PATISSERIE ? 'fetes-01' : 'fournee-04', items: PATISSERIE ? ['buche'] : ['painfete'], bt: 'Commander' };
  }
  var SAISON = saison();

  /* ---------------- le catalogue (des exemples, jamais présentés comme la carte de la maison) ---------------- */
  var CAT = {
    tradition: ['Baguette de tradition', 'Farine, eau, sel, levain ou levure : rien d’autre. Une croûte qui chante, une mie crème.', 'pains', ['fournee-02', 'fournee-01', 'fournee-06', 'fournee-12'], 1],
    baguette: ['Baguette', 'La blanche de tous les jours, croustillante, pour le midi comme pour le soir.', 'pains', ['fournee-12', 'fournee-02'], 1],
    campagne: ['Pain de campagne', 'Un peu de seigle, une croûte épaisse et farinée : il tient plusieurs jours.', 'pains', ['fournee-13', 'fournee-10'], 4],
    levain: ['Pain au levain', 'Fermentation lente, mie dense et parfumée, une pointe d’acidité.', 'pains', ['fournee-11', 'fournee-03', 'fournee-08'], 6],
    seigle: ['Pain de seigle', 'Mie sombre et serrée, goût profond : avec les huîtres, le fromage, le beurre salé.', 'pains', ['fournee-07', 'fournee-08'], 7],
    cereales: ['Pain aux céréales', 'Lin, tournesol, sésame : une mie pleine de graines.', 'pains', ['fournee-09', 'fournee-07'], 4],
    complet: ['Pain complet', 'La farine avec tout le grain : plus de goût, plus de mâche.', 'pains', ['fournee-07'], 4],
    epeautre: ['Petit épeautre', 'Une céréale ancienne, douce et ronde en bouche.', 'pains', ['fournee-10'], 5],
    fruits: ['Pain aux fruits', 'Raisins, figues, noix : pour le fromage et le goûter.', 'pains', ['fournee-04'], 5],
    mie: ['Pain de mie', 'Moelleux, à trancher : pour les tartines et les croque-monsieur.', 'pains', ['vienno-10'], 4],
    croissant: ['Croissant', 'Feuilleté, doré, croustillant dehors et tendre dedans.', 'vienno', ['vienno-09', 'vienno-01', 'vienno-02', 'vienno-04', 'vienno-03'], 0],
    chocolat: ['Pain au chocolat', 'Deux barres de chocolat dans la pâte feuilletée.', 'vienno', ['vienno-07', 'vienno-08', 'vienno-06', 'vienno-05'], 0],
    brioche: ['Brioche tressée', 'Du beurre, des œufs, une mie qui file : pour le dimanche matin.', 'vienno', ['vienno-10'], 0],
    chouquettes: ['Chouquettes', 'Pâte à choux et sucre perlé, au cornet.', 'gouter', ['gouter-02', 'gouter-01'], 0],
    madeleines: ['Madeleines', 'La bosse dorée, le parfum de beurre, pour quatre heures.', 'gouter', ['gouter-04', 'gouter-03'], 0],
    eclair: ['Éclair', 'Pâte à choux, crème au chocolat ou au café, glaçage brillant.', 'patis', ['patisserie-02', 'patisserie-01'], 0],
    tartefruits: ['Tartelette aux fruits', 'Pâte sablée, crème, fruits frais posés un à un.', 'patis', ['patisserie-05', 'patisserie-04', 'patisserie-06'], 0],
    millefeuille: ['Mille-feuille', 'Trois feuilletages, deux crèmes, une glace royale.', 'patis', ['patisserie-10'], 0],
    citron: ['Tarte au citron meringuée', 'Le citron acidulé sous une meringue dorée au chalumeau.', 'patis', ['patisserie-12'], 0],
    fraisier: ['Tarte aux fraises', 'Les fraises du moment sur une crème vanillée.', 'patis', ['patisserie-13', 'patisserie-08'], 0],
    sandwich: ['Sandwich jambon beurre', 'Une demi-baguette, du beurre, du jambon : le classique.', 'midi', ['midi-02', 'midi-01'], 0],
    sandwichfrais: ['Sandwich du moment', 'Crudités, fromage ou poulet, sur le pain de la maison.', 'midi', ['midi-03'], 0],
    quiche: ['Quiche', 'Lorraine, aux légumes ou au saumon, à la part ou entière.', 'midi', ['midi-04', 'midi-05'], 0],
    entremets: ['Entremets', 'Pour un anniversaire, un dimanche, une fête : le parfum et les mots se choisissent.', 'gateaux', ['patisserie-11', 'patisserie-07'], 0],
    grandetarte: ['Grande tarte aux fruits', 'Les fruits du moment, à partager.', 'gateaux', ['patisserie-07', 'patisserie-08', 'patisserie-06'], 0],
    buche: ['Bûche de Noël', 'Pâtissière ou tout chocolat, le parfum se choisit.', 'saison', ['fetes-01'], 0],
    bucheglacee: ['Bûche glacée', 'Pour finir le réveillon au frais.', 'saison', ['fetes-01'], 0],
    galette: ['Galette des rois', 'Frangipane, feuilletage doré, une fève et une couronne.', 'saison', ['fetes-04', 'fetes-02', 'fetes-03'], 0],
    briocherois: ['Brioche des rois', 'Couronne de brioche, fleur d’oranger, fruits confits.', 'saison', ['vienno-10'], 0],
    painfete: ['Pain de fête aux fruits', 'Figues, noix, raisins : une miche pour la table des fêtes.', 'saison', ['fournee-04'], 5],
    couronne: ['Couronne à partager', 'Un grand pain en couronne, à poser au milieu de la table.', 'saison', ['fournee-05'], 3],
    beignets: ['Beignets', 'Au sucre, à la confiture : pour Mardi gras.', 'saison', ['gouter-02'], 0]
  };
  var PARTS = { entremets: 1, grandetarte: 1, buche: 1, bucheglacee: 1, galette: 1, briocherois: 1 };
  function deviner(nom) {
    var n = nom.toLowerCase();
    var regles = [['tradition', 'tradition'], ['chocolat', 'chocolat'], ['croissant', 'croissant'], ['baguette', 'baguette'], ['campagne', 'campagne'], ['levain', 'levain'],
      ['seigle', 'seigle'], ['céréale', 'cereales'], ['cereale', 'cereales'], ['complet', 'complet'], ['épeautre', 'epeautre'], ['fruit', 'fruits'], ['noix', 'fruits'],
      ['mie', 'mie'], ['brioche', 'brioche'], ['chouquette', 'chouquettes'], ['madeleine', 'madeleines'], ['éclair', 'eclair'], ['eclair', 'eclair'],
      ['tartelette', 'tartefruits'], ['mille', 'millefeuille'], ['citron', 'citron'], ['fraise', 'fraisier'], ['sandwich', 'sandwich'], ['quiche', 'quiche'], ['tarte', 'grandetarte']];
    for (var i = 0; i < regles.length; i++) if (n.indexOf(regles[i][0]) >= 0) return regles[i][1];
    return '';
  }
  var VU = {};
  function photoDe(k, garder) {
    var l = (CAT[k] && CAT[k][3]) || [];
    for (var i = 0; i < l.length; i++) if (!VU[l[i]]) { if (!garder) VU[l[i]] = 1; return l[i]; }
    return l[0] || '';
  }
  var N = 0;
  function article(k, nom, prix, txt) {
    var c = CAT[k] || ['', '', '', [], 0];
    return { id: 'a' + (N++), k: k, nom: nom || c[0], texte: txt || (nom && !k ? '' : c[1]), prix: prix || '', ph: k ? (CAT[k][3][0] || '') : '', garde: c[4], parts: !!PARTS[k], cat: c[2] };
  }
  function liste(cat, defaut) {
    var c = F.carte && F.carte[cat];
    if (c && c.length) return c.map(function (x) { var k = deviner(x.nom); return article(k, x.nom, x.prix, x.texte); });
    return defaut.map(function (k) { return article(k); });
  }
  var CARTE_DONNEE = !!(F.carte && (F.carte.pains || []).length);
  var L_PAINS = liste('pains', LEVAIN ? ['levain', 'campagne', 'seigle', 'epeautre', 'fruits', 'complet'] : ['tradition', 'baguette', 'campagne', 'cereales', 'seigle', 'mie']);
  var L_VIENN = liste('viennoiseries', ['croissant', 'chocolat', 'brioche']);
  var L_PATIS = liste('patisseries', ['eclair', 'tartefruits', 'millefeuille', 'citron', 'fraisier']);
  var L_MIDI = liste('midi', ['sandwich', 'sandwichfrais', 'quiche']);
  var L_GOUTER = [article('chouquettes'), article('madeleines')];
  var L_GATEAUX = [article('entremets'), article('grandetarte')];
  var L_SAISON = SAISON.items.map(function (k) { return article(k); });
  var TOUS = {};
  [L_PAINS, L_VIENN, L_PATIS, L_MIDI, L_GOUTER, L_GATEAUX, L_SAISON].forEach(function (l) { l.forEach(function (x) { TOUS[x.id] = x; }); });

  /* ---------------- photos ---------------- */
  var PRIS = {};
  function prendre(cat, sens) {
    var l = PH[cat] || [];
    var ok = function (k) { var r = PR[k] || 1; return !sens || (sens === 'p' ? r < 1 : r >= 1); };
    for (var i = 0; i < l.length; i++) if (!PRIS[l[i]] && ok(l[i])) { PRIS[l[i]] = 1; return l[i]; }
    for (i = 0; i < l.length; i++) if (!PRIS[l[i]]) { PRIS[l[i]] = 1; return l[i]; }
    return l[0] || 'fournee-01';
  }
  function img(k, alt, cls, taille) {
    if (!k) return '';
    if (typeof k === 'object') return '<img class="' + (cls || '') + '" src="' + e(k.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '" loading="lazy" decoding="async">';
    PRIS[k] = 1;
    return '<img class="' + (cls || '') + '" src="' + DOSSIER + k + '-800.webp" srcset="' + DOSSIER + k + '-800.webp 800w, ' + DOSSIER + k + '.webp 1600w" sizes="' + (taille || '60vw') + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async">';
  }
  /* une photo dans son cadre, sous son papier de soie (il se retire quand elle arrive à l'écran) */
  function cadre(k, alt, cls, taille, legende) {
    var pro = typeof k === 'object';
    return '<figure class="ph ' + (cls || '') + '"><div class="ph-in">' + img(k, alt, 'plx', taille) + '<span class="soie" aria-hidden="true"></span></div>' +
      (legende || !pro ? '<figcaption>' + (legende ? '<span>' + legende + '</span>' : '') + (!pro ? '<small>Photo d’illustration</small>' : '') + '</figcaption>' : '') + '</figure>';
  }
  var PRO_I = 0;
  function photoMaison(cat, sens) { return PRO_I < PRO.length ? PRO[PRO_I++] : prendre(cat, sens); }

  /* ---------------- petits morceaux de mise en page ---------------- */
  function titre(t, tag, cls) {
    var i = 0;
    var h = t.replace(/<em>(.*?)<\/em>([.,!?:]?)|([^\s<]+)/g, function (m, it, ponct, mot) {
      if (it) { var ws = it.split(' '); return ws.map(function (w, k) { return '<span class="m" style="--i:' + (i++) + '"><em>' + w + '</em>' + (k === ws.length - 1 ? ponct || '' : '') + '</span>'; }).join(' '); }
      return '<span class="m" style="--i:' + (i++) + '">' + mot + '</span>';
    });
    return '<' + (tag || 'h2') + ' class="titre rv ' + (cls || '') + '">' + h + '</' + (tag || 'h2') + '>';
  }
  function surtitre(t) { return '<p class="surtitre rv"><span>' + t + '</span></p>'; }
  function bouton(p, t, plein, extra) { return '<a class="bt' + (plein ? ' plein' : '') + '" href="#' + p + '" data-p="' + p + '"' + (extra || '') + '>' + t + '</a>'; }
  function enseigne(t, cls) { return '<span class="or ' + (cls || '') + '">' + e(t) + '</span>'; }
  function nomDecoupe() {
    return NOM.split(' ').map(function (w, i) { return '<span class="m" style="--i:' + i + '">' + e(w) + '</span>'; }).join(' ');
  }
  var ST = statutTexte();
  function etat(cls) { return '<p class="etat ' + ST.cls + ' ' + (cls || '') + '"><i aria-hidden="true"></i><b>' + ST.court + '</b> <span>' + ST.long + '</span></p>'; }
  var LIGNE_METIER = METIER_COURT + (VILLE ? ' à ' + VILLE : '');
  /* la petite ligne au-dessus du nom : le métier, sauf si le nom le dit déjà (alors la ville) */
  var KICKER = NOM.toLowerCase().indexOf(METIER_COURT.split(' ')[0].toLowerCase()) >= 0 ? VILLE : METIER_COURT;
  var telLien = TEL ? 'href="tel:' + intl(TEL) + '"' : 'href="#boutique" data-p="boutique"';
  var telTxt = TEL ? TEL : 'Ici, votre téléphone';

  /* ---------------- les pages ---------------- */
  var PAGES = [['accueil', 'La maison'], ['pain', 'Le pain'], ['vitrine', 'La vitrine'], ['commander', 'Commander'], ['boutique', 'La boutique']];
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });

  /* Le jour de la commande : dimanche, ou le jour du week-end où la boutique est ouverte */
  var CIBLE = (function () {
    var d = plus(auj(), 1);
    for (var i = 0; i < 14; i++) { var x = plus(d, i); if (x.getDay() === 0 && !ferme(x)) return x; }
    for (i = 0; i < 14; i++) { x = plus(d, i); if (x.getDay() === 6 && !ferme(x)) return x; }
    for (i = 0; i < 14; i++) { x = plus(d, i); if (!ferme(x)) return x; }
    return d;
  })();
  var POUR = CIBLE.getDay() === 0 ? 'dimanche' : CIBLE.getDay() === 6 ? 'samedi' : JOURS[CIBLE.getDay()];

  /* ===== Accueil : la devanture ===== */
  function heros() {
    var disp = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
    var p1 = photoMaison('fournee', disp === 'b' ? 'p' : 'l');
    var dit = '<p class="h-dit rv">' + (PATISSERIE ? 'Le pain du jour, les viennoiseries du matin, les gâteaux du dimanche : une maison de boulangers et de pâtissiers.' : LEVAIN ? 'Des pains au levain, cuits chaque jour, et ce qu’il faut de douceurs pour le dimanche.' : 'Le pain du jour, les viennoiseries du matin, et ce qu’il faut de douceurs pour le goûter.') + '</p>';
    var actions = '<div class="h-actions rv">' + bouton('commander', 'Commander pour ' + POUR, true) + '<a class="bt" ' + telLien + '>' + (TEL ? 'Appeler, ' + e(TEL) : 'Ici, votre téléphone') + '</a></div>';
    var vitres = PATISSERIE ? ['Pains', 'Viennoiseries', 'Pâtisseries'] : LEVAIN ? ['Pains au levain', 'Farines choisies', 'Viennoiseries'] : ['Pains', 'Viennoiseries', 'Douceurs'];
    if (disp === 'b') {
      return '<section class="heros hb"><div class="hb-photo">' + cadre(p1, 'La boulangerie', 'grand', '55vw') + '</div>' +
        '<div class="hb-col"><div class="medaillon rv"><span class="md-k">' + e(KICKER) + '</span><h1 class="md-nom">' + nomDecoupe() + '</h1>' + (KICKER === VILLE ? '' : '<span class="md-v">' + e(VILLE) + '</span>') + '</div>' +
        dit + etat('rv') + actions + '</div></section>';
    }
    if (disp === 'c') {
      var p2 = photoMaison('vienno', 'l'), p3 = photoMaison('mains', 'l');
      return '<section class="heros hc"><div class="lambrequin"><div class="lb-in"><span class="lb-k">' + e(KICKER) + '</span><h1 class="lb-nom">' + nomDecoupe() + '</h1></div><span class="festons" aria-hidden="true"></span></div>' +
        '<div class="hc-vitre">' + cadre(p1, 'La boulangerie', 'v1', '50vw') + cadre(p2, 'Viennoiseries', 'v2', '25vw') + cadre(p3, 'Le travail de la pâte', 'v3', '25vw') + '</div>' +
        '<div class="hc-bas"><p class="hc-ville rv">' + e(LIGNE_METIER) + '</p>' + dit + '<div class="hc-d">' + etat('rv') + actions + '</div></div></section>';
    }
    return '<section class="heros ha"><div class="facade">' +
      '<div class="bandeau"><span class="moulure" aria-hidden="true"></span><div class="cartouche"><h1 class="fa-nom">' + nomDecoupe() + '</h1></div><span class="moulure" aria-hidden="true"></span></div>' +
      '<div class="baies"><div class="pilastre" aria-hidden="true"></div>' +
      '<div class="vitre-l"><p class="inscr">' + vitres.map(function (v) { return '<span>' + v + '</span>'; }).join('<i>·</i>') + '</p><p class="vl-ville">' + e(VILLE) + '</p></div>' +
      '<div class="pilastre" aria-hidden="true"></div><div class="vitre-c">' + cadre(p1, 'La boulangerie', 'grand', '60vw') + '</div><div class="pilastre" aria-hidden="true"></div>' +
      '<div class="vitre-r">' + etat() + '<p class="vr-tel"><a ' + telLien + '>' + e(telTxt) + '</a></p>' + bouton('commander', 'Commander', true) + '</div><div class="pilastre" aria-hidden="true"></div></div>' +
      '<div class="soubassement" aria-hidden="true"><span></span><span></span><span></span></div></div>' +
      '<div class="ha-bas"><p class="ha-l rv">' + e(LIGNE_METIER) + '</p>' + dit + actions + '</div></section>';
  }

  function motMaison() {
    var an = F.creation ? '<p class="mot-an rv">Depuis ' + e(F.creation) + '</p>' : '<p class="mot-an vide rv">Depuis <span>votre année</span></p>';
    if (F.description) {
      var sig = PRENOM ? PRENOM + ', et toute la maison' : 'Toute la maison';
      return '<section class="mot"><div class="mot-in">' + EPI + '<blockquote class="rv"><p>« ' + e(F.description) + ' »</p><footer>' + e(sig) + '</footer></blockquote>' + an + '</div></section>';
    }
    var t = LEVAIN ? 'Un pain qui prend son temps, des farines choisies, et une boutique où l’on se dit bonjour.' : 'Du pain chaque matin, des viennoiseries dorées, des gâteaux pour le dimanche : une boulangerie de quartier, comme on les aime.';
    return '<section class="mot"><div class="mot-in">' + EPI + '<p class="mot-gen rv">' + t + '</p><p class="mot-ici rv">Ici, quelques mots de vous : votre histoire, votre farine, votre façon de faire.</p>' + an + '</div></section>';
  }

  /* ===== La journée de la boutique : l'horloge ===== */
  var MOMENTS = (function () {
    var typ = null;
    if (HOR) { var best = -1; ORDRE.forEach(function (j) { var t = HOR[j].reduce(function (s, r) { return s + r[1] - r[0]; }, 0); if (t > best) { best = t; typ = HOR[j]; } }); }
    var ouv = typ ? typ[0][0] : 7 * 60, fin = typ ? typ[typ.length - 1][1] : 19 * 60 + 30;
    var dans = function (m) { return !typ || typ.some(function (r) { return m >= r[0] && m < r[1]; }); };
    var l = [
      { m: ouv, mot: 'À l’ouverture', t: 'La première fournée', p: LEVAIN ? 'Les grosses miches sont sorties du four dans la nuit ; les premières baguettes arrivent, encore chaudes, dans les paniers.' : 'Les baguettes arrivent encore chaudes dans les paniers. Le pain du jour est là quand la porte s’ouvre.', ph: 'fournee', k: 'pain' },
      { m: ouv + 90, mot: 'Le matin', t: 'La vitrine du matin', p: 'Croissants, pains au chocolat, brioches : la vitrine se remplit pour le petit déjeuner et pour ceux qui passent en allant travailler.', ph: 'vienno', k: 'vitrine' }
    ];
    if (MIDI) l.push({ m: 12 * 60, mot: 'À midi', t: 'Le midi', p: 'Sandwichs sur le pain de la maison, quiches, parts de tarte : de quoi déjeuner sur le pouce.', ph: 'midi', k: 'vitrine' });
    else l.push({ m: 11 * 60 + 45, mot: 'Avant midi', t: 'Le pain du déjeuner', p: 'Une autre fournée sort souvent avant midi : la baguette arrive tiède sur la table du déjeuner.', ph: 'fournee', k: 'pain' });
    if (DOUCEURS) l.push({ m: 16 * 60 + 30, mot: 'Quatre heures', t: 'Le goûter', p: 'Chouquettes, madeleines, pains au chocolat : la sortie de l’école passe par la boutique.', ph: 'gouter', k: 'vitrine' });
    l.push({ m: Math.max(ouv + 300, fin - 75), mot: 'En fin de journée', t: 'Le pain du soir', p: 'Le pain du dîner, et la commande du week-end que l’on vient poser au comptoir.', ph: 'papier', k: 'commander' });
    l.forEach(function (x) { x.dans = dans(x.m); });
    return l;
  })();
  function momentDe(min) {
    var k = 0;
    MOMENTS.forEach(function (x, i) { if (min >= x.m - 30) k = i; });
    return k;
  }
  function horloge() {
    var n = auj(), min = n.getHours() * 60 + n.getMinutes();
    var chiffres = '';
    for (var i = 1; i <= 12; i++) {
      var an = (i / 12) * Math.PI * 2;
      chiffres += '<text x="' + (100 + Math.sin(an) * 72).toFixed(1) + '" y="' + (100 - Math.cos(an) * 72 + 6).toFixed(1) + '">' + i + '</text>';
    }
    var traits = '';
    for (i = 0; i < 60; i++) traits += '<rect x="99.3" y="13" width="' + (i % 5 ? 1.4 : 2.6) + '" height="' + (i % 5 ? 4 : 8) + '" transform="rotate(' + i * 6 + ' 100 100)"/>';
    var cur = momentDe(min);
    MOMENTS.forEach(function (x) { x.ph = prendre(x.ph, 'l'); });
    return '<section class="journee" id="journee"><div class="jr-tete">' + surtitre('La journée de la boutique') + titre('Du premier pain <em>au dernier client</em>') + '</div>' +
      '<div class="jr-grille"><div class="jr-horloge rv"><div class="cadran" id="cadran" role="slider" tabindex="0" aria-label="Tourner l’aiguille pour parcourir la journée" aria-valuemin="0" aria-valuemax="1439" aria-valuenow="' + min + '" aria-valuetext="' + hm(min) + '">' +
      '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="c-tour" cx="100" cy="100" r="97"/><circle class="c-or" cx="100" cy="100" r="90"/><circle class="c-email" cx="100" cy="100" r="87"/>' +
      '<g class="c-traits">' + traits + '</g><g class="c-chiffres">' + chiffres + '</g>' +
      '<text class="c-nom" x="100" y="66">' + e(INITIALES) + '</text>' +
      '<g class="aig-h" id="aig-h"><path d="M100 104 L97 100 L100 52 L103 100 Z"/></g><g class="aig-m" id="aig-m"><path d="M100 108 L98.4 100 L100 26 L101.6 100 Z"/></g>' +
      '<circle class="c-axe" cx="100" cy="100" r="4.5"/></svg></div>' +
      '<p class="jr-heure" id="jr-heure"><b>' + hm(min) + '</b><span>maintenant</span></p><p class="jr-aide">Tournez l’aiguille, ou choisissez un moment.</p></div>' +
      '<div class="jr-moments"><ol class="jr-liste" role="list">' + MOMENTS.map(function (x, i) {
        return '<li><button type="button" class="jr-m' + (i === cur ? ' on' : '') + '" data-mo="' + i + '" aria-pressed="' + (i === cur) + '"><span class="jr-mot">' + x.mot + (HOR ? ' <i>' + hm(Math.round(x.m / 15) * 15) + '</i>' : '') + '</span><span class="jr-t">' + x.t + '</span></button></li>';
      }).join('') + '</ol>' +
      '<div class="jr-scene"><div class="jr-photos">' + MOMENTS.map(function (x, i) { return '<div class="jr-ph' + (i === cur ? ' on' : '') + '" data-ph="' + i + '">' + img(x.ph, x.t, '', '40vw') + '<span class="soie" aria-hidden="true"></span></div>'; }).join('') + '<small class="mention">Photos d’illustration</small></div>' +
      '<div class="jr-texte">' + MOMENTS.map(function (x, i) { return '<div class="jr-tx' + (i === cur ? ' on' : '') + '" data-tx="' + i + '"><p>' + x.p + '</p>' + bouton(x.k, x.k === 'commander' ? 'Commander pour ' + POUR : 'Voir ' + NOMS[x.k].toLowerCase()) + '</div>'; }).join('') + '</div></div></div></div>' +
      '<p class="jr-etat rv">' + (HOR ? '<b>' + ST.court + '</b>, ' + ST.long : 'Ici, vos horaires : l’horloge suivra les heures de la boutique, et dira si elle est ouverte.') + '</p></section>';
  }

  function troisMetiers() {
    var l = [
      { k: 'pain', t: 'Le pain', s: LEVAIN ? 'Levain naturel, longues fermentations' : 'Tradition, campagne, pains spéciaux', ph: prendre('fournee', 'p') },
      { k: 'vitrine', t: 'La viennoiserie', s: 'Le feuilletage du matin', ph: prendre('vienno', 'p') },
      { k: 'vitrine', t: DOUCEURS ? 'La pâtisserie' : 'Le goûter', s: DOUCEURS ? 'Tartes, éclairs, gâteaux du dimanche' : 'Brioches et petites douceurs', ph: prendre(DOUCEURS ? 'patisserie' : 'gouter', 'p') }
    ];
    return '<section class="metiers"><div class="mt-tete">' + surtitre('La maison') + titre('Trois métiers <em>sous la même enseigne</em>') + '</div><div class="mt-l">' + l.map(function (x, i) {
      return '<a class="mt-a mt-' + i + '" href="#' + x.k + '" data-p="' + x.k + '">' + cadre(x.ph, x.t, '', '33vw') + '<span class="mt-cart"><span class="mt-t">' + x.t + '</span><span class="mt-s">' + x.s + '</span></span></a>';
    }).join('') + '</div></section>';
  }

  function blocSaison() {
    return '<section class="saison"><div class="sa-in"><div class="sa-tx"><p class="sa-c rv"><span>' + e(SAISON.c) + '</span></p>' + titre(SAISON.t, 'h2', 'sur-peint') +
      '<p class="sa-p rv">' + SAISON.p + '</p>' + bouton('commander', SAISON.bt, true, ' data-saison="1"') + '</div>' + cadre(SAISON.ph, SAISON.t, 'sa-ph', '40vw') + '</div></section>';
  }

  var HERO_N = 0;
  function albumMaison() {
    var l = PRO.slice(HERO_N);
    if (l.length < 3) l = PRO;
    if (l.length < 3) return '';
    return '<section class="album"><div class="al-tete">' + surtitre('Chez nous') + titre('La boutique, <em>la vraie</em>') + '</div><div class="al-l">' +
      l.slice(0, 8).map(function (p) { return '<figure class="ph al-f" style="--r:' + p.r + '"><div class="ph-in">' + img(p, 'Photo de ' + NOM) + '<span class="soie" aria-hidden="true"></span></div></figure>'; }).join('') + '</div></section>';
  }

  function bandeCommande() {
    return '<section class="bande"><div class="bd-in"><p class="bd-k rv">Pour le week-end, pour une fête</p>' + titre('On vous le <em>met de côté</em>', 'h2', 'sur-peint') +
      '<p class="bd-p rv">Vos pains et vos gâteaux, le jour et l’heure : on vous les met de côté.</p>' + bouton('commander', 'Commander pour ' + POUR, true) + '</div></section>';
  }

  function pAccueil() { var h = heros(); HERO_N = PRO_I; return h + motMaison() + horloge() + troisMetiers() + blocSaison() + albumMaison() + bandeCommande(); }

  /* ===== Le pain ===== */
  function enTetePage(k, t, s, ph, alt) {
    return '<header class="en-tete"><div class="et-tx"><p class="et-k rv">' + s + '</p><h1 class="et-t"><span class="or">' + t + '</span></h1></div>' + cadre(ph, alt, 'et-ph', '60vw') + '</header>';
  }
  function prix(x) { return x.prix ? '<b class="prix">' + e(x.prix) + '</b>' : '<b class="prix vide">votre prix</b>'; }
  function pPain() {
    var tete = enTetePage('pain', 'La première fournée', 'Le pain', photoMaison('fournee', 'l'), 'Le pain du jour');
    var premier = L_PAINS[0];
    var miroir = '<section class="miroir-s"><div class="mi-tete">' + surtitre('Au comptoir') + titre('Les pains <em>du jour</em>') +
      '<p class="mi-aide rv">' + (CARTE_DONNEE ? 'Survolez un pain, ou touchez-le, pour le voir.' : 'Une liste d’exemple : vos pains et vos prix prendront leur place. Touchez un pain pour le voir.') + '</p></div>' +
      '<div class="mi-grille"><div class="miroir rv"><span class="mi-cadre" aria-hidden="true"></span><ul class="mi-l" role="list">' + L_PAINS.map(function (x, i) {
        return '<li><button type="button" class="mi-b' + (i === 0 ? ' on' : '') + '" data-mi="' + i + '"><span class="mi-n">' + e(x.nom) + '</span><span class="mi-pts" aria-hidden="true"></span>' + prix(x) + '</button></li>';
      }).join('') + '</ul></div><div class="mi-vue">' + L_PAINS.map(function (x, i) {
        var k = x.k ? photoDe(x.k) : '';
        return '<div class="mi-p' + (i === 0 ? ' on' : '') + '" data-mp="' + i + '">' + (k ? img(k, x.nom, '', '40vw') : '<span class="vide-ph">Ici, la photo de votre ' + e(x.nom.toLowerCase()) + '</span>') + '<span class="soie" aria-hidden="true"></span><p>' + e(x.texte || 'Quelques mots sur ce pain.') + '</p></div>';
      }).join('') + '</div></div></section>';
    /* combien de temps il se garde : une échelle de 1 à 7 jours */
    var garde = L_PAINS.filter(function (x) { return x.garde; }).slice(0, 5);
    var echelle = '<section class="garde"><div class="ga-tete">' + surtitre('Le pain se garde') + titre('Du jour <em>à la semaine</em>') + '</div>' +
      '<div class="ga-echelle rv"><div class="ga-regle" aria-hidden="true">' + [1, 2, 3, 4, 5, 6, 7].map(function (j) { return '<span>' + j + (j === 1 ? ' jour' : ' jours') + '</span>'; }).join('') + '</div>' +
      '<ul class="ga-l" role="list">' + garde.map(function (x, i) { return '<li style="--g:' + x.garde + ';--i:' + i + '"><span class="ga-n">' + e(x.nom) + '</span><span class="ga-barre"></span><span class="ga-j">' + (x.garde === 1 ? 'le jour même' : 'jusqu’à ' + x.garde + ' jours') + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="ga-conseils">' + [['Dans un torchon', 'ou un sac à pain en tissu, à l’abri de l’air, croûte vers le bas une fois entamé.'], ['Jamais au réfrigérateur', 'le froid le rassit plus vite qu’à l’air libre.'], ['Au congélateur', 'tranché le jour même, puis quelques minutes au four : il revient comme sorti de la boutique.']].map(function (c) {
        return '<div class="ga-c rv"><b>' + c[0] + '</b><p>' + c[1] + '</p></div>';
      }).join('') + '</div></section>';
    var mains = '<section class="geste"><div class="ge-l">' + cadre(prendre('mains', 'p'), 'Le façonnage', 'ge-1', '30vw', 'Façonner') + cadre(prendre('mains', 'l'), 'La pâte', 'ge-2', '40vw', 'Pétrir, laisser reposer') + '</div>' +
      '<div class="ge-tx">' + surtitre('Le geste') + titre('Du temps, <em>et des mains</em>') + '<p class="rv">' + (LEVAIN ? 'Le levain se nourrit chaque jour, la pâte fermente longtemps, chaque pain est façonné un à un : c’est ce temps-là qui donne la mie, la croûte et le goût.' : 'Pétrir, laisser pousser, diviser, façonner, grigner, cuire : un bon pain demande des heures, et des mains qui savent attendre.') + '</p></div></section>';
    return tete + miroir + mains + echelle + bandeCommande();
  }

  /* ===== La vitrine ===== */
  function rayon(id, moment, t, sous, l, ph, sens) {
    return '<section class="rayon ry-' + id + (sens ? ' inverse' : '') + '"><div class="ry-ph">' + cadre(ph, t, '', '45vw') + '</div><div class="ry-tx"><p class="ry-moment rv"><span>' + moment + '</span></p>' + titre(t) + '<p class="ry-s rv">' + sous + '</p>' +
      '<ul class="ry-l" role="list">' + l.map(function (x) { return '<li class="rv"><span class="ry-n">' + e(x.nom) + '</span><span class="ry-pts" aria-hidden="true"></span>' + prix(x) + (x.texte ? '<span class="ry-d">' + e(x.texte) + '</span>' : '') + '</li>'; }).join('') + '</ul></div></section>';
  }
  function pVitrine() {
    var s = enTetePage('vitrine', 'Du matin au goûter', 'La vitrine', prendre('boutique', 'l'), 'La vitrine');
    var i = 0;
    s += rayon('vienno', 'Le matin', 'Les viennoiseries', 'Pur beurre, feuilletées la veille, cuites le matin.', L_VIENN, prendre('vienno', 'p'), i++ % 2);
    if (DOUCEURS) s += rayon('patis', 'Toute la journée', PATISSERIE ? 'Les pâtisseries' : 'Quelques douceurs', 'Choux, tartes, feuilletages : la vitrine change avec les saisons.', L_PATIS, prendre('patisserie', 'p'), i++ % 2);
    if (MIDI) s += rayon('midi', 'À midi', 'Le midi', 'Sur le pain de la maison, à emporter.', L_MIDI, prendre('midi', 'p'), i++ % 2);
    s += rayon('gouter', 'Quatre heures', 'Le goûter', 'Les petites choses qu’on mange en marchant.', L_GOUTER, prendre('gouter', 'p'), i++ % 2);
    if (PATISSERIE) s += '<section class="gateaux"><div class="gt-in"><div class="gt-tx">' + surtitre('Sur commande') + titre('Les gâteaux <em>du dimanche</em>', 'h2', 'sur-peint') +
      '<p class="rv">Anniversaires, baptêmes, communions, simples dimanches : entremets, grandes tartes et pièces à partager se commandent quelques jours avant. Le parfum, le nombre de parts et les mots écrits dessus se choisissent.</p>' + bouton('commander', 'Commander un gâteau', true) + '</div>' +
      '<div class="gt-ph">' + cadre(prendre('patisserie', 'p'), 'Un gâteau', 'g1', '25vw') + cadre(prendre('papier', 'p'), 'Le paquet', 'g2', '25vw') + '</div></div></section>';
    s += '<p class="note-vitrine rv">' + (F.carte ? 'Les prix indiqués sont ceux de la maison ; les autres attendent les vôtres.' : 'Les produits sont des exemples : votre vitrine, vos noms et vos prix prendront leur place.') + '</p>';
    return s + bandeCommande();
  }

  /* ===== Commander pour dimanche ===== */
  function pCommander() {
    var jourCibleTxt = joliJour(CIBLE);
    var debut = plus(auj(), 1), nb = 14, d = auj();
    if (d.getMonth() === 11 && d.getDate() < 31) nb = Math.max(14, jours(debut, new Date(d.getFullYear(), 11, 31)) + 1);
    var joursH = [];
    for (var i = 0; i < nb; i++) {
      var x = plus(debut, i), f = ferme(x), fe = fete(x);
      joursH.push('<button type="button" class="cj' + (f ? ' barre' : '') + (jours(x, CIBLE) === 0 ? ' on' : '') + (fe ? ' fete' : '') + '" data-j="' + i + '"' + (f ? ' disabled aria-disabled="true"' : '') + ' aria-pressed="' + (jours(x, CIBLE) === 0) + '">' +
        '<span class="cj-j">' + JCOURT[x.getDay()] + '</span><span class="cj-n">' + x.getDate() + '</span><span class="cj-m">' + (f ? 'fermé' : fe ? fe : MCOURT[x.getMonth()]) + '</span></button>');
    }
    var groupes = [];
    if (['noel', 'galette', 'gras', 'paques', 'novembre'].indexOf(SAISON.k) >= 0) groupes.push(['saison', SAISON.t, L_SAISON]);
    groupes.push(['pains', 'Le pain', L_PAINS]);
    groupes.push(['vienno', 'Les viennoiseries', L_VIENN]);
    if (PATISSERIE) groupes.push(['gateaux', 'Les gâteaux', L_GATEAUX.concat(L_PATIS.slice(0, 3))]);
    else if (DOUCEURS) groupes.push(['gateaux', 'Les douceurs', L_PATIS.slice(0, 3).concat(L_GOUTER)]);
    var g = groupes.map(function (gr) {
      return '<fieldset class="cm-g cm-' + gr[0] + '"><legend>' + gr[1] + (gr[0] === 'saison' ? ' <i>' + e(SAISON.c) + '</i>' : '') + '</legend><ul role="list">' + gr[2].map(function (x) {
        return '<li class="cm-a" data-a="' + x.id + '"><span class="cm-n">' + e(x.nom) + (x.parts ? '<select class="cm-parts" aria-label="Nombre de parts pour ' + e(x.nom) + '"><option value="4">4 parts</option><option value="6" selected>6 parts</option><option value="8">8 parts</option><option value="10">10 parts</option></select>' : '') + '</span>' +
          '<span class="cm-q"><button type="button" class="moins" aria-label="Un de moins : ' + e(x.nom) + '">−</button><b aria-live="polite">0</b><button type="button" class="plus" aria-label="Un de plus : ' + e(x.nom) + '">+</button></span></li>';
      }).join('') + '</ul></fieldset>';
    }).join('');
    var envoi = MOBILE ? '<a class="bt plein" id="cm-sms" href="#">Envoyer par SMS</a>' : '';
    envoi += TEL ? '<a class="bt" ' + telLien + '>Appeler, ' + e(TEL) + '</a>' : '';
    envoi += MAIL ? '<a class="bt" id="cm-mail" href="#">Par courriel</a>' : '';
    if (!envoi) envoi = '<p class="cm-vide">Ici, votre portable : la commande partira par SMS vers lui.</p>';
    return '<header class="en-tete court"><div class="et-tx"><p class="et-k rv">Les commandes du week-end et des fêtes</p><h1 class="et-t"><span class="or">Commander pour ' + POUR + '</span></h1>' +
      '<p class="et-p rv">' + e(jourCibleTxt.charAt(0).toUpperCase() + jourCibleTxt.slice(1)) + (HOR ? ', ' + plages(CIBLE.getDay()) : '') + '. Choisissez, la maison prépare, vous passez prendre.</p></div></header>' +
      '<section class="commande"><div class="cm-form">' +
      '<div class="cm-etape"><h2 class="cm-h">Ce que vous emportez</h2>' + g + '</div>' +
      '<div class="cm-etape"><h2 class="cm-h">Le jour</h2><div class="cm-jours" id="cm-jours" role="group" aria-label="Le jour">' + joursH.join('') + '</div>' + (HOR ? '<p class="cm-note">' + fermetures() + ' : ces jours-là sont barrés.</p>' : '<p class="cm-note">Ici, vos jours de fermeture : ils seront barrés.</p>') + '</div>' +
      '<div class="cm-etape"><h2 class="cm-h">L’heure de passage</h2><div class="cm-heures" id="cm-heures" role="group" aria-label="L’heure"></div></div>' +
      '<div class="cm-etape cm-qui"><label><span class="cm-h">À quel nom</span><input id="cm-nom" type="text" autocomplete="given-name" placeholder="Votre prénom"></label><label><span class="cm-h">Un mot</span><textarea id="cm-mot" rows="2" placeholder="Bien cuite, tranché, un message sur le gâteau..."></textarea></label></div></div>' +
      '<aside class="cm-paquet" aria-label="Votre commande"><div class="boite" id="boite" aria-hidden="true"><span class="b-couv"></span><span class="b-soie"></span><span class="b-face"><span class="b-nom">' + e(NOM) + '</span></span><span class="b-ruban v"></span><span class="b-ruban h"></span><span class="b-noeud"><i></i><i></i></span></div>' +
      '<div class="etiquette"><p class="et-titre">Commande pour ' + e(NOM) + '</p><p class="et-quand" id="cm-quand"></p><ul class="et-l" id="cm-liste" role="list"></ul><p class="et-msg" id="cm-msg"></p></div>' +
      '<div class="cm-envoi">' + envoi + '</div><p class="cm-petit">La maison vous confirme la commande et le prix.</p></aside></section>';
  }

  /* ===== La boutique ===== */
  function pBoutique() {
    var ph = photoMaison('boutique', 'l');
    var semaine = ORDRE.map(function (j) {
      var t = HOR ? (HOR[j].length ? plages(j) : '<i>fermé</i>') : '<i class="vide">vos horaires</i>';
      return '<tr' + (j === auj().getDay() ? ' class="auj"' : '') + '><th scope="row">' + JOURS[j].charAt(0).toUpperCase() + JOURS[j].slice(1) + (j === auj().getDay() ? '<small>aujourd’hui</small>' : '') + '</th><td>' + t + '</td></tr>';
    }).join('');
    var adr = F.adresse ? e(F.adresse) : '<span class="vide">Ici, votre adresse</span>';
    var plan = F.adresse ? '<a class="bt" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(F.adresse + ', ' + (F.cp || '') + ' ' + VILLE) + '" target="_blank" rel="noopener">Ouvrir le plan</a>' : '';
    var tels = (MOBILE ? '<a href="tel:' + intl(MOBILE) + '">' + e(MOBILE) + '</a>' : '') + (FIXE_T ? '<a href="tel:' + intl(FIXE_T) + '">' + e(FIXE_T) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '');
    var reseaux = (F.facebook ? '<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') + (F.instagram ? '<a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '');
    var gal = PRO.length > PRO_I ? PRO.slice(PRO_I, PRO_I + 4) : [prendre('boutique', 'p'), prendre('papier', 'p'), prendre('boutique', 'p')];
    return enTetePage('boutique', 'Passer nous voir', 'La boutique, l’adresse, les heures', ph, 'La boutique') +
      '<section class="venir"><div class="vn-adr"><p class="surtitre rv"><span>L’adresse</span></p><p class="vn-a rv">' + adr + '</p><p class="vn-v rv">' + e((F.cp ? F.cp + ' ' : '') + VILLE) + (F.dans ? ', ' + e(F.dans) : '') + '</p>' + etat('rv') +
      '<div class="vn-bt rv">' + plan + (TEL ? '<a class="bt plein" ' + telLien + '>Appeler</a>' : '') + '</div>' +
      (tels ? '<p class="vn-tels rv">' + tels + '</p>' : '<p class="vn-tels vide rv">Ici, votre téléphone</p>') + (reseaux ? '<p class="vn-res rv">' + reseaux + '</p>' : '') +
      ((F.communes || []).length ? '<p class="vn-com rv">On vient aussi de ' + F.communes.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.</p>' : '') + '</div>' +
      '<div class="vn-sem"><h2 class="vn-h rv">La semaine</h2><table class="semaine rv"><tbody>' + semaine + '</tbody></table>' + (HOR ? '' : '<p class="cm-note">Vos horaires prendront place ici, et le site saura tout seul si la boutique est ouverte.</p>') + '</div></section>' +
      '<section class="galerie">' + gal.map(function (p, i) { return cadre(p, 'La boutique', 'gl-' + i, '33vw'); }).join('') + '</section>';
  }

  /* ---------------- la page ---------------- */
  var CONTENU = { accueil: pAccueil(), pain: pPain(), vitrine: pVitrine(), commander: pCommander(), boutique: pBoutique() };
  var credits = (F.credits || []).join(', ');
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '"' + (p[0] === 'accueil' ? ' aria-current="page"' : '') + '>' + p[1] + '</a>'; }).join('');
  B.insertAdjacentHTML('afterbegin',
    '<p class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<header class="tete" id="tete"><a class="t-nom" href="#accueil" data-p="accueil"><span class="or">' + e(NOM) + '</span><small>' + e(LIGNE_METIER) + '</small></a>' +
    '<nav class="t-nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="t-d"><a class="bt plein petit" href="#commander" data-p="commander">Commander</a><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a>' +
    '<button class="t-menu" id="t-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="mn-feuille"><button class="mn-fermer" id="mn-fermer" type="button">Fermer</button><span class="mn-nom or">' + e(NOM) + '</span><div class="mn-l">' + nav + '</div>' +
    '<a class="bt plein" ' + telLien + '>' + e(telTxt) + '</a></div></nav>' +
    '<div class="soie-tr" id="soie-tr" aria-hidden="true"><span class="st-f haut"></span><span class="st-f bas"></span><span class="st-cachet"><span class="st-t"></span></span></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page' + (p[0] === 'accueil' ? ' active' : '') + '" data-page="' + p[0] + '" id="pg-' + p[0] + '">' + CONTENU[p[0]] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pd-enseigne"><span class="or">' + e(NOM) + '</span><small>' + e(LIGNE_METIER) + '</small></div>' +
    '<div class="pd-cols"><div><h2>Les pages</h2><ul role="list">' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h2>Et autant d’autres que vous voulez</h2><ul role="list" class="pd-plus">' + ['Les gâteaux de fête et les pièces montées', 'Le traiteur et les buffets', 'Les marchés et les dépôts de pain', 'L’histoire de la maison', 'On recrute, les apprentis'].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' +
    '<div><h2>La boutique</h2><p>' + (F.adresse ? e(F.adresse) + '<br>' : '') + e((F.cp ? F.cp + ' ' : '') + VILLE) + '</p><p>' + (TEL ? '<a ' + telLien + '>' + e(TEL) + '</a>' : 'Ici, votre téléphone') + '</p>' + (HOR ? '<p>' + fermetures() + '</p>' : '') + '</div></div>' +
    '<p class="pd-photos">Photos d’illustration : ' + e(credits) + ' (Pexels). Elles seront remplacées par les vôtres.' + (PRO.length ? ' Les photos de la boutique sont celles de ' + e(NOM) + '.' : '') + '</p>' +
    '<div class="pd-bas"><a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites</small></span></a>' +
    '<p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><p class="pd-rep">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>');

  /* 10/12 : espaces insécables avant ? ! : ; et après « (aucun signe orphelin en début de ligne), y compris dans les textes qui changent */
  (function () {
    function fx(n) {
      if (n.nodeType === 3) { var v = n.nodeValue, w = v.replace(/[ \u00a0]([?!;])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); if (w !== v) n.nodeValue = w; }
      else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) for (var c = n.firstChild; c; c = c.nextSibling) fx(c);
    }
    fx(document.body);
    if ('MutationObserver' in window) new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fx(m.target); else m.addedNodes.forEach(fx); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  })();

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0); }

  /* apparitions */
  var io = null;
  function observer(r) {
    var el = $$('.rv, .ph, .jr-scene, .garde, .boite', r || D);
    if (CALME || FIXE || !('IntersectionObserver' in window)) { el.forEach(function (x) { x.classList.add('vu'); }); return; }
    if (!io) io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    el.forEach(function (x) { if (!x.classList.contains('vu')) io.observe(x); });
  }
  observer();

  /* très légère parallaxe des photos (mesures prises au changement de page et au redimensionnement) */
  var PLX = [];
  function mesurer() {
    PLX = [];
    if (CALME || FIXE) return;
    var y = window.scrollY, vh = innerHeight;
    $$('.page.active .ph .plx').forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.height) PLX.push({ el: im, c: r.top + y + r.height / 2, h: vh });
    });
  }
  var dernierY = -1;
  function parallaxe() {
    var y = window.scrollY;
    if (y !== dernierY) {
      dernierY = y;
      var mid = y + innerHeight / 2;
      for (var i = 0; i < PLX.length; i++) {
        var p = PLX[i], d = (p.c - mid) / p.h;
        if (d > -1.3 && d < 1.3) p.el.style.transform = 'translate3d(0,' + (d * -26).toFixed(1) + 'px,0) scale(1.08)';
      }
    }
    requestAnimationFrame(parallaxe);
  }
  if (!CALME && !FIXE) { requestAnimationFrame(parallaxe); }
  var tmr;
  addEventListener('resize', function () { clearTimeout(tmr); tmr = setTimeout(mesurer, 200); });
  addEventListener('load', mesurer);
  setTimeout(mesurer, 600);

  /* ---------------- changer de page : le papier de soie se replie puis se déplie ---------------- */
  var tr = $('#soie-tr'), occupe = false, PAGE = 'accueil';
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-p]').forEach(function (a) { if (a.closest('.t-nav, .mn-l')) { if (a.getAttribute('data-p') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    PAGE = id;
    enHaut();
    observer($('#pg-' + id));
    setTimeout(mesurer, 60);
  }
  function aller(id, ancre) {
    if (!NOMS[id]) id = 'accueil';
    fermerMenu();
    if (id === PAGE) { if (ancre) defiler(ancre); else if (lenis) lenis.scrollTo(0); else scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    if (CALME || FIXE || occupe) { montrer(id); if (ancre) defiler(ancre); return; }
    occupe = true;
    $('.st-t', tr).textContent = NOMS[id];
    tr.className = 'soie-tr entre';
    setTimeout(function () {
      montrer(id);
      tr.className = 'soie-tr entre pose';
      setTimeout(function () {
        tr.className = 'soie-tr sort';
        setTimeout(function () { tr.className = 'soie-tr'; occupe = false; if (ancre) defiler(ancre); }, 720);
      }, 380);
    }, 560);
  }
  function defiler(sel) { var el = $(sel); if (!el) return; if (lenis) lenis.scrollTo(el, { offset: -90 }); else el.scrollIntoView({ behavior: 'smooth' }); }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-p]');
    if (!a) return;
    ev.preventDefault();
    aller(a.getAttribute('data-p'));
  });
  if (location.hash && NOMS[location.hash.slice(1)]) montrer(location.hash.slice(1));
  addEventListener('hashchange', function () { var h = location.hash.slice(1); if (NOMS[h] && h !== PAGE) aller(h); });

  /* menu du téléphone : une feuille qui se déplie */
  var menu = $('#menu'), btMenu = $('#t-menu');
  function ouvrirMenu() { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ouvert'); }); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); }
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); setTimeout(function () { if (!menu.classList.contains('ouvert')) menu.hidden = true; }, CALME ? 0 : 450); }
  btMenu.addEventListener('click', ouvrirMenu);
  $('#mn-fermer').addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* l'en-tête s'affine quand on descend (sans rien écrire sur html ni body) */
  var tete = $('#tete'), affine = false;
  function surveilleTete() { var y = window.scrollY > 40; if (y !== affine) { affine = y; tete.classList.toggle('affine', y); } }
  if (lenis) lenis.on('scroll', surveilleTete); else addEventListener('scroll', surveilleTete, { passive: true });

  /* ---------------- l'horloge de la boutique ---------------- */
  var ANG = [0, 0];
  var cad = $('#cadran'), aigH = $('#aig-h'), aigM = $('#aig-m'), MIN = auj().getHours() * 60 + auj().getMinutes(), MO = momentDe(MIN);
  function poser(min, doux) {
    MIN = (min + 1440) % 1440;
    var h = (MIN / 60) % 12, m = MIN % 60;
    [aigH, aigM].forEach(function (g) { g.classList.toggle('doux', !!doux); });
    /* l'aiguille prend toujours le chemin le plus court (pas de tour à l'envers de 350 degrés) */
    var ah = h * 30, am = m * 6;
    ah += 360 * Math.round((ANG[0] - ah) / 360); am += 360 * Math.round((ANG[1] - am) / 360);
    ANG = [ah, am];
    aigH.style.transform = 'rotate(' + ah.toFixed(2) + 'deg)';
    aigM.style.transform = 'rotate(' + am.toFixed(2) + 'deg)';
    cad.setAttribute('aria-valuenow', MIN); cad.setAttribute('aria-valuetext', hm(MIN));
    var maint = Math.abs(MIN - (auj().getHours() * 60 + auj().getMinutes())) < 2;
    $('#jr-heure').innerHTML = '<b>' + hm(MIN) + '</b><span>' + (maint ? 'maintenant' : '&nbsp;') + '</span>';
    var k = momentDe(MIN);
    if (k !== MO) choisirMoment(k, false);
  }
  function choisirMoment(k, bouger) {
    MO = k;
    $$('.jr-m').forEach(function (b, i) { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); });
    $$('.jr-ph').forEach(function (b, i) { b.classList.toggle('on', i === k); });
    $$('.jr-tx').forEach(function (b, i) { b.classList.toggle('on', i === k); });
    if (bouger) poser(MOMENTS[k].m, true);
  }
  if (cad) {
    poser(MIN);
    $$('.jr-m').forEach(function (b) { b.addEventListener('click', function () { choisirMoment(+b.getAttribute('data-mo'), true); }); });
    var tire = false, prec = null;
    var angle = function (ev) { var r = cad.getBoundingClientRect(); return Math.atan2(ev.clientX - (r.left + r.width / 2), -(ev.clientY - (r.top + r.height / 2))) * 180 / Math.PI; };
    cad.addEventListener('pointerdown', function (ev) { tire = true; prec = angle(ev); cad.setPointerCapture(ev.pointerId); cad.classList.add('tire'); ev.preventDefault(); });
    cad.addEventListener('pointermove', function (ev) {
      if (!tire) return;
      var an = angle(ev), d = an - prec;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      prec = an;
      poser(Math.round(MIN + d * 2), false); /* un tour de l'aiguille des minutes : une heure */
    });
    var lacher = function () { tire = false; cad.classList.remove('tire'); };
    cad.addEventListener('pointerup', lacher); cad.addEventListener('pointercancel', lacher);
    cad.addEventListener('keydown', function (ev) {
      var k = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 }[ev.key];
      if (k) { ev.preventDefault(); poser(MIN + k, true); }
    });
  }

  /* ---------------- le miroir des pains ---------------- */
  $$('.mi-b').forEach(function (b) {
    var voir = function () {
      var i = b.getAttribute('data-mi');
      $$('.mi-b').forEach(function (x) { x.classList.toggle('on', x === b); });
      $$('.mi-p').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-mp') === i); });
    };
    b.addEventListener('click', voir); b.addEventListener('mouseenter', voir); b.addEventListener('focus', voir);
  });

  /* ---------------- la commande ---------------- */
  var QTE = {}, PARTS_CH = {}, JOUR = null, HEURE = '';
  var debutCm = plus(auj(), 1);
  $$('.cj').forEach(function (b) { if (b.classList.contains('on')) JOUR = plus(debutCm, +b.getAttribute('data-j')); });
  if (!JOUR) JOUR = CIBLE;
  function heures() {
    var l = [];
    if (HOR && HOR[JOUR.getDay()].length) HOR[JOUR.getDay()].forEach(function (r) { for (var m = Math.ceil((r[0] + 30) / 30) * 30; m <= r[1] - 15; m += 30) l.push(m); });
    else for (var m = 7 * 60 + 30; m <= 12 * 60; m += 30) l.push(m);
    if (!l.length) l = [9 * 60];
    var choix = l.indexOf(9 * 60) >= 0 ? 9 * 60 : l[Math.min(2, l.length - 1)];
    HEURE = hm(choix);
    $('#cm-heures').innerHTML = l.map(function (m) { return '<button type="button" class="ch' + (m === choix ? ' on' : '') + '" aria-pressed="' + (m === choix) + '" data-h="' + hm(m) + '">' + hm(m) + '</button>'; }).join('') +
      (HOR ? '' : '<p class="cm-note">Une heure souhaitée, que la maison vous confirme.</p>');
  }
  /* « 2 baguettes de tradition », « 3 pains au chocolat » : le premier mot (et l'adjectif qui le suit) au pluriel */
  function pluriel(nom, n) {
    var m = nom.split(' ');
    m[0] = m[0].charAt(0).toLowerCase() + m[0].slice(1);
    if (n < 2) return m.join(' ');
    var s = function (w) { return /[sxz]$/.test(w) ? w : /eau$/.test(w) ? w + 'x' : w + 's'; };
    m[0] = s(m[0]);
    if (m[1] && (['grande', 'petite', 'petit', 'grand'].indexOf(m[0].replace(/s$/, '')) >= 0 || /ée$/.test(m[1]))) m[1] = s(m[1]);
    return m.join(' ');
  }
  var boite = $('#boite');
  function message() {
    var lignes = [];
    Object.keys(QTE).forEach(function (id) { if (QTE[id] > 0) { var x = TOUS[id]; lignes.push(QTE[id] + ' ' + pluriel(x.nom, QTE[id]) + (x.parts ? ' (' + (PARTS_CH[id] || 6) + ' parts)' : '')); } });
    var nom = ($('#cm-nom').value || '').trim(), mot = ($('#cm-mot').value || '').trim();
    var quand = joliJour(JOUR) + ', vers ' + HEURE;
    $('#cm-quand').textContent = quand.charAt(0).toUpperCase() + quand.slice(1) + (nom ? ', au nom de ' + nom : '');
    $('#cm-liste').innerHTML = lignes.length ? lignes.map(function (l) { return '<li>' + e(l) + '</li>'; }).join('') : '<li class="vide">Votre paquet est encore vide.</li>';
    var txt = 'Bonjour ' + NOM + ', je voudrais commander pour ' + quand + ' : ' + (lignes.length ? lignes.join(', ') : '(à compléter)') + '.' + (mot ? ' ' + mot + (/[.!?]$/.test(mot) ? '' : '.') : '') + (nom ? ' Au nom de ' + nom + '.' : '') + ' Merci !';
    $('#cm-msg').textContent = txt;
    var sms = $('#cm-sms'); if (sms) sms.href = 'sms:' + intl(MOBILE) + '?&body=' + encodeURIComponent(txt);
    var ml = $('#cm-mail'); if (ml) ml.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Commande pour ' + joliJour(JOUR)) + '&body=' + encodeURIComponent(txt);
    boite.classList.toggle('pleine', lignes.length > 0);
  }
  var cj = $('#cm-jours');
  if (cj) {
    heures();
    cj.addEventListener('click', function (ev) {
      var b = ev.target.closest('.cj'); if (!b || b.disabled) return;
      $$('.cj', cj).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      JOUR = plus(debutCm, +b.getAttribute('data-j')); heures(); message();
    });
    $('#cm-heures').addEventListener('click', function (ev) {
      var b = ev.target.closest('.ch'); if (!b) return;
      $$('.ch').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      HEURE = b.getAttribute('data-h'); message();
    });
    $$('.cm-a').forEach(function (li) {
      var id = li.getAttribute('data-a'), q = $('b', li);
      var maj = function (d) {
        QTE[id] = Math.max(0, Math.min(30, (QTE[id] || 0) + d)); q.textContent = QTE[id]; li.classList.toggle('pris', QTE[id] > 0);
        if (d > 0 && !CALME) { boite.classList.remove('hop'); void boite.offsetWidth; boite.classList.add('hop'); }
        message();
      };
      $('.plus', li).addEventListener('click', function () { maj(1); });
      $('.moins', li).addEventListener('click', function () { maj(-1); });
      var s = $('.cm-parts', li); if (s) s.addEventListener('change', function () { PARTS_CH[id] = s.value; message(); });
    });
    $('#cm-nom').addEventListener('input', message); $('#cm-mot').addEventListener('input', message);
    /* en décembre et janvier, la bûche ou la galette sont déjà dans le paquet quand on arrive de la saison */
    D.addEventListener('click', function (ev) {
      if (!ev.target.closest('[data-saison]')) return;
      var li = $('.cm-saison .cm-a'); if (li && !QTE[li.getAttribute('data-a')]) $('.plus', li).click();
    });
    message();
  }

  /* ---------------- Ouverture : les lettres dorées se posent sur le panneau peint, puis le panneau devient l'enseigne ----------------
     html.ouverture (posée par la page) : tout l'écran est le panneau de la devanture (sa couleur, ses deux filets d'or) ;
     le nom s'y pose lettre à lettre, à la feuille d'or (chaque lettre arrive avec un éclat, puis un reflet passe sur tout le
     nom). Puis le panneau se resserre jusqu'à l'enseigne de l'accueil (le bandeau, le médaillon ou le lambrequin selon la
     disposition) et le nom se pose exactement sur le sien (la copie reste seule jusqu'au bout, le vrai nom prend le relais
     à la dernière image : jamais deux noms à la fois) ; le reste de l'accueil arrive, les photos apparaissent en fondu
     (sans papier de soie). Dès la première image, le panneau porte ses filets et son losange d'or, que le nom remplace. Il attend les polices et la photo d'accueil (0,8 s au moins, 2,5 s au plus).
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms). */
  function heroVu() { $$('.page.active .heros .rv, .page.active .heros .ph').forEach(function (x) { x.classList.add('vu'); }); }
  heroVu();
  window.OUVERTURE = (function () {
    if (!H.classList.contains('ouverture')) return null;
    var hero = $('.page.active .heros'), nom = hero && $('h1', hero), plaque = hero && ($('.bandeau', hero) || $('.medaillon', hero) || $('.lambrequin', hero));
    var heroImg = hero && $('.ph img', hero);
    if (!nom || !plaque) { H.classList.remove('ouverture'); return null; }
    var TL = 1250, TT = 950, MAX = 2500;
    var ov = D.createElement('div'); ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true');
    var pan = D.createElement('div'); pan.className = 'ouv-pan'; ov.appendChild(pan);
    // le nom : une copie du titre de l'accueil, en plus grand, découpée en lettres
    var copie = nom.cloneNode(true); copie.removeAttribute('id'); copie.className = nom.className + ' ouv-nom';
    $$('.m', copie).forEach(function (m) {
      m.innerHTML = m.textContent.split('').map(function (c) { return '<span class="l">' + e(c) + '</span>'; }).join('');
    });
    ov.appendChild(copie); B.appendChild(ov);
    var lettres = $$('.l', copie), N = lettres.length;
    var rond = getComputedStyle(plaque).borderTopLeftRadius.indexOf('%') > 0 || plaque.classList.contains('medaillon');
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now(), K = 1, G = null;
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var doux = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var lerp = function (a, b, x) { return a + (b - a) * x; };
    // mise en place : la copie a la taille du titre multipliée par K (mêmes coupures de ligne), centrée à l'écran
    function poser() {
      var r = nom.getBoundingClientRect(), cs = getComputedStyle(nom), vw = innerWidth, vh = innerHeight;
      K = Math.max(1, Math.min(vw < 700 ? 2 : 2.2, vw * .86 / r.width, vh * .42 / r.height));
      // les mêmes lignes que le titre de l'accueil (les lettres séparées perdent un peu de crénage : on coupe à la main)
      var mots = $$('.m', nom), mc = $$('.m', copie);
      $$('br', copie).forEach(function (b) { b.parentNode.removeChild(b); });
      mots.forEach(function (m, i) { if (i && m.offsetTop > mots[i - 1].offsetTop + 2) mc[i].parentNode.insertBefore(D.createElement('br'), mc[i]); });
      copie.style.cssText = 'white-space:nowrap;width:' + (r.width * K * 1.1 + 10) + 'px;font-size:' + (parseFloat(cs.fontSize) * K) + 'px;text-align:' + cs.textAlign + ';letter-spacing:' + (parseFloat(cs.letterSpacing) * K || 0) + 'px';
      // l'or court d'une lettre à l'autre comme sur le mot entier
      $$('.m', copie).forEach(function (m) {
        var W = m.getBoundingClientRect().width, x0 = m.getBoundingClientRect().left;
        $$('.l', m).forEach(function (l) {
          var ox = l.getBoundingClientRect().left - x0;
          l.style.backgroundSize = (W * 2.6).toFixed(1) + 'px 100%';
          l.style.backgroundPosition = (-.128 * W - ox).toFixed(1) + 'px 0';
        });
      });
      var rc = copie.getBoundingClientRect(); G = { r: r, w: rc.width, h: rc.height };
    }
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null, heroImg && heroImg.decode ? heroImg.decode().catch(function () {}) : null];
    Promise.all(attentes).then(function () { pret = true; poser(); });
    function dessine(t) {
      if (!G) poser();
      var vw = innerWidth, vh = innerHeight;
      // les lettres se posent une à une, avec un éclat d'or
      var a0 = 80, a1 = TL * .78, du = 380, pas = N > 1 ? (a1 - a0 - du) / (N - 1) : 0;
      lettres.forEach(function (l, j) {
        var x = dans(a0 + j * pas, a0 + j * pas + du, t), d = doux(x);
        // le reflet qui passe sur tout le nom, à la fin du chargement
        var re = Math.max(0, 1 - Math.abs((t - (TL * .8 + j * (TL * .2 / Math.max(1, N)))) / 140));
        l.style.opacity = Math.min(1, x * 2.2).toFixed(3);
        l.style.top = (-.22 * (1 - d)).toFixed(3) + 'em';
        l.style.filter = 'brightness(' + (1 + .9 * (1 - d) * (x > 0 ? 1 : 0) + .55 * re).toFixed(3) + ') drop-shadow(.03em .05em 0 rgba(0,0,0,.42))';
      });
      // le panneau : plein écran, puis il se resserre jusqu'à l'enseigne
      var P = plaque.getBoundingClientRect(), o = ease(dans(TL, TL + TT * .8, t)), x2 = dans(TL + TT * .76, TL + TT * .94, t);
      pan.style.left = lerp(0, P.left, o).toFixed(1) + 'px'; pan.style.top = lerp(0, P.top, o).toFixed(1) + 'px';
      pan.style.width = lerp(vw, P.width, o).toFixed(1) + 'px'; pan.style.height = lerp(vh, P.height, o).toFixed(1) + 'px';
      pan.style.borderRadius = rond ? lerp(0, 50, o).toFixed(2) + '%' : '0';
      pan.style.opacity = (1 - x2).toFixed(3);
      pan.style.setProperty('--orn', (1 - dans(60, 420, t)).toFixed(3));
      // le nom : du centre de l'écran à sa place sur l'enseigne
      // centre sur centre : du milieu de l'écran au milieu du titre de l'accueil
      var R = nom.getBoundingClientRect(), s = lerp(1, 1 / K, o);
      var mx = lerp(vw / 2, R.left + R.width / 2, o), my = lerp(vh / 2, R.top + R.height / 2, o);
      var tx = mx - G.w * s / 2, ty = my - G.h * s / 2;
      copie.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
      // calage fin : chaque mot de la copie arrive exactement sur le sien (les lettres séparées perdent un peu de crénage,
      // et l'interligne de la copie n'est pas tout à fait celui du titre)
      var mcs = $$('.m', copie), mrs = $$('.m', nom);
      mcs.forEach(function (m) { m.style.transform = ''; });
      if (o > 0) mcs.forEach(function (m, i) {
        if (!mrs[i]) return;
        var a = m.getBoundingClientRect(), b = mrs[i].getBoundingClientRect();
        m.style.transform = 'translate(' + ((b.left - a.left) * o / s).toFixed(2) + 'px,' + ((b.top - a.top) * o / s).toFixed(2) + 'px)';
      });
    }
    function ouvrir() { if (ouvert) return; ouvert = true; H.classList.remove('ouverture'); H.classList.add('ouvre'); }
    function finir() {
      if (fin) return; fin = true;
      H.classList.remove('ouverture', 'ouvre');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      mesurer(); if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // les lettres attendent leurs polices ; le chargement tient sur le nom posé tant que tout n'est pas prêt (2,5 s au plus)
      if (!pret && now - debut < 900) dt = 0;
      else if (!pret && now - debut < MAX - TT && t + dt > TL * .96) t = TL * .96; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      if (pret || now - debut >= 900) dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; pret = true; t = ms; poser();
      if (t >= TL) {
        ouvrir(); getComputedStyle(B).opacity;
        (D.getAnimations ? D.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = Math.min(t - TL, 5000); } catch (x) {} });
      }
      dessine(Math.min(t, TL + TT - 1));
      return t;
    }
    if (lenis) lenis.stop();
    ov.addEventListener('click', function () { if (t < TL) t = TL; });
    var mImg = Q.match(/[?&]image=(\d+)/);
    lettres.forEach(function (l) { l.style.opacity = 0; });
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (!window.OUVERTURE && lenis) lenis.start();
})();
