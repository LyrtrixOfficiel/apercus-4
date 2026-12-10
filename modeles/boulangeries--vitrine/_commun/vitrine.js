/* Famille « Boulangeries », DA « La vitrine » (boulangeries--vitrine, 02/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : une boulangerie pâtisserie de centre-ville, lumineuse et gourmande. Le site est une longue vitrine éclairée
   qu'on parcourt de côté au défilement, rayon par rayon ; chaque produit (vraie photo détourée) est posé sur son étagère
   de verre avec son étiquette, il se soulève au survol, et « Mettre de côté » l'ajoute à la réservation pour demain.
   Ce qui bouge : la vitrine qui s'allume (ouverture : les produits tombent sur l'étagère, le mur devient l'accueil), la vitrine qui glisse d'un rayon à l'autre entre deux pages,
   la longue vitrine qui défile de côté, les produits qui se soulèvent, la pancarte Ouvert / Fermé qui se retourne,
   le présentoir des pains qui tourne, les baguettes qui s'empilent, le plateau de la réservation qui se remplit.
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
  var MIDI = a('snacking') || a('traiteur') || !PREST.length;
  var COURT = TYPE === 'patisserie' ? 'Boulangerie pâtisserie' : METIER;
  var METIER_V = COURT + (VILLE ? ' à ' + VILLE : '');
  var MOBILE = F.mobile || '', FIXE_T = F.fixe || '', MAIL = F.mail || '';
  var TEL = MOBILE || FIXE_T;
  function intl(n) { n = String(n).replace(/[^\d+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var PH = '../_commun/photos/', PR = '../_commun/produits/';
  var P = F.pr || {}, DIM = F.dim || {};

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
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); } // 10/12 : insécables, « 15 h 30 » ne se coupe plus
  function joliJour(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function plages(j) { return HOR[j].map(function (r) { return hm(r[0]) + ' à ' + hm(r[1]); }).join(', '); }
  function statut() {
    if (!HOR) return null;
    var n = auj(), j = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    var r = HOR[j];
    for (var i = 0; i < r.length; i++) if (m >= r[i][0] && m < r[i][1]) return { ouvert: true, fin: r[i][1], bientot: r[i][1] - m <= 30 };
    for (i = 0; i < r.length; i++) if (r[i][0] > m) return { ouvert: false, quand: 'à ' + hm(r[i][0]), pause: i > 0 };
    for (var k = 1; k <= 7; k++) {
      var jj = (j + k) % 7;
      if (HOR[jj].length) return { ouvert: false, quand: (k === 1 ? 'demain' : JOURS[jj]) + ' à ' + hm(HOR[jj][0][0]) };
    }
    return null;
  }
  function statutTexte() {
    var s = statut();
    if (!s) return { cls: 'inconnu', mot: 'Ouvert ?', court: 'Vos horaires ici', long: 'Ouvert ou fermé, affiché en direct.' };
    if (s.ouvert) return { cls: s.bientot ? 'bientot' : 'ouvert', mot: 'Ouvert', court: s.bientot ? 'Ouvert, mais plus pour longtemps' : 'Ouvert maintenant', long: (s.bientot ? 'On ferme à ' : 'Jusqu’à ') + hm(s.fin) };
    return { cls: 'ferme', mot: 'Fermé', court: s.pause ? 'C’est la pause' : 'Fermé pour l’instant', long: 'On rouvre ' + s.quand };
  }
  function fermetures() {
    if (!HOR) return '';
    var f = ORDRE.filter(function (j) { return !HOR[j].length; }).map(function (j) { return JOURS[j]; });
    if (!f.length) return 'Ouvert tous les jours';
    if (f.length === 1) return 'Fermé le ' + f[0];
    return 'Fermé le ' + f.slice(0, -1).join(', le ') + ' et le ' + f[f.length - 1];
  }

  /* ---------------- la saison, calculée à la date du jour ---------------- */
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
  function compte(n, quoi) { return n === 0 ? [quoi, 'c’est aujourd’hui'] : n === 1 ? [quoi, 'c’est demain'] : [quoi + ' dans', n + ' jours']; }
  function saison() {
    var d = auj(), y = d.getFullYear(), m = d.getMonth(), j = new Date(y, m, d.getDate());
    var p = paques(y), mardiGras = plus(p, -47), pentecote = plus(p, 49);
    var meres = dernierDimanche(y, 4); if (jours(meres, pentecote) === 0) meres = dimanche(y, 5, 1);
    var peres = dimanche(y, 5, 3);
    var noel = new Date(y, 11, 25), epi = epiphanie(y);
    if (m === 11 && d.getDate() <= 24) return LEVAIN && !PATISSERIE ?
      { t: 'Les pains de fête', p: 'Miches aux noix, aux figues, grandes couronnes à partager : pour la table de Noël, mieux vaut réserver.', c: compte(jours(j, noel), 'Noël'), k: 'campagne', bt: 'Je réserve mon pain de fête' } :
      { t: 'Les bûches de Noël', p: 'Pâtissière, glacée ou tout chocolat : la bûche se réserve, pour être sûr de l’avoir le soir venu.', c: compte(jours(j, noel), 'Noël'), k: 'buche', bt: 'Je réserve ma bûche' };
    if (m === 11) { var e2 = epiphanie(y + 1); return { t: 'Bientôt, la galette des rois', p: 'Frangipane ou brioche des rois : l’Épiphanie tombe le dimanche ' + e2.getDate() + ' janvier. On vous la met de côté ?', c: compte(jours(j, e2), 'L’Épiphanie'), k: 'galette', bt: 'Je réserve ma galette' }; }
    if (m === 0) return { t: 'La galette des rois', p: 'Frangipane, pommes, ou brioche des rois aux fruits confits : avec sa fève et sa couronne, tout le mois de janvier.', c: jours(j, epi) >= 0 ? compte(jours(j, epi), 'L’Épiphanie') : ['Tout le mois', 'de janvier'], k: 'galette', bt: 'Je réserve ma galette' };
    if (jours(j, mardiGras) >= 0 && m <= 2) return { t: 'Mardi gras, les beignets', p: 'Beignets, bugnes ou merveilles selon les régions : Mardi gras tombe le ' + mardiGras.getDate() + ' ' + MOIS[mardiGras.getMonth()] + '.', c: compte(jours(j, mardiGras), 'Mardi gras'), k: 'brioche', bt: 'Je réserve' };
    if (jours(j, p) >= 0) return { t: 'Pâques, le ' + p.getDate() + ' ' + MOIS[p.getMonth()], p: 'Lapins et œufs en chocolat, brioches tressées, nids : la table de Pâques se prépare, et se réserve.', c: compte(jours(j, p), 'Pâques'), k: 'paques', bt: 'Je réserve pour Pâques' };
    if (jours(j, meres) >= 0) return { t: 'La fête des mères', p: 'Un entremets, une tarte, quelques mots écrits dessus : un gâteau pour elle, le dimanche ' + meres.getDate() + ' ' + MOIS[meres.getMonth()] + '.', c: compte(jours(j, meres), 'La fête des mères'), k: PATISSERIE ? 'grandetarte' : 'tartefruits', bt: 'Je réserve son gâteau' };
    if (jours(j, peres) >= 0) return { t: 'La fête des pères', p: 'Une tarte au chocolat, son pain préféré, ses croissants du dimanche : c’est le ' + peres.getDate() + ' juin.', c: compte(jours(j, peres), 'La fête des pères'), k: 'tartechoco', bt: 'Je réserve' };
    if (m <= 7) return { t: 'Les tartes de l’été', p: 'Fraises, abricots, framboises, fruits rouges : les tartes suivent le marché, semaine après semaine.', c: ['Selon les fruits', 'du moment'], k: 'tartefruits', bt: 'Je réserve une tarte' };
    if (m === 8) return { t: 'La rentrée des goûters', p: 'Pains au chocolat, brioches, tartes aux quetsches : les goûters reprennent, le pain des tartines aussi.', c: ['Le mois', 'des quetsches'], k: 'chocolat', bt: 'Je réserve' };
    if (m === 9) return { t: 'Le temps des pommes', p: 'Tartes fines, chaussons aux pommes, pain aux noix : l’automne passe au four.', c: ['Le mois', 'des pommes'], k: 'tartefruits', bt: 'Je réserve' };
    return { t: 'Bientôt, les bûches', p: 'Pain d’épices, pains aux noix et aux figues, et les premières commandes de bûches : la saison des fêtes commence.', c: compte(jours(j, noel), 'Noël'), k: PATISSERIE ? 'buche' : 'campagne', bt: 'Je réserve' };
  }
  var SAISON = saison();

  /* ---------------- le catalogue : nom, texte, rayon, taille sur l'étagère ---------------- */
  var CAT = {
    tradition: ['Baguette de tradition', 'Farine, eau, sel, levain ou levure : rien d’autre. Une croûte qui chante, une mie crème.', 'pains', .5],
    baguette: ['Baguette', 'La blanche de tous les jours, croustillante, pour le midi comme pour le soir.', 'pains', .42],
    campagne: ['Pain de campagne', 'Un peu de seigle, une croûte épaisse et farinée : il tient plusieurs jours.', 'pains', .95],
    levain: ['Pain au levain', 'Fermentation lente, mie dense et parfumée, une pointe d’acidité.', 'pains', .82],
    seigle: ['Pain de seigle', 'Mie sombre et serrée, goût profond : avec les huîtres, le fromage, le beurre salé.', 'pains', .82],
    cereales: ['Pain aux céréales', 'Lin, tournesol, sésame : une mie pleine de graines.', 'pains', .82],
    complet: ['Pain complet', 'La farine avec tout le grain : plus de goût, plus de mâche.', 'pains', .82],
    epeautre: ['Petit épeautre', 'Une céréale ancienne, douce et ronde en bouche.', 'pains', .82],
    mie: ['Pain de mie', 'Moelleux, à trancher : pour les tartines et les croque-monsieur.', 'pains', .95],
    brioche: ['Brioche tressée', 'Du beurre, des œufs, une mie qui file : pour le dimanche matin.', 'pains', 1],
    croissant: ['Croissant', 'Feuilleté, doré, croustillant dehors et tendre dedans.', 'viennoiseries', .62],
    chocolat: ['Pain au chocolat', 'Deux barres de chocolat dans la pâte feuilletée.', 'viennoiseries', .55],
    briochette: ['Brioche', 'Moelleuse, dorée, à partager ou pas.', 'viennoiseries', .9],
    eclair: ['Éclair', 'Pâte à choux, crème au chocolat, glaçage brillant.', 'patisseries', .78],
    parisbrest: ['Paris-Brest', 'Une couronne de choux et une crème pralinée.', 'patisseries', .9],
    tartefruits: ['Tartelette aux fruits', 'Pâte sablée, crème, fruits frais posés un à un.', 'patisseries', .62],
    tartechoco: ['Tarte au chocolat', 'Une ganache lisse sur une pâte sablée, quelques myrtilles.', 'patisseries', .62],
    macarons: ['Macarons', 'Coque croquante, cœur fondant, une couleur par parfum.', 'patisseries', .72],
    grandparis: ['Paris-Brest à partager', 'Une grande couronne de choux et sa crème pralinée, pour six ou huit.', 'gateaux', .95],
    grandetarte: ['Grande tarte aux fruits rouges', 'Fraises, myrtilles, mûres : une tarte à partager.', 'gateaux', .82],
    pyramide: ['Pyramide de macarons', 'Toutes les couleurs, montées en pyramide pour une fête.', 'gateaux', .5],
    club: ['Sandwich club', 'Pain de mie grillé, poulet, crudités : à emporter.', 'midi', .74],
    garni: ['Croissant garni', 'Un croissant, du jambon, des crudités : le midi sur le pouce.', 'midi', .7],
    salade: ['Salade du midi', 'Une grande salade composée, à emporter.', 'midi', .72],
    buche: ['Bûche de Noël', 'Pâtissière, glacée ou tout chocolat, sur réservation.', 'saison', .75],
    galette: ['Galette des rois', 'Frangipane, feuilletage doré, une fève et une couronne.', 'saison', .75],
    paques: ['Lapin de Pâques', 'Chocolat au lait ou noir, et des œufs à cacher.', 'saison', .9]
  };
  function deviner(nom, cat) {
    var n = nom.toLowerCase();
    var tests = cat === 'pains' ? [['tradition', /tradi/], ['levain', /levain/], ['campagne', /campagne/], ['seigle', /seigle/], ['cereales', /c[ée]r[ée]al|graine/], ['complet', /complet/], ['epeautre', /[ée]peautre/], ['mie', /mie\b/], ['brioche', /brioche/], ['baguette', /baguette|ficelle|flûte/]]
      : cat === 'viennoiseries' ? [['chocolat', /chocolat|chocolatine/], ['briochette', /brioche/], ['croissant', /croissant/]]
        : cat === 'patisseries' ? [['eclair', /[ée]clair/], ['parisbrest', /paris/], ['tartechoco', /chocolat/], ['macarons', /macaron/], ['tartefruits', /tarte|fruit|fraise/]]
          : [['club', /club|sandwich/], ['garni', /croissant|garni/], ['salade', /salade/]];
    for (var i = 0; i < tests.length; i++) if (tests[i][1].test(n)) return tests[i][0];
    return null;
  }
  // un article : sa clé, son nom, son texte, son prix (de la fiche, sinon vide), sa photo détourée (ou rien)
  function article(k, nom, prix, txt) {
    var c = CAT[k] || ['', '', '', .7];
    return { k: k || '', nom: nom || c[0], txt: txt || c[1], prix: prix || '', img: k ? P[k] : '', t: c[3] };
  }
  // une même photo n'est montrée qu'une fois par rayon : le pain suivant qui la réclame garde un emplacement à sa photo
  function unique(l) { var vu = {}; l.forEach(function (x) { if (x.img) { if (vu[x.img]) x.img = ''; else vu[x.img] = 1; } }); return l; }
  function liste(cat, defaut) {
    var c = F.carte && F.carte[cat];
    if (c && c.length) {
      var l = c.map(function (x) { var k = deviner(x.nom, cat); return article(k, x.nom, x.prix, x.texte); });
      defaut.forEach(function (k) { if (l.length < Math.min(4, defaut.length) && !l.some(function (x) { return x.k === k; })) l.push(article(k)); });
      return unique(l);
    }
    return unique(defaut.map(function (k) { return article(k); }));
  }
  var L_PAINS = liste('pains', LEVAIN ? ['levain', 'campagne', 'tradition', 'mie', 'brioche'] : ['tradition', 'baguette', 'campagne', 'levain', 'mie', 'brioche']);
  var L_VIENN = liste('viennoiseries', ['croissant', 'chocolat', 'briochette']);
  var L_PATIS = liste('patisseries', PATISSERIE ? ['eclair', 'tartefruits', 'tartechoco', 'macarons', 'parisbrest'] : ['eclair', 'tartefruits', 'macarons']);
  var L_GAT = ['grandetarte', 'grandparis', 'pyramide'].map(function (k) { return article(k); });
  var L_MIDI = liste('midi', ['club', 'garni', 'salade']);
  var AVEC_PRIX = !!(F.carte && (F.carte.pains || F.carte.viennoiseries || F.carte.patisseries));
  var TOUS = {};
  [L_PAINS, L_VIENN, L_PATIS, L_GAT, L_MIDI].forEach(function (l, li) { l.forEach(function (x, i) { x.id = ['p', 'v', 's', 'g', 'm'][li] + i; TOUS[x.id] = x; }); });
  var SAI = article(SAISON.k); SAI.id = 'sa'; TOUS.sa = SAI;

  function src(cle, petit) { return PR + cle + (petit ? '-500' : '') + '.webp'; }
  function produit(x, cls, petit) {
    if (!x.img) return '<span class="vide-prod ' + (cls || '') + '" aria-hidden="true"><i>Ici, la photo de votre ' + e(x.nom.charAt(0).toLowerCase() + x.nom.slice(1)) + '</i></span>';
    var r = DIM[x.img] || 1;
    return '<img class="' + (cls || '') + '" src="' + src(x.img, petit) + '" alt="' + e(x.nom) + '" style="--r:' + r + '" decoding="async" loading="lazy" draggable="false">';
  }
  function prix(p, gat) { return p ? '<b class="prix">' + e(p) + '</b>' : '<b class="prix vide">' + (gat ? 'Sur commande' : 'Ici, votre prix') + '</b>'; }
  var PENTES = [-2.2, 1.6, -1, 2.4, -1.8, .8, -2.6, 1.2];

  /* ---------------- les pages ---------------- */
  var PAGES = [['vitrine', 'La vitrine'], ['pain', 'Le pain'], ['douceurs', 'Les douceurs'], ['reserver', 'Je réserve'], ['boutique', 'La boutique']];
  var NOMS = {}, RAYONC = { vitrine: 1, pain: 2, douceurs: 3, reserver: 4, boutique: 5 };
  PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });

  function titre(t, tag, cls) {
    var i = 0;
    var h = t.replace(/<em>(.*?)<\/em>([.,!?]?)|([^\s<]+)/g, function (m, it, ponct, mot) {
      if (it) { var ws = it.split(' '); return ws.map(function (w, k) { return '<span class="m" style="--i:' + (i++) + '"><em>' + w + '</em>' + (k === ws.length - 1 ? ponct : '') + '</span>'; }).join(' '); }
      return '<span class="m" style="--i:' + (i++) + '">' + mot + '</span>';
    });
    return '<' + (tag || 'h2') + ' class="tm ' + (cls || '') + '">' + h + '</' + (tag || 'h2') + '>';
  }
  function bouton(p, t, plein, extra) { return '<a class="bt' + (plein ? ' plein' : '') + '" href="#' + p + '" data-p="' + p + '"' + (extra || '') + '>' + t + '</a>'; }
  function pastille() {
    var s = statutTexte();
    return '<p class="pastille ' + s.cls + '" data-statut><i aria-hidden="true"></i><b class="st-c">' + s.court + '</b><span class="st-l">' + s.long + '</span></p>';
  }
  function nomH1() { return '<h1 class="nom ajuste">' + NOM.split(' ').map(function (w, i) { return '<span class="m" style="--i:' + i + '">' + e(w) + '</span>'; }).join(' ') + '</h1>'; }
  function etiquette(x, gat) {
    return '<span class="etiq" style="--pente:' + PENTES[(x.id.charCodeAt(1) + x.id.length) % PENTES.length] + 'deg"><span class="et-n">' + e(x.nom) + '</span>' + prix(x.prix, gat) +
      '<span class="et-q" data-q="' + x.id + '" hidden>0</span>' +
      '<button class="plus" type="button" data-ajoute="' + x.id + '" aria-label="Mettre de côté : ' + e(x.nom) + '"><span aria-hidden="true">+</span></button></span>';
  }
  // un produit posé sur l'étagère, avec son étiquette
  function pose(x, gat) {
    return '<div class="prod" data-id="' + x.id + '" style="--t:' + x.t + ';--r:' + (DIM[x.img] || 1) + '"><span class="prod-o">' + produit(x, 'prod-i') + '<i class="ombre" aria-hidden="true"></i></span>' + etiquette(x, gat) + '</div>';
  }

  var PRO = (F.photos || []).slice();
  function photoPro(p, cls) { return '<img class="' + (cls || '') + '" src="' + e(p.f) + '" alt="Photo de ' + e(NOM) + '" loading="lazy" decoding="async" style="--r:' + (p.l / p.h).toFixed(3) + '">'; }

  /* ----- l'accueil ----- */
  function heros() {
    var d = F.disposition || 'a';
    var desc = F.description ? '<p class="h-desc monte">' + e(F.description) + '</p>' :
      '<p class="h-desc monte">Le pain du jour, les viennoiseries du matin, les gâteaux des grands jours' + (VILLE ? ', à ' + e(VILLE) : '') + '.</p>';
    var kick = '<p class="h-metier monte"><span>' + e(COURT) + '</span>' + (VILLE ? '<b>' + e(VILLE) + '</b>' : '') + '</p>';
    var bts = '<div class="h-bts monte">' + bouton('reserver', 'Je réserve pour demain', true) + bouton('vitrine', 'Voir la vitrine', false, ' data-va="lv"') + '</div>';
    var texte = '<div class="h-t">' + kick + nomH1() + desc + pastille() + bts + '</div>';
    var tri = LEVAIN && !PATISSERIE ? [TOUS.p1 || L_PAINS[0], L_VIENN[0], L_PAINS[0]] : [L_PAINS.filter(function (x) { return x.k === 'campagne'; })[0] || L_PAINS[0], L_VIENN[0], L_PATIS[1] || L_PATIS[0]];
    var photo = PRO.length ? '<figure class="h-photo">' + photoPro(PRO[0]) + '</figure>' : '';
    if (d === 'b') {
      var cinq = [L_PAINS[0], L_VIENN[0], L_PATIS[0], L_VIENN[1] || L_VIENN[0], L_PATIS[2] || L_PATIS[0]];
      return '<section class="heros hb">' + texte + '<div class="hb-vit"><span class="reglette" aria-hidden="true"></span>' + photo +
        '<div class="hb-et">' + cinq.slice(0, 3).map(function (x) { return pose(x); }).join('') + '</div>' +
        '<div class="hb-et bas">' + [L_PATIS[3] || L_PATIS[0], cinq[3], L_PAINS[2] || L_PAINS[1]].map(function (x) { return pose(x); }).join('') + '</div>' +
        '<span class="vitre" aria-hidden="true"></span></div></section>';
    }
    if (d === 'c') {
      var star = PATISSERIE ? (TOUS.g0 && TOUS.g0.img ? TOUS.g0 : L_PATIS[0]) : LEVAIN ? (L_PAINS[1] || L_PAINS[0]) : L_VIENN[0];
      return '<section class="heros hc">' + texte + '<div class="hc-scene"><span class="hc-arche" aria-hidden="true">' + (PRO.length ? photoPro(PRO[0]) : '') + '</span>' +
        '<div class="hc-socle"><span class="hc-prod" id="hc-prod">' + produit(star, 'hc-i') + '</span><span class="hc-cyl" aria-hidden="true"></span>' + etiquette(star) + '</div></div></section>';
    }
    return '<section class="heros ha"><div class="ha-mur">' + texte + photo + '</div><div class="ha-comptoir"><span class="marbre" aria-hidden="true"></span>' +
      '<div class="ha-prods">' + tri.map(function (x) { return pose(x); }).join('') + '</div></div></section>';
  }
  var RAYONS = [
    ['pains', 'Les pains', 'Du four ce matin', L_PAINS, 2],
    ['viennoiseries', 'Les viennoiseries', 'Pur beurre, feuilletées', L_VIENN, 1],
    ['patisseries', PATISSERIE ? 'Les pâtisseries' : 'Quelques douceurs', 'Pour le dessert, ou tout de suite', L_PATIS, 3]
  ];
  if (PATISSERIE) RAYONS.push(['gateaux', 'Les gâteaux', 'Sur commande, pour les grands jours', L_GAT, 5]);
  if (MIDI) RAYONS.push(['midi', 'Le midi', 'À emporter, à toute heure du déjeuner', L_MIDI, 4]);
  function longueVitrine() {
    var n = 0;
    return '<section class="lv" id="lv" aria-label="La vitrine, rayon par rayon"><div class="lv-scene"><span class="reglette" aria-hidden="true"></span>' +
      '<div class="lv-piste" id="lv-piste">' +
      '<div class="lv-entree"><p class="kicker">La vitrine</p>' + titre('Faites <em>défiler</em> la vitrine.', 'h2') +
      '<p>Rayon par rayon, tout ce qui sort du four. Touchez un produit pour le voir de près, et <b>+</b> pour le mettre de côté.</p>' +
      '<p class="lv-rayons">' + RAYONS.map(function (r) { return '<span>' + r[1] + '</span>'; }).join('') + '</p></div>' +
      RAYONS.map(function (r) {
        n += r[3].length;
        return '<div class="rayon ry-' + r[0] + '" style="--rc:var(--r' + r[4] + ')"><div class="ry-tete"><p class="ry-k">Rayon ' + (RAYONS.indexOf(r) + 1) + '</p><h3 class="ajuste">' + r[1].split(' ').map(function (w) { return '<span class="m">' + w + '</span>'; }).join(' ') + '</h3><p class="ry-s">' + r[2] + '</p>' +
          (r[0] === 'gateaux' ? '<p class="ry-l">' + bouton('douceurs', 'Commander un gâteau', false, ' data-va="gat"') + '</p>' : '') + '</div>' +
          '<div class="ry-l">' + r[3].map(function (x) { return pose(x, r[0] === 'gateaux'); }).join('') + '</div></div>';
      }).join('') +
      '<div class="lv-fin"><p class="kicker">Au bout de la vitrine</p><p class="lv-f-t">' + n + ' produits, et ce n’est qu’un aperçu.</p>' + bouton('reserver', 'Je réserve pour demain', true) + '</div>' +
      '</div><div class="lv-socle"><span class="marbre" aria-hidden="true"></span><span class="lv-nom">' + e(NOM) + '</span></div>' +
      '<span class="vitre" id="lv-vitre" aria-hidden="true"></span>' +
      (AVEC_PRIX ? '' : '<p class="lv-note">Photos d’illustration, prix à remplir : chaque étiquette attend les vôtres.</p>') + '</div></section>';
  }
  function pancarte() {
    var s = statutTexte();
    var auj0 = auj().getDay();
    return '<section class="ouvert s"><div class="enveloppe ov-g"><div class="ov-t">' + '<p class="kicker monte">' + (VILLE ? e(VILLE) + ', ' : '') + 'en ce moment</p>' +
      titre('Ouvert <em>maintenant</em> ?', 'h2') + '<p class="ov-l monte" data-statut-long>' + s.long + '</p>' +
      '<p class="ov-j monte">' + (HOR ? 'Aujourd’hui, ' + JOURS[auj0] + ' : <b>' + (HOR[auj0].length ? plages(auj0) : 'fermé') + '</b>. ' + fermetures() + '.' : 'Vos horaires ici : la pancarte se retournera toute seule.') + '</p>' +
      '<p class="ov-a monte"><b>' + (F.adresse ? e(F.adresse) : 'Ici, votre adresse') + '</b>' + (VILLE ? ', ' + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) : '') + '</p>' +
      '<div class="h-bts monte">' + bouton('boutique', 'Toute la semaine', false) + (TEL ? '<a class="bt" href="tel:' + intl(TEL) + '">Appeler</a>' : '') + '</div></div>' +
      '<div class="ov-p"><div class="pancarte ' + s.cls + '" id="pancarte" data-statut-p><span class="pc-v"><span class="pc-f pc-o"><small>Entrez,</small>Ouvert</span><span class="pc-f pc-x">' + (s.cls === 'inconnu' ? '<small>Selon l’heure,</small>' + s.mot : '<small>Désolé,</small>Fermé') + '</span></span></div>' + // 10/12 : sans horaires, la pancarte ne dit plus « Fermé »
      '<p class="pc-c" data-statut-c>' + s.court + '</p></div></div></section>';
  }
  function blocSaison() {
    var c = SAISON.c;
    return '<section class="saison s" style="--rc:var(--r3)"><div class="enveloppe sa-g"><div class="sa-p"><span class="sa-socle" aria-hidden="true"></span>' + produit(SAI, 'sa-i') + '</div>' +
      '<div class="sa-t"><p class="kicker monte">En ce moment</p>' + titre(SAISON.t, 'h2') + '<p class="monte">' + SAISON.p + '</p>' +
      '<p class="sa-c monte"><span>' + c[0] + '</span><b>' + c[1] + '</b></p>' +
      '<div class="h-bts monte"><a class="bt plein" href="#reserver" data-p="reserver" data-ajoute-va="sa">' + SAISON.bt + '</a></div></div></div></section>';
  }
  function chezNous() {
    if (!PRO.length) return '';
    return '<section class="chez s"><div class="enveloppe"><p class="kicker monte">Chez ' + e(NOM) + '</p>' + titre('La boutique, <em>en vrai</em>.', 'h2') +
      '<div class="ch-l">' + PRO.slice(0, 6).map(function (p) { return '<figure class="ph monte">' + photoPro(p) + '</figure>'; }).join('') + '</div></div></section>';
  }
  function appel(t, p) {
    return '<section class="appel s"><div class="enveloppe ap-g"><p class="ap-t">' + t + '</p>' + bouton(p || 'reserver', p === 'boutique' ? 'Voir la boutique' : 'Je réserve pour demain', true) + '</div></section>';
  }
  function pVitrine() { return heros() + longueVitrine() + pancarte() + blocSaison() + chezNous(); }

  /* ----- le pain ----- */
  function pPain() {
    var camp = L_PAINS.filter(function (x) { return x.k === 'campagne'; })[0] || article('campagne');
    var mots = LEVAIN ? ['Farine', 'Eau', 'Sel', 'Levain'] : ['Farine', 'Eau', 'Sel', 'Le temps'];
    return '<section class="pn-tete s"><div class="enveloppe pt-g"><div class="pt-t"><p class="kicker monte">Le pain</p>' + titre(LEVAIN ? 'Levain naturel, <em>longue pousse</em>.' : 'Croûte dorée, <em>mie tendre</em>.', 'h1') +
      '<p class="monte">' + (LEVAIN ? 'Des pains de garde, au levain naturel, qui gardent leur goût plusieurs jours.' : 'La tradition, la baguette, les pains de campagne et de seigle : tout sort du four avant l’ouverture.') + '</p>' +
      '<p class="pt-mots">' + mots.map(function (m, i) { return '<span style="--i:' + i + '">' + m + '</span>'; }).join('') + '</p></div>' +
      '<div class="pt-p"><span class="marbre bloc" aria-hidden="true"></span>' + produit(camp, 'pt-i') + '</div></div></section>' +
      '<section class="tourn s"><div class="enveloppe tn-g"><div class="tn-l"><p class="kicker monte">Sur le présentoir</p>' + titre('Choisissez <em>votre</em> pain.', 'h2') +
      '<ol class="tn-liste" role="list">' + L_PAINS.map(function (x, i) {
        return '<li><button type="button" data-tn="' + i + '" aria-pressed="' + (i === 0) + '"><span class="tn-n">' + e(x.nom) + '</span>' + prix(x.prix) + '</button></li>';
      }).join('') + '</ol></div>' +
      '<div class="tn-p" aria-live="polite"><div class="tn-plateau"><span class="tn-pied" aria-hidden="true"></span><span class="tn-disque" aria-hidden="true"></span><div class="tn-prods">' +
      L_PAINS.map(function (x, i) { return '<span class="tn-prod' + (i === 0 ? ' on' : '') + '" data-tp="' + i + '" style="--t:' + x.t + '">' + produit(x, 'tn-i') + '</span>'; }).join('') + '</div></div>' +
      '<div class="tn-fiche"><p class="tn-fn" id="tn-fn">' + e(L_PAINS[0].nom) + '</p><p class="tn-ft" id="tn-ft">' + e(L_PAINS[0].txt) + '</p>' +
      '<button class="bt plein" type="button" id="tn-aj">Le mettre de côté</button></div></div></div></section>' +
      '<section class="tablee s" style="--rc:var(--r2)"><div class="enveloppe tb-g"><div class="tb-t"><p class="kicker monte">Pour une tablée</p>' + titre('Combien de <em>baguettes</em> ?', 'h2') +
      '<p class="monte">Une baguette pour trois ou quatre convives, un peu plus s’il y a du fromage. Réglez le nombre, on compte pour vous.</p>' +
      '<label class="tb-r" for="tb-n"><span>Nous serons</span><output id="tb-o">8</output><span>à table</span></label>' +
      '<input type="range" id="tb-n" min="2" max="30" value="8" aria-label="Nombre de convives">' +
      '<p class="tb-res"><b id="tb-b">3</b> <span id="tb-m">baguettes de tradition</span></p><button class="bt plein" type="button" id="tb-aj">Les mettre de côté</button></div>' +
      '<div class="tb-pile" id="tb-pile" aria-hidden="true"></div></div></section>' +
      '<section class="garder s"><div class="enveloppe"><p class="kicker monte">Le garder bon</p><p class="gd-p monte">Dans un <mark>sac en tissu</mark>, jamais au réfrigérateur, la croûte contre la planche, et tranché <mark>au dernier moment</mark>. Le pain de campagne se garde trois jours, la baguette se mange le jour même.</p></div></section>' +
      appel('Votre pain vous attend demain matin ?');
  }

  /* ----- les douceurs ----- */
  function pDouceurs() {
    var cr = L_VIENN[0];
    var plat = L_PATIS.concat(L_VIENN.slice(1));
    return '<section class="dc-tete s"><div class="enveloppe dt-g"><div class="dt-t"><p class="kicker monte">' + (PATISSERIE ? 'La pâtisserie' : 'Les douceurs') + '</p>' + titre('Feuilleté, <em>doré</em>, croustillant.', 'h1') +
      '<p class="monte">Du beurre, de la farine, et des heures de tourage : la pâte se plie et se replie avant de lever. Le croissant du matin, le pain au chocolat du goûter.</p></div>' +
      '<div class="dt-p" id="dt-p"><span class="dt-rond" aria-hidden="true"></span><span class="dt-tour" id="dt-tour">' + produit(cr, 'dt-i') + '</span>' + etiquette(cr) + '</div></div></section>' +
      '<section class="plateau s"><div class="enveloppe"><p class="kicker monte">La vitrine réfrigérée</p>' + titre((PATISSERIE ? 'Les pâtisseries' : 'Quelques douceurs') + ' <em>du jour</em>.', 'h2') +
      '<div class="pl-vitrine"><span class="reglette" aria-hidden="true"></span><div class="pl-et">' + plat.slice(0, Math.ceil(plat.length / 2)).map(function (x) { return pose(x); }).join('') + '</div>' +
      '<div class="pl-et">' + plat.slice(Math.ceil(plat.length / 2)).map(function (x) { return pose(x); }).join('') + '</div><span class="vitre" aria-hidden="true"></span></div></div></section>' +
      (PATISSERIE ? gateauCommande() : '<section class="fete s" style="--rc:var(--r5)"><div class="enveloppe"><p class="kicker monte">Pour une fête</p>' + titre('Un gâteau, <em>une pièce</em>, une grande tarte ?', 'h2') +
        '<p class="monte">Demandez-nous : on vous dit ce qui est possible, et pour quand.</p><div class="h-bts monte">' + bouton('reserver', 'Faire ma demande', true) + '</div></div></section>') +
      blocSaison();
  }
  function gateauCommande() {
    var g = L_GAT;
    return '<section class="gat s" id="gat" style="--rc:var(--r5)"><div class="enveloppe gt-g"><div class="gt-t"><p class="kicker monte">Les gâteaux sur commande</p>' + titre('Le gâteau <em>des grands jours</em>.', 'h2') +
      '<p class="monte">Choisissez le gâteau, le nombre de parts et les mots à écrire dessus : l’étiquette de commande se remplit, et part avec votre réservation.</p>' +
      '<div class="puces" id="gt-ch" role="group" aria-label="Le gâteau">' + g.map(function (x, i) { return '<button type="button" data-g="' + i + '" aria-pressed="' + (i === 0) + '">' + e(x.nom) + '</button>'; }).join('') + '</div>' +
      '<label class="gt-r" for="gt-parts"><span>Parts</span><output id="gt-po">8</output></label><input type="range" id="gt-parts" min="4" max="30" step="2" value="8" aria-label="Nombre de parts">' +
      '<label class="champ" for="gt-mot"><span>Écrit dessus</span><input type="text" id="gt-mot" maxlength="32" placeholder="Joyeux anniversaire Léa"></label></div>' +
      '<div class="gt-p"><div class="gt-scene"><span class="gt-pied" aria-hidden="true"></span><span class="gt-disque" aria-hidden="true"></span>' +
      g.map(function (x, i) { return '<span class="gt-prod' + (i === 0 ? ' on' : '') + '" data-gp="' + i + '">' + produit(x, 'gt-i') + '</span>'; }).join('') + '</div>' +
      '<div class="gt-carton"><p class="gc-k">Commande</p><p class="gc-n" id="gc-n">' + e(g[0].nom) + '</p><p class="gc-l"><span id="gc-p">8 parts</span><span id="gc-m">Sans inscription</span></p>' +
      '<button class="bt plein" type="button" id="gt-aj">Ajouter à ma réservation</button></div></div></div></section>';
  }

  /* ----- je réserve ----- */
  function pReserver() {
    var groupes = [['Le pain', L_PAINS], ['Les viennoiseries', L_VIENN], [PATISSERIE ? 'Les pâtisseries' : 'Les douceurs', L_PATIS]];
    if (PATISSERIE) groupes.push(['Les gâteaux', L_GAT]);
    if (MIDI) groupes.push(['Le midi', L_MIDI]);
    groupes.push(['En ce moment', [SAI]]);
    return '<section class="rs s"><div class="enveloppe rs-g"><div class="rs-f"><p class="kicker monte">Je réserve</p>' + titre('Votre pain, <em>mis de côté</em>.', 'h1') +
      '<p class="monte">Choisissez le jour, l’heure et ce qu’il vous faut : ' + e(NOM) + ' vous le met de côté.</p>' +
      '<fieldset class="rs-b"><legend>Quel jour ?</legend><div class="puces" id="rs-j"></div></fieldset>' +
      '<fieldset class="rs-b"><legend>Vers quelle heure ?</legend><label class="rs-h" for="rs-hr"><output id="rs-ho">8 h</output><span id="rs-hl"></span></label>' +
      '<input type="range" id="rs-hr" min="0" max="10" value="0" aria-label="Heure de passage"></fieldset>' +
      groupes.map(function (g) {
        return '<fieldset class="rs-b"><legend>' + g[0] + '</legend><ul class="rs-l">' + g[1].map(function (x) {
          return '<li class="rs-i" data-id="' + x.id + '"><span class="rs-v">' + produit(x, '', true) + '</span><span class="rs-n">' + e(x.nom) + (x.prix ? '<small>' + e(x.prix) + '</small>' : '') + '</span>' +
            '<span class="pas"><button type="button" class="moins" data-moins="' + x.id + '" aria-label="Un de moins : ' + e(x.nom) + '">−</button><output data-q="' + x.id + '">0</output><button type="button" class="plus" data-ajoute="' + x.id + '" aria-label="Un de plus : ' + e(x.nom) + '">+</button></span></li>';
        }).join('') + '</ul></fieldset>';
      }).join('') +
      '<fieldset class="rs-b"><legend>À quel nom ?</legend><label class="champ" for="rs-nom"><span>Votre prénom</span><input type="text" id="rs-nom" autocomplete="given-name" placeholder="Julie"></label>' +
      '<label class="champ" for="rs-mot"><span>Un mot (facultatif)</span><textarea id="rs-mot" rows="2" placeholder="Une baguette pas trop cuite, s’il vous plaît"></textarea></label></fieldset></div>' +
      '<div class="rs-d"><div class="rs-colle"><div class="rs-plat"><span class="marbre" aria-hidden="true"></span><p class="rs-pk">Votre plateau</p><div class="rs-pp" id="rs-pp"></div><p class="rs-pv" id="rs-pv">Il est vide pour l’instant : touchez les <b>+</b>.</p></div>' +
      '<div class="rs-msg"><p class="rs-mk">Votre message</p><p class="rs-mt" id="rs-mt"></p></div>' +
      '<div class="rs-bts">' + (MOBILE ? '<a class="bt plein eteint" id="rs-sms" href="#" aria-disabled="true">Envoyer par SMS</a>' : '') +
      (TEL ? '<a class="bt" href="tel:' + intl(TEL) + '">Appeler, ' + e(TEL) + '</a>' : '') +
      (MAIL ? '<a class="bt eteint" id="rs-mail" href="#">Par mail</a>' : '') +
      (!TEL && !MAIL ? '<p class="vide-l">Ici, votre portable : le message partira vers lui.</p>' : '') + '</div>' +
      '<p class="rs-n2">Le message s’ouvre déjà écrit. On règle en boutique.</p></div></div></div></section>';
  }

  /* ----- la boutique ----- */
  function pBoutique() {
    var s = statutTexte(), j0 = auj().getDay();
    var semaine = ORDRE.map(function (d) {
      var t = HOR ? (HOR[d].length ? HOR[d].map(function (r) { return '<span>' + hm(r[0]) + ' à ' + hm(r[1]) + '</span>'; }).join('') : '<span>Fermé</span>') : '<span class="vide-l">Vos horaires</span>';
      return '<li class="' + (d === j0 ? 'auj ' : '') + (HOR && !HOR[d].length ? 'clos' : '') + '"><b>' + JOURS[d] + '</b>' + t + (d === j0 ? '<i>Aujourd’hui</i>' : '') + '</li>';
    }).join('');
    var gal = PRO.length ? PRO.map(function (p) { return '<figure class="ph monte">' + photoPro(p) + '</figure>'; }).join('') :
      (F.amb || []).map(function (k) { return '<figure class="ph monte illu"><img src="' + PH + k + '-800.webp" alt="" loading="lazy" decoding="async" style="--r:' + ((F.adim || {})[k] || 1.4) + '"></figure>'; }).join('');
    return '<section class="bq-tete s"><div class="enveloppe"><p class="kicker monte">La boutique</p>' + titre('Passez <em>nous voir</em>.', 'h1') + pastille() + '</div></section>' +
      '<section class="semaine s"><div class="enveloppe"><ol class="sm-l" aria-label="Horaires de la semaine">' + semaine + '</ol>' +
      '<p class="sm-n monte">' + (HOR ? fermetures() + '. Les jours fériés, les horaires peuvent changer.' : 'Ici, vos horaires : le site dira tout seul, à la minute près, si la boutique est ouverte.') + '</p></div></section>' +
      '<section class="venir s"><div class="enveloppe vn-g"><div class="vn-a"><p class="kicker monte">Venir</p><p class="vn-ad monte"><b>' + (F.adresse ? e(F.adresse) : 'Ici, votre adresse') + '</b><span>' + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) + '</span></p>' +
      (F.communes && F.communes.length ? '<p class="monte">On vient aussi de ' + F.communes.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.</p>' : '') +
      '<div class="vn-plan monte"><span>Ici, le plan d’accès, où se garer, l’arrêt de bus le plus proche.</span></div></div>' +
      '<div class="vn-c monte">' + (MOBILE ? '<p><span>Portable</span><a href="tel:' + intl(MOBILE) + '">' + e(MOBILE) + '</a></p>' : '') +
      (FIXE_T ? '<p><span>Boutique</span><a href="tel:' + intl(FIXE_T) + '">' + e(FIXE_T) + '</a></p>' : '') +
      (MAIL ? '<p><span>Mail</span><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></p>' : '') +
      (F.instagram ? '<p><span>Instagram</span><a href="https://www.instagram.com/' + e(F.instagram.replace(/^@/, '')) + '" target="_blank" rel="noopener">@' + e(F.instagram.replace(/^@/, '')) + '</a></p>' : '') +
      (F.facebook ? '<p><span>Facebook</span><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Notre page</a></p>' : '') +
      (!TEL && !MAIL ? '<p><span>Téléphone</span><b class="vide-l">Ici, votre numéro</b></p>' : '') + '</div></div></section>' +
      (gal ? '<section class="galerie s"><div class="enveloppe"><p class="kicker monte">' + (PRO.length ? 'En photos' : 'Une boutique comme la vôtre') + '</p><div class="ga-g">' + gal + '</div>' +
        (PRO.length ? '' : '<p class="ga-n">Photos d’illustration, à remplacer par celles de votre boutique.</p>') + '</div></section>' : '') +
      (F.description ? '<section class="mots s"><div class="enveloppe"><p class="mt-c monte">« ' + e(F.description) + ' »</p><p class="mt-a monte">' + e(PRENOM ? PRENOM + ', ' + NOM : NOM) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</p></div></section>' : '') +
      appel('Une envie pour demain matin ?');
  }

  /* ---------------- tête, menu, pied, volet, passage ---------------- */
  var nav = PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '" style="--rc:var(--r' + RAYONC[p[0]] + ')"><span>' + p[1] + '</span></a>'; }).join('');
  var tete = '<p class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<header class="tete" id="tete"><a class="marque" href="#vitrine" data-p="vitrine"><span class="mq-n">' + e(NOM) + '</span><span class="mq-m">' + e(COURT) + (VILLE ? ', ' + e(VILLE) : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="sac" href="#reserver" data-p="reserver" aria-label="Ma réservation"><span class="sac-m">Ma réservation</span><b class="sac-n" id="sac-n">0</b></a>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a>' +
    '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span></button></div></header>' +
    '<nav class="menu" id="menu" hidden aria-label="Menu"><div class="menu-l">' + nav + '</div>' +
    '<div class="menu-bas">' + (TEL ? '<a class="bt plein" href="tel:' + intl(TEL) + '">Appeler, ' + e(TEL) + '</a>' : '') +
    '<a class="kz kz-m" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></nav>';
  var pagesPlus = LEVAIN ? ['Nos farines et nos meuniers', 'Les marchés de la semaine', 'L’équipe', 'Recrutement'] :
    PATISSERIE ? ['Les commandes de fêtes', 'Le traiteur et les buffets', 'L’équipe', 'Recrutement : apprenti pâtissier'] : ['Les commandes de fêtes', 'Nos farines', 'L’équipe', 'Recrutement : apprenti boulanger'];
  var credits = (F.credits || []).join(', ');
  var pied = '<footer class="pied"><div class="pd-comptoir"><span class="marbre" aria-hidden="true"></span><p class="pd-nom">' + e(NOM) + '</p></div><div class="enveloppe">' +
    '<div class="pd-g"><div class="pd-n"><p>' + e(METIER_V) + '</p>' + (F.adresse ? '<p>' + e(F.adresse) + '</p>' : '') + (TEL ? '<p><a href="tel:' + intl(TEL) + '">' + e(TEL) + '</a></p>' : '') + '</div>' +
    '<nav class="pd-nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="pd-plus"><p><b>Ce site peut avoir autant de rayons que vous voulez.</b> Par exemple :</p><ul>' + pagesPlus.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
    '<p class="pd-cr">Photos d’illustration' + (credits ? ' : ' + e(credits) + ', sur Pexels' : '') + '. À remplacer par les vôtres.' + (PRO.length ? ' Les photos de la boutique sont celles de ' + e(NOM) + '.' : '') + '</p>' +
    '<div class="pd-bas"><p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<br><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a></div></div></footer>';
  var passage = '<div class="passage" id="passage" aria-hidden="true"><span class="ps-mur"></span><span class="ps-et" id="ps-t"></span></div>'; // 10/12 : plus d'étiquette qui répète l'onglet, trois produits de la page suivante sur l'étagère

  var CONSTR = { vitrine: pVitrine, pain: pPain, douceurs: pDouceurs, reserver: pReserver, boutique: pBoutique };
  function typo(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|€|parts|jours)\b/g, '$1 $2').replace(/(\d\d) (\d\d) (\d\d) (\d\d) (\d\d)/g, '$1 $2 $3 $4 $5'); }
  B.insertAdjacentHTML('afterbegin', typo(tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied + passage));
  /* 10/12 : espaces insécables avant ? ! : ; et après « (aucun signe orphelin en début de ligne), y compris dans les textes qui changent */
  (function () {
    function fx(n) {
      if (n.nodeType === 3) { var v = n.nodeValue, w = v.replace(/[ \u00a0]([?!;])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); if (w !== v) n.nodeValue = w; }
      else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) for (var c = n.firstChild; c; c = c.nextSibling) fx(c);
    }
    fx(document.body);
    if ('MutationObserver' in window) new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fx(m.target); else m.addedNodes.forEach(fx); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  })();

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.2 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function posY() { return lenis ? lenis.scroll : window.scrollY; }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- arrivées au défilement ---------------- */
  var vigie = new IntersectionObserver(function (es) {
    // 10/12 : ce qui arrive ensemble arrive l'un après l'autre (0,11 s d'écart, 0,55 s au plus)
    var k = 0;
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var t = x.target;
      if (/\b(monte|kicker|ph|rs-i)\b/.test(t.className) && !t.closest('.heros')) {
        t.style.transitionDelay = Math.min(k * 0.11, 0.55) + 's'; k++;
        setTimeout(function () { t.style.transitionDelay = ''; }, 2200);
      }
      t.classList.add('vu'); vigie.unobserve(t);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
  function observer(page) {
    $$('.tm, .kicker, .ph, .monte, .prod, .sm-l li, .pt-mots, .tb-pile, .pancarte, .sa-p, .pt-p, .rs-i', page).forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (FIXE || CALME) el.classList.add('vu'); else vigie.observe(el);
    });
  }

  /* ---------------- titres qui tiennent sur leur ligne ---------------- */
  function ajuster(racine) {
    $$('.ajuste', racine).forEach(function (h) {
      h.style.fontSize = '';
      var max = parseFloat(getComputedStyle(h).fontSize), w = h.clientWidth;
      if (!w) return;
      var plusL = 0;
      $$('.m', h).forEach(function (m) { plusL = Math.max(plusL, m.scrollWidth); });
      if (plusL > w) h.style.fontSize = Math.floor(max * w / plusL * .96) + 'px';
    });
  }

  /* ---------------- la longue vitrine qui défile de côté (mesures prises au redimensionnement) ---------------- */
  var M = { lv: null, dt: null, hc: null };
  var lv = null, piste = null, vitre = null, dtTour = null, hcProd = null;
  function mesurer() {
    var pg = $('.page:not([hidden])');
    lv = pg && $('#lv', pg); piste = lv && $('#lv-piste', lv); vitre = lv && $('#lv-vitre', lv);
    M.lv = null;
    if (piste && !CALME) {
      H.classList.add('lv-cote');
      lv.style.height = '';
      var course = Math.max(0, piste.scrollWidth - innerWidth);
      lv.style.height = (innerHeight + course) + 'px';
      M.lv = { top: lv.getBoundingClientRect().top + posY(), course: course };
    } else if (piste) { H.classList.remove('lv-cote'); lv.style.height = ''; piste.style.transform = ''; }
    dtTour = pg && $('#dt-tour', pg); M.dt = null;
    if (dtTour && !CALME) { var r = dtTour.getBoundingClientRect(); M.dt = { top: r.top + posY(), h: r.height }; }
    hcProd = pg && $('#hc-prod', pg); M.hc = null;
    if (hcProd && !CALME) M.hc = { h: innerHeight };
    defile(posY(), true);
  }
  var dernierT = -1, dernierD = -2, dernierH = -2;
  function defile(y, force) {
    if (M.lv) {
      var t = Math.min(1, Math.max(0, (y - M.lv.top) / (M.lv.course || 1)));
      if (force || Math.abs(t - dernierT) > .0003) {
        piste.style.transform = 'translate3d(' + (-t * M.lv.course).toFixed(1) + 'px,0,0)';
        if (vitre) vitre.style.transform = 'translate3d(' + (t * 30 - 15).toFixed(2) + '%,0,0)';
        dernierT = t;
      }
    }
    if (M.dt) {
      // le croissant tourne doucement pendant qu'on passe devant
      var c = Math.min(1, Math.max(0, (y + innerHeight - M.dt.top) / (innerHeight + M.dt.h)));
      if (force || Math.abs(c - dernierD) > .002) { dtTour.style.transform = 'rotate(' + (-18 + c * 30).toFixed(2) + 'deg) scale(' + (.92 + c * .12).toFixed(3) + ')'; dernierD = c; }
    }
    if (M.hc) {
      var k = Math.min(1, y / M.hc.h);
      if (force || Math.abs(k - dernierH) > .003) { hcProd.style.transform = 'translate3d(0,' + (-k * 40).toFixed(1) + 'px,0) rotate(' + (k * -8).toFixed(2) + 'deg)'; dernierH = k; }
    }
    var b = y > 30;
    if (b !== tetebas) { tetebas = b; teteEl.classList.toggle('bas', b); }
  }
  var tetebas = null, teteEl = $('#tete');
  if (lenis) lenis.on('scroll', function (l) { defile(l.scroll); }); else window.addEventListener('scroll', function () { defile(window.scrollY); }, { passive: true });
  var tR, largeur0 = innerWidth;
  window.addEventListener('resize', function () {
    clearTimeout(tR);
    tR = setTimeout(function () {
      // sur téléphone, la barre d'adresse qui se replie change la hauteur : on ne remesure que si la largeur change ou si l'écart est grand
      var pg = $('.page:not([hidden])'); ajuster(pg); mesurer(); if (lenis) lenis.resize(); largeur0 = innerWidth;
    }, 180);
  });

  /* ---------------- pages et passage d'un rayon à l'autre ---------------- */
  var courante = null, enCours = false;
  var passEl = $('#passage'), passT = $('#ps-t');
  function montrer(id, ancre) {
    $$('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    $$('[data-p]').forEach(function (l) { if (l.dataset.p === id && l.closest('.nav, .menu-l, .pd-nav')) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    courante = id; H.dataset.page = id;
    var pg = $('.page[data-page="' + id + '"]');
    enHaut(); ajuster(pg); observer(pg);
    if (lenis) lenis.resize();
    mesurer();
    if (ancre) { var cible = $('#' + ancre, pg); if (cible) { var y = cible.getBoundingClientRect().top + posY() - 60; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); } }
    D.title = NOM + (id === 'vitrine' ? ', ' + COURT.toLowerCase() + (VILLE ? ' à ' + VILLE : '') : ', ' + NOMS[id].toLowerCase());
  }
  function trioPassage(id) {
    var V = L_VIENN.concat(L_PATIS), l = id === 'pain' ? L_PAINS : id === 'douceurs' ? V : id === 'boutique' ? [L_PAINS[1], V[0], L_PATIS[1], L_PAINS[0]] : [V[0], L_PAINS[0], L_PATIS[0], L_PAINS[2]];
    return l.filter(function (x) { return x && x.img; }).slice(0, 3).map(function (x, i) {
      return '<img src="' + src(x.img, true) + '" alt="" decoding="async" style="--i:' + i + ';--t:' + x.t + '">';
    }).join('');
  }
  function aller(id, direct, ancre) {
    if (!NOMS[id]) id = 'vitrine';
    if (id === courante && !direct) {
      if (ancre) { var c = $('#' + ancre); if (c) { var y = c.getBoundingClientRect().top + posY() - 60; if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo(0, y); } return; }
      if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo(0, 0); return;
    }
    fermerMenu();
    if (direct || CALME) { montrer(id, ancre); return; }
    if (enCours) return;
    enCours = true;
    passT.innerHTML = trioPassage(id);
    passEl.style.setProperty('--rc', 'var(--r' + RAYONC[id] + ')');
    passEl.classList.remove('sort'); passEl.classList.remove('entre'); void passEl.offsetWidth; passEl.classList.add('entre');
    setTimeout(function () { montrer(id, ancre); passEl.classList.add('sort'); }, 620);
    setTimeout(function () { passEl.classList.remove('entre'); passEl.classList.remove('sort'); enCours = false; }, 1400);
  }
  function lireAncre() { var h = location.hash.replace('#', ''); return NOMS[h] ? h : null; }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[data-p]');
    if (!l) return;
    ev.preventDefault();
    var id = l.dataset.p;
    if (l.dataset.ajouteVa) ajouter(l.dataset.ajouteVa, 1, true);
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id, false, l.dataset.va);
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'vitrine'); });

  /* ---------------- menu du téléphone ---------------- */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.firstChild.textContent = 'Menu'; H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden; if (o) menu.style.top = Math.max(0, teteEl.getBoundingClientRect().bottom) + 'px';
    menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    burger.firstChild.textContent = o ? 'Fermer' : 'Menu';
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- ouvert ou fermé, à la minute ---------------- */
  var ST = statutTexte();
  function majStatut(force) {
    var s = statutTexte(); if (!force && s.court === ST.court && s.long === ST.long) return; ST = s;
    $$('[data-statut]').forEach(function (p) { p.className = p.className.replace(/\b(ouvert|ferme|bientot|inconnu)\b/, s.cls); $('.st-c', p).textContent = s.court; $('.st-l', p).textContent = s.long; });
    $$('[data-statut-p]').forEach(function (p) { p.className = p.className.replace(/\b(ouvert|ferme|bientot|inconnu)\b/, s.cls); });
    $$('[data-statut-c]').forEach(function (p) { p.textContent = s.court; });
    $$('[data-statut-long]').forEach(function (p) { p.textContent = s.long; });
  }
  setInterval(majStatut, 30000);

  /* ---------------- les produits : se soulever au doigt ---------------- */
  D.addEventListener('click', function (ev) {
    var o = ev.target.closest && ev.target.closest('.prod-o');
    if (!o) return;
    var p = o.parentNode, deja = p.classList.contains('leve');
    $$('.prod.leve').forEach(function (x) { x.classList.remove('leve'); });
    if (!deja) p.classList.add('leve');
  });

  /* ---------------- la réservation (partagée par toutes les pages) ---------------- */
  var QTE = {}, GATEAU = null;
  function total() { var n = 0; Object.keys(QTE).forEach(function (k) { n += QTE[k]; }); return n + (GATEAU ? 1 : 0); }
  function ajouter(id, n, silence) {
    if (!TOUS[id]) return;
    QTE[id] = Math.max(0, Math.min(99, (QTE[id] || 0) + n));
    if (!QTE[id]) delete QTE[id];
    majPanier(id, n > 0 && !silence);
  }
  var sacN = $('#sac-n'), sac = $('.sac');
  function majPanier(id, bond) {
    var t = total();
    sacN.textContent = t; sac.classList.toggle('plein', t > 0);
    if (bond && !CALME) { sac.classList.remove('bond'); void sac.offsetWidth; sac.classList.add('bond'); }
    $$('[data-q]').forEach(function (o) {
      var q = QTE[o.dataset.q] || 0;
      o.textContent = o.tagName === 'OUTPUT' ? q : '× ' + q;
      if (o.tagName !== 'OUTPUT') o.hidden = !q;
      var li = o.closest('.rs-i, .prod'); if (li) li.classList.toggle('pris', q > 0);
    });
    majBon(id, bond);
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-ajoute], [data-moins]');
    if (!b) return;
    ev.stopPropagation();
    if (b.dataset.ajoute) ajouter(b.dataset.ajoute, 1); else ajouter(b.dataset.moins, -1);
  });

  /* ----- le présentoir des pains ----- */
  (function () {
    var bts = $$('[data-tn]'); if (!bts.length) return;
    var prods = $$('.tn-prod'), cur = 0;
    function choisir(i) {
      if (i === cur) return;
      var sens = i > cur ? 1 : -1;
      prods.forEach(function (p, k) {
        p.classList.remove('on', 'part', 'gauche', 'droite');
        if (k === cur) p.classList.add('part', sens > 0 ? 'gauche' : 'droite');
        if (k === i) { p.classList.add(sens > 0 ? 'droite' : 'gauche'); void p.offsetWidth; p.classList.remove('gauche', 'droite'); p.classList.add('on'); }
      });
      bts.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      $('#tn-fn').textContent = L_PAINS[i].nom; $('#tn-ft').textContent = L_PAINS[i].txt;
      $('.tn-disque').classList.remove('tourne'); void $('.tn-disque').offsetWidth; $('.tn-disque').classList.add('tourne');
      cur = i;
    }
    bts.forEach(function (b, i) {
      b.addEventListener('click', function () { choisir(i); });
      b.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') choisir(i); });
      b.addEventListener('focus', function () { choisir(i); });
    });
    $('#tn-aj').addEventListener('click', function () { ajouter(L_PAINS[cur].id, 1); });
  })();

  /* ----- la tablée : les baguettes s'empilent ----- */
  (function () {
    var r = $('#tb-n'); if (!r) return;
    var trad = L_PAINS.filter(function (x) { return x.k === 'tradition'; })[0] || L_PAINS[0];
    var pile = $('#tb-pile'), n = 3;
    var pb = P.baguette || trad.img, img = pb ? src(pb, true) : '';
    function maj() {
      var c = +r.value; n = Math.max(1, Math.ceil(c / 3.5));
      $('#tb-o').textContent = c; $('#tb-b').textContent = n;
      $('#tb-m').textContent = (n > 1 ? trad.nom.replace(/^Baguette/, 'baguettes').replace(/^Pain/, 'pains') : trad.nom.toLowerCase());
      var deja = pile.children.length, voulu = Math.min(n, 9);
      while (deja < voulu) {
        var s = D.createElement('span'); s.className = 'tb-b'; s.style.setProperty('--k', deja);
        s.style.setProperty('--x', ((deja % 2 ? 1 : -1) * (8 + (deja * 37) % 22)) + 'px'); s.style.setProperty('--a', ((deja % 2 ? 1 : -1) * (1 + (deja * 53) % 4)) + 'deg');
        s.innerHTML = img ? '<img src="' + img + '" alt="" loading="lazy" decoding="async">' : '<i></i>';
        pile.appendChild(s); deja++;
      }
      while (pile.children.length > voulu) pile.removeChild(pile.lastChild);
      pile.dataset.plus = n > 9 ? '+ ' + (n - 9) : '';
    }
    r.addEventListener('input', maj); maj();
    $('#tb-aj').addEventListener('click', function () { ajouter(trad.id, n); });
  })();

  /* ----- le gâteau sur commande ----- */
  (function () {
    var ch = $('#gt-ch'); if (!ch) return;
    var g = 0, parts = 8, mot = '';
    function maj() {
      $('#gc-n').textContent = L_GAT[g].nom; $('#gc-p').textContent = parts + ' parts';
      $('#gc-m').textContent = mot ? '« ' + mot + ' »' : 'Sans inscription';
      $$('.gt-prod').forEach(function (p, i) { p.classList.toggle('on', i === g); });
      $$('button', ch).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === g)); });
    }
    ch.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) { g = +b.dataset.g; maj(); } });
    $('#gt-parts').addEventListener('input', function () { parts = +this.value; $('#gt-po').textContent = parts; maj(); });
    $('#gt-mot').addEventListener('input', function () { mot = this.value.trim(); maj(); });
    $('#gt-aj').addEventListener('click', function () {
      GATEAU = { nom: L_GAT[g].nom, parts: parts, mot: mot, img: L_GAT[g].img };
      majPanier(null, true);
      this.textContent = 'Ajouté à ma réservation';
    });
  })();

  /* ----- le bon de réservation : jour, heure, plateau, message ----- */
  var majBon;
  (function () {
    var puces = $('#rs-j'), hr = $('#rs-hr');
    function ouvertLe(d) { return !HOR || HOR[d.getDay()].length; }
    var base = auj(), choix = [];
    for (var k = 1; k <= 8 && choix.length < 3; k++) { var d = plus(base, k); if (ouvertLe(d)) choix.push(d); }
    var jour = choix[0];
    puces.innerHTML = choix.map(function (d, i) {
      var j = jours(base, d), mot = j === 1 ? 'Demain' : j === 2 ? 'Après-demain' : JOURS[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); });
      return '<button type="button" aria-pressed="' + (i === 0) + '" data-i="' + i + '"><b>' + mot + '</b><span>' + joliJour(d) + '</span></button>';
    }).join('');
    var creneaux = [];
    function bornes() {
      creneaux = [];
      var r = HOR ? HOR[jour.getDay()] : [[7 * 60, 19 * 60]];
      r.forEach(function (p) { for (var m = p[0]; m <= p[1] - 15; m += 15) creneaux.push(m); });
      if (!creneaux.length) creneaux = [8 * 60];
      hr.max = creneaux.length - 1;
      var v = Math.min(+hr.value, creneaux.length - 1);
      var huit = creneaux.indexOf(8 * 60 + 30); if (!bornes.fait && huit >= 0) v = huit;
      bornes.fait = true;
      hr.value = v;
      $('#rs-hl').textContent = HOR ? 'Ouvert ' + plages(jour.getDay()) : 'Selon vos horaires';
    }
    bornes();
    puces.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      $$('button', puces).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      jour = choix[+b.dataset.i]; bornes(); majBon();
    });
    hr.addEventListener('input', function () { majBon(); });
    ['#rs-nom', '#rs-mot'].forEach(function (s) { $(s).addEventListener('input', function () { majBon(); }); });
    var plat = $('#rs-pp'), vide = $('#rs-pv'), txt = $('#rs-mt');
    function pl(n, s, p) { return n > 1 ? p : s; }
    function nomQ(x, q) {
      var n = x.nom;
      if (q > 1) n = n.replace(/^(Baguette|Pain|Croissant|Éclair|Brioche|Tartelette|Tarte|Sandwich|Salade|Bûche|Galette|Lapin|Pyramide|Grande tarte)(?=\s|$)/, function (m) { return m.replace(/(\S+)$/, '$1s').replace(/^Grande /, 'Grandes '); })
        .replace(/^Gâteau(?=\s|$)/, 'Gâteaux').replace(/ (tressée|garni)$/, ' $1s');
      n = q + ' ' + (/^[A-ZÉ][a-zé]/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n);
      return n.replace(/^1 macarons$/, '1 macaron');
    }
    majBon = function (id, bond) {
      var heure = creneaux[+hr.value] || 480;
      $('#rs-ho').textContent = hm(heure);
      var lignes = [];
      Object.keys(TOUS).forEach(function (k) { if (QTE[k]) lignes.push(nomQ(TOUS[k], QTE[k])); });
      if (GATEAU) lignes.push((/^(grande|tarte|pyramide|b[ûu]che|galette|brioche|charlotte|couronne)/i.test(GATEAU.nom) ? 'une ' : 'un ') + GATEAU.nom.charAt(0).toLowerCase() + GATEAU.nom.slice(1) + ' pour ' + GATEAU.parts + ' parts' + (GATEAU.mot ? ', avec écrit dessus « ' + GATEAU.mot + ' »' : ''));
      var j = jours(auj(), jour), quand = (j === 1 ? 'demain, ' : '') + joliJour(jour);
      var nom = $('#rs-nom').value.trim(), mot = $('#rs-mot').value.trim();
      var t = 'Bonjour ' + NOM + ', je voudrais réserver pour ' + quand + ', vers ' + hm(heure) + (lignes.length ? ' : ' + lignes.join(', ') : '') + '.' +
        (mot ? ' ' + mot.replace(/\s+/g, ' ') + (/[.!?]$/.test(mot) ? '' : '.') : '') + (nom ? ' Au nom de ' + nom + '.' : '') + ' Merci !';
      txt.textContent = t;
      // le plateau : une petite photo par produit (trois au plus par produit)
      var deja = {};
      $$('.rs-pi', plat).forEach(function (el) { deja[el.dataset.c] = el; });
      var garde = {};
      Object.keys(QTE).forEach(function (k) {
        var x = TOUS[k];
        for (var i = 0; i < Math.min(QTE[k], 3); i++) {
          var c = k + '-' + i; garde[c] = 1;
          if (!deja[c]) {
            var s = D.createElement('span'); s.className = 'rs-pi' + (bond && k === id ? ' tombe' : ''); s.dataset.c = c;
            s.style.setProperty('--t', x.t);
            s.innerHTML = x.img ? '<img src="' + src(x.img, true) + '" alt="' + e(x.nom) + '">' : '<i>' + e(x.nom) + '</i>';
            plat.appendChild(s);
          }
        }
      });
      if (GATEAU) { garde.gateau = 1; if (!deja.gateau) { var g = D.createElement('span'); g.className = 'rs-pi gros' + (bond ? ' tombe' : ''); g.dataset.c = 'gateau'; g.innerHTML = GATEAU.img ? '<img src="' + src(GATEAU.img, true) + '" alt="' + e(GATEAU.nom) + '">' : ''; plat.appendChild(g); } }
      Object.keys(deja).forEach(function (c) { if (!garde[c]) plat.removeChild(deja[c]); });
      var rien = !lignes.length;
      vide.hidden = !rien;
      var sms = $('#rs-sms'), ml = $('#rs-mail');
      if (sms) { sms.href = rien ? '#' : 'sms:' + intl(MOBILE) + '?&body=' + encodeURIComponent(t); sms.classList.toggle('eteint', rien); sms.setAttribute('aria-disabled', String(rien)); }
      if (ml) { ml.href = rien ? '#' : 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Réservation pour ' + joliJour(jour)) + '&body=' + encodeURIComponent(t); ml.classList.toggle('eteint', rien); }
    };
    majBon();
    D.addEventListener('click', function (ev) { var a1 = ev.target.closest && ev.target.closest('a.eteint'); if (a1) ev.preventDefault(); });
  })();

  /* ---------------- départ ---------------- */
  montrer(lireAncre() || 'vitrine');
  /* ---------------- Ouverture : la vitrine s'allume, les produits tombent sur l'étagère, puis le mur de faïence devient l'accueil ----------------
     html.ouverture (posée par la page) : tout l'écran est le mur de faïence de l'accueil, la boutique encore éteinte ; la
     réglette clignote et s'allume, puis les produits de l'accueil tombent un à un sur une étagère de verre (vraies photos
     détourées). Ensuite le mur se resserre jusqu'à sa place dans l'accueil (le mur du comptoir, la vitrine ou l'arche selon
     la disposition) et chaque produit glisse jusqu'à la sienne ; l'en-tête et les textes arrivent autour. Il attend les
     polices et les photos des produits (0,8 s au moins, 2,5 s au plus).
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms).
     Au téléphone, la vitrine est sous le texte : si la place des produits est sous l'écran, ils se rangent en bas de
     l'écran, dans la partie visible de la vitrine, et n'y descendent qu'au défilement (épingle). Rien ne part vers le bas. */
  // Épingle (ouverture au téléphone) : si la place d'un élément de l'accueil est sous l'écran, il se pose en bas de l'écran,
  // dans son cadre (un peu réduit s'il n'y tient pas entier), et ne rejoint sa place, à sa taille, qu'au fil du défilement
  // (animation liée au défilement, sans saccade ; à défaut, au fil des évènements de défilement). Rendu si la largeur change.
  function epingle(el, cadre) {
    var dy = 0, k = 1, D = 1, lache = false, larg = innerWidth;
    var defil = window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()');
    function poser(y, s) {
      el.style.translate = y ? '0 ' + y.toFixed(1) + 'px' : '';
      el.style.scale = s < 1 ? s.toFixed(4) : '';
      el.style.transformOrigin = s < 1 ? '50% 0' : '';
    }
    function suivre() { var f = Math.min(1, (window.scrollY || 0) / D); poser(dy * (1 - f), k + (1 - k) * f); }
    function taille() {
      if (Math.abs(innerWidth - larg) < 3) return;
      dy = 0; k = 1; el.classList.remove('epingle'); poser(0, 1);
      removeEventListener('scroll', suivre); removeEventListener('resize', taille);
    }
    return {
      caler: function () {
        if (!el || lache) return;
        var vh = innerHeight, m = Math.max(14, vh * .025), r = el.getBoundingClientRect(), h = r.height / k, nat = r.top - dy;
        var haut = cadre ? cadre.getBoundingClientRect().top + 10 : 0, y = 0, s = 1;
        if (nat + h > vh - m) {
          s = Math.max(.5, Math.min(1, (vh - m - haut) / h));
          y = Math.min(0, Math.max(haut, vh - m - h * s) - nat);
          if (!y) s = 1;
        }
        // la distance de défilement sur laquelle il rejoint sa place : jusqu'à ce que sa place soit entière à l'écran
        D = Math.max(1, -y, nat + h - (vh - m));
        if (Math.abs(y - dy) < .5 && Math.abs(s - k) < .002) return;
        dy = y; k = s; poser(dy, k);
      },
      lacher: function () {
        if (!el || lache) return; lache = true;
        if (!dy) return;
        if (defil) {
          el.style.setProperty('--epi-dy', dy.toFixed(1) + 'px'); el.style.setProperty('--epi-s', k.toFixed(4));
          el.style.setProperty('--epi-d', D.toFixed(1) + 'px'); el.classList.add('epingle');
        } else addEventListener('scroll', suivre, { passive: true });
        addEventListener('resize', taille);
      }
    };
  }
  window.OUVERTURE = (function () {
    if (!H.classList.contains('ouverture')) return null;
    var hero = $('.page:not([hidden]) .heros');
    if (!hero) { H.classList.remove('ouverture'); return null; }
    var disp = hero.classList.contains('hb') ? 'b' : hero.classList.contains('hc') ? 'c' : 'a';
    H.classList.add('ouv-' + disp);
    var mur = disp === 'b' ? $('.hb-vit', hero) : disp === 'c' ? $('.hc-arche', hero) : $('.ha-mur', hero);
    var vrais = $$(disp === 'c' ? '.hc-i' : '.prod-i', hero).filter(function (i) { return i.tagName === 'IMG'; });
    // sur l'étagère du chargement : les trois premiers (la rangée du haut de la vitrine) ; les autres tombent ensuite à leur place
    var lot = disp === 'b' ? vrais.filter(function (i) { return !i.closest('.bas'); }) : vrais.slice(0, 3);
    // ce qui est épinglé au téléphone : la rangée du haut de la vitrine, le produit de l'arche, les produits du comptoir
    var epi = disp === 'b' ? epingle($('.hb-et:not(.bas)', hero), mur) : disp === 'c' ? epingle($('.hc-prod', hero), mur) : epingle($('.ha-prods', hero), $('.h-photo', hero) || mur);
    var TL = 1300, TT = 1000, MAX = 2500;
    var ov = D.createElement('div'); ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true');
    var fond = D.createElement('div'); fond.className = 'ouv-mur';
    var nuit = D.createElement('div'); nuit.className = 'ouv-nuit';
    var reg = D.createElement('span'); reg.className = 'reglette ouv-reg';
    var et = D.createElement('span'); et.className = 'ouv-et';
    fond.style.setProperty('--rc', getComputedStyle(mur).backgroundColor);
    ov.appendChild(fond); ov.appendChild(nuit); ov.appendChild(et);
    var P = vrais.map(function (v) {
      var im = D.createElement('img'); im.className = 'ouv-p'; im.alt = ''; im.draggable = false; im.src = v.currentSrc || v.src;
      var om = D.createElement('i'); om.className = 'ouv-om';
      ov.appendChild(om); ov.appendChild(im);
      return { v: v, im: im, om: om, lot: lot.indexOf(v), r: parseFloat(v.style.getPropertyValue('--r')) || 1 };
    });
    ov.appendChild(reg); B.appendChild(ov);
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now(), G = null;
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var lerp = function (a, b, x) { return a + (b - a) * x; };
    // la boîte réelle d'une photo détourée posée en « contain », calée en bas
    function boite(v, r) {
      var R = v.getBoundingClientRect(), w = R.width, h = R.height;
      if (w / h > r) w = h * r; else h = w / r;
      return { l: R.left + (R.width - w) / 2, t: R.bottom - h, w: w, h: h };
    }
    // l'étagère du chargement : les produits du lot côte à côte, à la même échelle que dans l'accueil
    function poser() {
      var vw = innerWidth, vh = innerHeight, tel = vw < 700;
      var lp = P.filter(function (p) { return p.lot >= 0; }).sort(function (a, b) { return a.lot - b.lot; });
      var hs = lp.map(function (p) { return boite(p.v, p.r).h; }), hmax = Math.max.apply(null, hs.concat([1]));
      var base = lp.length === 1 ? Math.min(vh * .4, tel ? 300 : 380) : Math.min(vh * (tel ? .24 : .34), 300), gap = Math.max(18, vw * .035);
      var ws = lp.map(function (p, i) { return hs[i] / hmax * base * p.r; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + gap * (lp.length - 1);
      var k = Math.min(1, vw * .84 / tot), y = vh * (tel ? .6 : .64), x = (vw - tot * k) / 2;
      lp.forEach(function (p, i) { var w = ws[i] * k; p.a = { l: x, t: y - w / p.r, w: w, h: w / p.r }; x += w + gap * k; });
      G = { y: y, l: (vw - tot * k) / 2 - vw * .05, w: tot * k + vw * .1 };
      et.style.cssText = 'left:' + G.l.toFixed(1) + 'px;top:' + (y - 3).toFixed(1) + 'px;width:' + G.w.toFixed(1) + 'px';
    }
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null].concat(P.map(function (p) { return p.im.decode ? p.im.decode().catch(function () {}) : null; }));
    Promise.all(attentes).then(function () { pret = true; poser(); });
    var n = Math.max(1, lot.length);
    function dessine(t) {
      epi.caler();
      if (!G) poser();
      var vw = innerWidth, vh = innerHeight;
      // la réglette clignote puis s'allume, la boutique sort du noir
      var cl = t < 50 ? .15 : t < 120 ? 1 : t < 170 ? .25 : t < 230 ? 1 : t < 260 ? .5 : 1;
      var o = ease(dans(TL, TL + TT * .8, t)), R = mur.getBoundingClientRect();
      nuit.style.opacity = (.5 * (1 - dans(90, 360, t)) * (t < 120 ? 1 : t < 170 ? .92 : 1)).toFixed(3);
      // le mur se resserre jusqu'à sa place (le motif reste calé sur celui de l'accueil)
      var cT = lerp(0, R.top, o), cL = lerp(0, R.left, o), cR = lerp(0, vw - R.right, o), cB = lerp(0, vh - R.bottom, o);
      var rh = disp === 'c' ? R.width / 2 : disp === 'b' ? 40 : 0, rb = disp === 'b' ? 18 : 0;
      fond.style.backgroundPosition = R.left.toFixed(1) + 'px ' + R.top.toFixed(1) + 'px';
      fond.style.clipPath = 'inset(' + [cT, cR, cB, cL].map(function (x) { return x.toFixed(1) + 'px'; }).join(' ') + ' round ' + (rh * o).toFixed(1) + 'px ' + (rh * o).toFixed(1) + 'px ' + (rb * o).toFixed(1) + 'px ' + (rb * o).toFixed(1) + 'px)';
      nuit.style.clipPath = fond.style.clipPath;
      var fa = disp === 'a' ? dans(TL + TT * .3, TL + TT * .7, t) : dans(TL + TT * .78, TL + TT, t);
      fond.style.opacity = (1 - fa).toFixed(3);
      reg.style.left = cL.toFixed(1) + 'px'; reg.style.width = (vw - cL - cR).toFixed(1) + 'px'; reg.style.top = cT.toFixed(1) + 'px';
      reg.style.opacity = (cl * (disp === 'b' ? 1 - fa : 1 - dans(TL + TT * .2, TL + TT * .6, t))).toFixed(3);
      et.style.opacity = (1 - dans(TL, TL + TT * .3, t)).toFixed(3);
      // les produits : ils tombent sur l'étagère, rebondissent, puis glissent chacun à sa place
      P.forEach(function (p, i) {
        var b = boite(p.v, p.r), x, y, w, h, rot = 0, sy = 1, ombre = 0, op = 1;
        if (p.lot >= 0) {
          var a = p.a, L = n === 1 ? TL * .5 : TL * (.3 + p.lot * .19), F = 320;
          var u = dans(L - F, L, t), v = dans(L, L + 320, t);
          var chute = (1 - u * u) * (a.t + a.h + 60), rebond = Math.sin(v * Math.PI) * a.h * .07 * (1 - v);
          rot = u < 1 ? -11 * (1 - u) : 3.5 * Math.sin(v * Math.PI * 2) * (1 - v);
          sy = v > 0 && v < .18 ? 1 - .07 * Math.sin(v / .18 * Math.PI) : 1;
          ombre = u * (1 - dans(TL, TL + TT * .25, t));
          var f = ease(dans(TL + TT * (.04 + p.lot * .05), TL + TT * (.74 + p.lot * .05), t));
          x = lerp(a.l, b.l, f); w = lerp(a.w, b.w, f); h = lerp(a.h, b.h, f);
          y = lerp(a.t - chute - rebond, b.t, f) - Math.sin(f * Math.PI) * Math.min(60, vh * .06);
          rot *= 1 - f; op = t < L - F ? 0 : 1;
          p.om.style.cssText = 'left:' + (a.l + a.w * .08).toFixed(1) + 'px;top:' + (G.y - 9).toFixed(1) + 'px;width:' + (a.w * .84).toFixed(1) + 'px;opacity:' + ombre.toFixed(3) +
            ';transform:scale(' + (.5 + .5 * u).toFixed(3) + ')';
        } else {
          // les autres (la rangée du bas de la vitrine) tombent directement à leur place pendant l'ouverture
          var q = dans(TL + TT * (.5 + (i % 3) * .08), TL + TT * (.5 + (i % 3) * .08) + 380, t), g = 1 - Math.pow(1 - q, 3);
          x = b.l; w = b.w; h = b.h; y = b.t - (1 - g) * 90 + Math.sin(q * Math.PI) * -6; rot = -8 * (1 - g); op = Math.min(1, q * 3);
          p.om.style.opacity = 0;
        }
        p.im.style.width = w.toFixed(1) + 'px'; p.im.style.height = h.toFixed(1) + 'px';
        p.im.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scaleY(' + sy.toFixed(3) + ')';
        p.im.style.opacity = op;
      });
    }
    function ouvrir() { if (ouvert) return; ouvert = true; H.classList.remove('ouverture'); H.classList.add('ouvre'); }
    function finir() {
      if (fin) return; fin = true;
      $$('.prod, .monte', hero).forEach(function (x) { x.classList.add('vu'); });
      H.classList.remove('ouverture', 'ouvre', 'ouv-' + disp);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      epi.lacher();
      mesurer(); if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // l'horloge part quand les photos sont prêtes ; le chargement tient sur l'étagère pleine tant que tout n'est pas prêt (2,5 s au plus)
      if (!pret && now - debut < 700) dt = 0;
      else if (!pret && now - debut < MAX - TT && t + dt > TL * .95) t = TL * .95; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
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
    P.forEach(function (p) { p.im.style.opacity = 0; });
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { var pg = $('.page:not([hidden])'); ajuster(pg); mesurer(); if (lenis) lenis.resize(); });
  window.addEventListener('load', function () { mesurer(); if (lenis) lenis.resize(); });
})();
