/* Restaurants et bistrots, DA « L'ardoise » (restaurants--ardoise, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'ardoise du jour est le fil du site : la craie écrit le nom à l'ouverture, le plat du jour, la carte, les horaires.
   Un rideau de bistrot passe entre deux pages. Deux moments à toucher : l'ardoise de la semaine (jour par jour)
   et la réservation d'une table (qui part par SMS ou par appel, depuis le téléphone du visiteur).
   Script classique, sans module : la page s'ouvre aussi depuis le disque. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q);
  var PH = F.ph || {};
  var PRO = F.photos || [];
  var TYPE = F.type || 'bistrot';
  var SEMENCE = F.h || 7;

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nbsp(s) { return e(s).replace(/(\d) (h|€)/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

  /* une photo : clé de la banque (_commun/photos) ou photo du restaurant ({f, l, h}) */
  function src(k) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k + '.webp'; }
  function img(k, alt, tailles, cls) {
    if (!k) return '';
    var pro = typeof k === 'object';
    var s = pro ? ' src="' + e(k.f) + '"' : ' src="../_commun/photos/' + k + '-800.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '"';
    var cad = (!pro && F.cad && F.cad[k]) ? ' style="object-position:' + F.cad[k] + '"' : '';
    return '<img' + s + cad + ' alt="' + e(alt || '') + '" loading="lazy" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + '>';
  }
  /* les photos du restaurant passent avant les photos d'illustration, dans cet ordre d'emplacements */
  /* emplacements neutres seulement : on ne sait pas ce que montre chaque photo */
  var ORDRE_PRO = ['heros', 'heros2', 'resa', 'venir'];
  ORDRE_PRO.forEach(function (k, i) { if (PRO[i]) PH[k] = PRO[i]; });
  function ph(k) { return PH[k]; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- le type de maison ---------------- */
  var CUISINES = {
    indienne: { adj: 'indien', cuisine: 'indienne' }, marocaine: { adj: 'marocain', cuisine: 'marocaine' },
    libanaise: { adj: 'libanais', cuisine: 'libanaise' }, vietnamienne: { adj: 'vietnamien', cuisine: 'vietnamienne' }
  };
  var CUI = CUISINES[F.cuisine] || null;
  var T = {
    bistrot: {
      mot: 'Bistrot', ligne: 'Bistrot', maison: 'le bistrot',
      accroche: 'Une ardoise qui suit le marché, des assiettes qui tiennent au corps, un verre de vin au comptoir.',
      midi: 'On vient pour l’ardoise : entrée, plat, dessert, un café serré, et on repart à l’heure.',
      soir: 'La lumière baisse, on ouvre une bouteille, on reprend du pain pour la sauce.',
      salle: 'Des tables serrées, une banquette, le comptoir, et du bruit de couverts : un bistrot, quoi.',
      pages: ['La carte des vins', 'Les soirées', 'Le marché du samedi', 'Privatiser la salle', 'Bons cadeaux']
    },
    brasserie: {
      mot: 'Brasserie', ligne: 'Brasserie', maison: 'la brasserie',
      accroche: 'Les grands classiques, servis comme il faut : la sauce, les frites, les huîtres en saison et le café serré.',
      midi: 'Le service file, l’assiette est généreuse, et l’on a quand même le temps d’un dessert.',
      soir: 'Les miroirs, les banquettes, un plateau qui arrive : la brasserie prend ses lumières du soir.',
      salle: 'Une grande salle, des banquettes, des miroirs et le ballet des plateaux.',
      pages: ['Fruits de mer', 'La carte des vins', 'Les groupes', 'Le petit-déjeuner', 'Bons cadeaux']
    },
    traditionnel: {
      mot: 'Restaurant', ligne: 'Restaurant traditionnel', maison: 'le restaurant',
      accroche: 'La cuisine qu’on aime retrouver : des recettes de toujours, des produits de saison, et l’on prend le temps.',
      midi: 'Le menu du jour, une nappe, un service attentionné : la pause qui fait du bien.',
      soir: 'La carte, un bon vin, des plats mijotés : le soir, on reste à table.',
      salle: 'Des nappes, de la place entre les tables, et une salle où l’on s’entend parler.',
      pages: ['Le menu du dimanche', 'Les menus de groupe', 'Les fêtes de fin d’année', 'La carte des vins', 'Bons cadeaux']
    },
    monde: {
      mot: 'Restaurant', ligne: CUI ? 'Restaurant ' + CUI.adj : 'Cuisine du monde', maison: 'le restaurant',
      accroche: 'Les recettes de là-bas, cuisinées ici : des épices, du partage, des plats qu’on pose au milieu de la table.',
      midi: 'Un plat du jour parfumé, servi vite et bien, pour voyager pendant la pause.',
      soir: 'On commande pour toute la table, on goûte à tout, on se ressert.',
      salle: 'Des tables pour deux ou pour dix, et l’odeur des épices dès la porte.',
      pages: ['Nos spécialités', 'À emporter', 'Les soirées', 'Les groupes', 'Bons cadeaux']
    }
  }[TYPE] || null;
  if (!T) { TYPE = 'bistrot'; }
  T = T || {};

  var NOM = F.nom || 'Votre restaurant';
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var PREST = F.prestations || [];
  var MOBILE = F.mobile || '', FIXE = F.fixe || '';
  var TEL = MOBILE || FIXE;
  function a(p) { return PREST.indexOf(p) >= 0; }

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var JOURS_C = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function maintenant() {
    var m = Q.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/);
    var an, mo, jo, hh, mi;
    if (m) { an = +m[1]; mo = +m[2]; jo = +m[3]; hh = +(m[4] || 12); mi = +(m[5] || 0); }
    else {
      try {
        var p = {}; new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        an = +p.year; mo = +p.month; jo = +p.day; hh = +p.hour; mi = +p.minute;
      } catch (x) { var d0 = new Date(); an = d0.getFullYear(); mo = d0.getMonth() + 1; jo = d0.getDate(); hh = d0.getHours(); mi = d0.getMinutes(); }
    }
    var d = new Date(Date.UTC(an, mo - 1, jo));
    return { date: d, j: (d.getUTCDay() + 6) % 7, min: hh * 60 + mi, mois: mo - 1, jour: jo, an: an };
  }
  var NOW = maintenant();
  function jourPlus(n) { var d = new Date(NOW.date.getTime() + n * 864e5); return { date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth() }; }
  function semaine(d) { var t = new Date(d.getTime()); t.setUTCDate(t.getUTCDate() + 3 - ((t.getUTCDay() + 6) % 7)); var y = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - y) / 864e5 - 3 + ((y.getUTCDay() + 6) % 7)) / 7); }
  var SAISON = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][NOW.mois]; /* 0 hiver, 1 printemps, 2 été, 3 automne */

  /* les horaires : « 12 h à 14 h 30, 19 h à 22 h 30 » ; vide = fermé */
  function lireHeure(h, m) { return (+h) * 60 + (+(m || 0)); }
  var HOR = null;
  if (F.horaires) {
    HOR = JOURS.map(function (j) {
      var s = String(F.horaires[j] || '').toLowerCase().replace(/minuit/g, '24 h'), r = [], re = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/g, m;
      while ((m = re.exec(s))) { var d0 = lireHeure(m[1], m[2]), f0 = lireHeure(m[3], m[4]); if (f0 <= d0) f0 += 1440; r.push([d0, f0]); }
      return r;
    });
  }
  function hTxt(m) { m = m % 1440; var h = Math.floor(m / 60), mi = m % 60; return h + ' h' + (mi ? ' ' + (mi < 10 ? '0' : '') + mi : ''); }
  function service(r) { return r[0] < 16 * 60 ? 'midi' : 'soir'; }
  function plage(r) { return hTxt(r[0]) + ' à ' + hTxt(r[1]); }
  function statut() {
    if (!HOR) return null;
    var j = NOW.j, m = NOW.min, k, r;
    /* une plage de la veille qui dépasse minuit */
    var veille = HOR[(j + 6) % 7];
    for (k = 0; k < veille.length; k++) if (veille[k][1] > 1440 && m < veille[k][1] - 1440) return { ouvert: true, txt: 'Ouvert, jusqu’à ' + hTxt(veille[k][1]) };
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (m >= r[0] && m < r[1]) return { ouvert: true, txt: 'Ouvert ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ', jusqu’à ' + hTxt(r[1]) }; }
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (r[0] > m) return { ouvert: false, txt: 'Fermé pour l’instant, on ouvre ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' à ' + hTxt(r[0]) }; }
    for (var n = 1; n <= 7; n++) {
      var jj = (j + n) % 7;
      if (HOR[jj].length) { r = HOR[jj][0]; return { ouvert: false, txt: 'Fermé pour l’instant, on rouvre ' + (n === 1 ? 'demain' : JOURS[jj]) + ' ' + (service(r) === 'midi' ? 'midi' : 'soir') + ', à ' + hTxt(r[0]) }; }
    }
    return null;
  }
  var ST = statut();
  function etatHtml(cls) {
    if (ST) return '<p class="etat ' + (ST.ouvert ? 'ouvert' : 'ferme') + (cls ? ' ' + cls : '') + '"><span class="lampe" aria-hidden="true"></span>' + nbsp(ST.txt) + '</p>';
    return '<p class="etat attente' + (cls ? ' ' + cls : '') + '"><span class="lampe" aria-hidden="true"></span>Ici : « ouvert » ou « fermé », calculé d’après vos horaires</p>';
  }
  function horairesDuJour(j) {
    if (!HOR) return '';
    return HOR[j].length ? HOR[j].map(plage).join(' et ') : 'fermé';
  }

  /* ---------------- l'ardoise : les plats (exemples, avec leur photo quand on l'a) ---------------- */
  /* s : saisons (0 hiver, 1 printemps, 2 été, 3 automne) ; t : types (b bistrot, r brasserie, t traditionnel) */
  var TOUS = [0, 1, 2, 3];
  var ENTREES = [
    { n: 'Soupe à l’oignon sous sa croûte', p: 'entree-01', s: [0, 3], t: 'brt' },
    { n: 'Terrine de campagne, cornichons', p: 'entree-02', s: TOUS, t: 'brt' },
    { n: 'Rillettes, pain grillé', p: 'entree-03', s: TOUS, t: 'bt' },
    { n: 'Six escargots au beurre persillé', p: 'entree-04', s: [0, 1, 3], t: 'rt' },
    { n: 'Salade de chèvre chaud au miel', p: 'entree-05', s: TOUS, t: 'brt' },
    { n: 'Poireaux vinaigrette, pain grillé', p: 'entree-06', s: [0, 1, 3], t: 'bt' },
    { n: 'Œuf mayonnaise', s: TOUS, t: 'br' },
    { n: 'Velouté de potimarron, croûtons', s: [0, 3], t: 'bt' },
    { n: 'Asperges, sauce mousseline', s: [1], t: 'brt' },
    { n: 'Tomates anciennes, burrata', s: [2], t: 'brt' },
    { n: 'Gaspacho, croûtons à l’ail', s: [2], t: 'bt' },
    { n: 'Six huîtres, citron et pain de seigle', p: 'brasserie-01', s: [0, 1, 3], t: 'r' }
  ];
  var PLATS = [
    { n: 'Paleron de bœuf, jus au vin rouge', p: 'plat-01', s: [0, 1, 3], t: 'bt' },
    { n: 'Bavette à l’échalote, frites', p: 'plat-02', s: TOUS, t: 'br' },
    { n: 'Joue de bœuf confite, purée au beurre', p: 'plat-03', s: [0, 3], t: 'bt' },
    { n: 'Bœuf bourguignon, carottes fondantes', p: 'plat-04', s: [0, 1, 3], t: 'brt' },
    { n: 'Daube de bœuf, purée à l’ancienne', p: 'plat-05', s: [0, 3], t: 'bt' },
    { n: 'Volaille rôtie, sauce aux champignons', p: 'plat-06', s: TOUS, t: 'brt' },
    { n: 'Magret de canard, sauce au miel', p: 'plat-07', s: TOUS, t: 'bt' },
    { n: 'Pièce du boucher, légumes rôtis', p: 'plat-08', s: TOUS, t: 'brt' },
    { n: 'Dos de cabillaud, beurre blanc', p: 'poisson-01', s: TOUS, t: 'brt' },
    { n: 'Poisson du marché, citron et herbes', p: 'poisson-02', s: [1, 2], t: 'bt' },
    { n: 'Moules marinières, frites', p: 'poisson-03', s: [2, 3], t: 'br' },
    { n: 'Noix de Saint-Jacques, beurre noisette', p: 'poisson-04', s: [0, 3], t: 'rt' },
    { n: 'Steak tartare préparé, frites', p: 'brasserie-03', s: TOUS, t: 'br' },
    { n: 'Tartare de bœuf, jaune d’œuf, toasts', p: 'brasserie-04', s: [1, 2], t: 'r' },
    { n: 'Choucroute garnie', p: 'brasserie-05', s: [0, 3], t: 'r' }
  ];
  var DESSERTS = [
    { n: 'Crème brûlée à la vanille', p: 'dessert-01', s: TOUS, t: 'brt' },
    { n: 'Tarte Tatin, crème fraîche', p: 'dessert-02', s: [0, 3], t: 'brt' },
    { n: 'Mousse au chocolat', p: 'dessert-03', s: TOUS, t: 'brt' },
    { n: 'Profiteroles, chocolat chaud', p: 'dessert-04', s: TOUS, t: 'rt' },
    { n: 'Tarte au citron meringuée', p: 'dessert-05', s: [0, 1, 2], t: 'bt' },
    { n: 'Île flottante, caramel', p: 'dessert-06', s: TOUS, t: 'bt' },
    { n: 'Fraises, crème fouettée', s: [1, 2], t: 'brt' },
    { n: 'Assiette de fromages affinés', p: 'pain-03', s: TOUS, t: 'brt' }
  ];
  /* cuisine du monde : selon la cuisine de la fiche */
  var MONDE = {
    indienne: {
      e: [{ n: 'Samoussas aux légumes, chutney' }, { n: 'Pakoras d’oignon' }, { n: 'Dal de lentilles corail' }],
      p: [{ n: 'Poulet tikka massala, riz basmati', p: 'monde-01' }, { n: 'Thali du jour : trois currys, riz, naan', p: 'monde-02' }, { n: 'Agneau korma aux amandes', p: 'monde-01' }, { n: 'Palak paneer, naan au fromage', p: 'monde-02' }],
      d: [{ n: 'Lassi à la mangue' }, { n: 'Gulab jamun' }, { n: 'Kulfi à la pistache' }]
    },
    marocaine: {
      e: [{ n: 'Harira, dattes' }, { n: 'Zaalouk, pain chaud' }, { n: 'Briouates au fromage' }],
      p: [{ n: 'Tajine de poulet, citron confit et olives', p: 'monde-03' }, { n: 'Couscous du jour, légumes et bouillon', p: 'monde-04' }, { n: 'Tajine d’agneau aux pruneaux', p: 'monde-03' }, { n: 'Pastilla au poulet', p: 'monde-04' }],
      d: [{ n: 'Cornes de gazelle, thé à la menthe' }, { n: 'Oranges à la cannelle' }, { n: 'Msemen au miel' }]
    },
    libanaise: {
      e: [{ n: 'Houmous, pain pita', p: 'monde-05' }, { n: 'Taboulé au persil' }, { n: 'Moutabal d’aubergine' }],
      p: [{ n: 'Assiette de mezzés à partager', p: 'monde-05' }, { n: 'Falafels, sauce tahini', p: 'monde-06' }, { n: 'Chich taouk, riz aux vermicelles', p: 'monde-05' }, { n: 'Kebbé au four', p: 'monde-06' }],
      d: [{ n: 'Baklawas' }, { n: 'Mouhalabié à la fleur d’oranger' }, { n: 'Knafeh' }]
    },
    vietnamienne: {
      e: [{ n: 'Rouleaux de printemps' }, { n: 'Nems, salade et menthe' }, { n: 'Salade de papaye verte' }],
      p: [{ n: 'Phở bò, bouillon de bœuf aux herbes', p: 'monde-07' }, { n: 'Bún bò, bœuf sauté et vermicelles', p: 'monde-08' }, { n: 'Bò lúc lắc, riz parfumé', p: 'monde-08' }, { n: 'Phở gà au poulet', p: 'monde-07' }],
      d: [{ n: 'Perles de coco' }, { n: 'Banane au lait de coco' }, { n: 'Chè aux haricots' }]
    }
  };
  function filtre(lst) {
    var t = { bistrot: 'b', brasserie: 'r', traditionnel: 't' }[TYPE] || 'b';
    var r = lst.filter(function (x) { return x.t.indexOf(t) >= 0 && x.s.indexOf(SAISON) >= 0; });
    return r.length >= 3 ? r : lst.filter(function (x) { return x.s.indexOf(SAISON) >= 0; });
  }
  var LE, LP, LD;
  if (TYPE === 'monde') {
    var mo = MONDE[F.cuisine] || null;
    if (mo) { LE = mo.e; LP = mo.p; LD = mo.d; }
    else { LE = [{ n: 'Votre entrée du jour' }]; LP = [{ n: 'Votre plat du jour', p: 'monde-01' }]; LD = [{ n: 'Votre dessert du jour' }]; }
  } else { LE = filtre(ENTREES); LP = filtre(PLATS); LD = filtre(DESSERTS); }
  /* la carte de la fiche, si le restaurant l'a donnée, remplace les exemples */
  var CARTE = F.carte || null;
  if (CARTE) {
    var conv = function (l) { return (l || []).map(function (x) { return { n: x.nom || x.n, prix: x.prix || '' }; }); };
    if (CARTE.entrees) LE = conv(CARTE.entrees);
    if (CARTE.plats) LP = conv(CARTE.plats);
    if (CARTE.desserts) LD = conv(CARTE.desserts);
  }
  var SEM = semaine(NOW.date);
  function menuDu(j) {
    var g = SEMENCE + SEM * 7 + j;
    return { e: LE[(g * 5 + 1) % LE.length], p: LP[g % LP.length], d: LD[(g * 3 + 2) % LD.length] };
  }
  function semaineCarte() {
    var g = SEMENCE + SEM * 3, prendre = function (l, n, k) { var r = []; for (var i = 0; i < Math.min(n, l.length); i++) r.push(l[(g * k + i) % l.length]); return r; };
    return { e: prendre(LE, 4, 1), p: prendre(LP, 5, 2), d: prendre(LD, 4, 3) };
  }
  function ouvertLe(j) { return !HOR || HOR[j].length > 0; }

  /* ---------------- la craie qui écrit ---------------- */
  function craie(txt, cls, tag) {
    tag = tag || 'span';
    var mots = String(txt).split(' ').map(function (m) {
      return '<span class="m">' + Array.prototype.map.call(m, function (c) { return '<i>' + e(c) + '</i>'; }).join('') + '</span>';
    });
    return '<' + tag + ' class="cr' + (cls ? ' ' + cls : '') + '" aria-label="' + e(txt) + '"><span aria-hidden="true">' + mots.join(' ') + '</span></' + tag + '>';
  }
  /* écrit les lettres d'un ou plusieurs éléments .cr à la suite ; renvoie la fin en ms */
  function ecrire(els, debut, vitesse) {
    var t = debut || 0; vitesse = vitesse || 34;
    (els.length === undefined ? [els] : els).forEach(function (el) {
      if (!el) return;
      el.classList.remove('ecrit');
      $$('i', el).forEach(function (i) { i.style.animationDelay = (CALME ? 0 : t) + 'ms'; t += vitesse; });
      void el.offsetWidth;
      el.classList.add('ecrit');
      t += 140;
    });
    return t;
  }

  /* ---------------- les pages ---------------- */
  var PAGES = [['accueil', 'Accueil'], ['ardoise', 'L’ardoise'], ['maison', 'La maison'], ['reserver', 'Réserver'], ['venir', 'Venir']];
  var resaTxt = TEL ? (MOBILE ? 'Réserver une table' : 'Réserver une table') : 'Réserver une table';
  var telBtn = TEL ? '<a class="bt clair" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '';
  var lieu = (T.ligne || 'Restaurant') + (VILLE ? ' à ' + VILLE : '');
  var DESCR = F.description ? '« ' + F.description + ' »' : '';

  function prix(p) { return p ? '<span class="prix">' + nbsp(p) + ' €</span>' : '<span class="prix vide" title="votre prix">€</span>'; }
  function ligneMenu(x, rubrique, k) {
    return '<li class="plat" data-photo="' + (x.p || '') + '" data-k="' + k + '"><span class="rub">' + rubrique + '</span>' + craie(x.n, 'nom-plat') + prix(x.prix) + '</li>';
  }
  function ardoiseJour(j, avecOnglets) {
    var ouvert = ouvertLe(j), m = menuDu(j), d = jourPlus((j - NOW.j + 7) % 7), titre;
    titre = (j === NOW.j ? 'Aujourd’hui, ' : '') + JOURS[j] + ' ' + d.jour + ' ' + MOIS[d.mois];
    var corps = ouvert
      ? '<ul class="menu-jour">' + ligneMenu(m.e, 'Entrée', 0) + ligneMenu(m.p, 'Plat', 1) + ligneMenu(m.d, 'Dessert', 2) + '</ul>' +
        '<p class="formule">' + craie('Entrée et plat, ou plat et dessert') + '<span class="prix vide">€</span></p>'
      : '<p class="relache">' + craie('Fermé le ' + JOURS[j] + '.', 'gros') + craie('On se retrouve demain, la craie à la main.') + '</p>';
    return '<p class="date-ardoise">' + craie(maj(titre)) + '</p>' + corps;
  }
  function onglets(sel) {
    var r = '';
    for (var j = 0; j < 7; j++) {
      if (HOR && !HOR[j].length && j !== sel) continue;
      r += '<button type="button" class="onglet' + (j === sel ? ' actif' : '') + (j === NOW.j ? ' auj' : '') + '" data-j="' + j + '" aria-pressed="' + (j === sel) + '">' + JOURS_C[j] + '</button>';
    }
    return '<div class="onglets" role="group" aria-label="Choisir un jour de la semaine">' + r + '</div>';
  }
  var NOTE_EX = CARTE ? '' : '<p class="note-ex">Exemple de menu, écrit pour l’aperçu : ici, votre vraie ardoise du jour, et vos prix.</p>';

  /* ---- ACCUEIL ---- */
  function heros() {
    var d = F.disposition || 'a';
    var plat = menuDu(NOW.j).p;
    var mini = '<div class="ardoise mini" data-rv><div class="surface">' + '<p class="cr-titre">' + craie(ouvertLe(NOW.j) ? 'Aujourd’hui' : 'Demain') + '</p>' +
      craie(ouvertLe(NOW.j) ? plat.n : menuDu((NOW.j + 1) % 7).p.n, 'gros plat-du-jour') + '<span class="prix vide">€</span><p class="petit-ex">exemple de plat du jour</p></div></div>';
    var infos = '<p class="lieu">' + e(lieu) + '</p>' +
      '<h1 class="nom">' + e(NOM).split(' ').map(function (m) { return '<span class="m">' + m + '</span>'; }).join(' ') + '</h1>' +
      etatHtml() +
      '<p class="accroche">' + e(F.description || T.accroche) + '</p>' +
      '<div class="actions"><a class="bt plein" href="#reserver">' + resaTxt + '</a>' + telBtn + '</div>';
    if (d === 'c') {
      return '<section class="heros h-c"><div class="ardoise grande"><div class="surface">' +
        '<p class="lieu-craie">' + craie(lieu) + '</p>' +
        '<h1 class="nom-craie">' + craie(NOM, 'tres-gros') + '</h1>' +
        '<div class="sep-craie" aria-hidden="true"></div>' +
        '<p class="cr-titre">' + craie('Le plat du jour') + '</p>' + craie(plat.n, 'gros plat-du-jour') + '<span class="prix vide">€</span>' +
        '<p class="petit-ex">exemple de plat du jour</p></div></div>' +
        '<div class="c-droite"><figure class="ph h1" data-rv>' + img(ph('heros'), 'Une assiette servie', '40vw') + '</figure>' +
        '<figure class="ph h2" data-rv>' + img(ph('heros2'), 'Un verre de vin à table', '25vw') + '</figure>' +
        '<div class="c-infos">' + etatHtml() + '<div class="actions"><a class="bt plein" href="#reserver">' + resaTxt + '</a>' + telBtn + '</div></div></div></section>';
    }
    if (d === 'b') {
      return '<section class="heros h-b"><figure class="fond-ph">' + img(ph('heros'), 'La salle', '100vw', 'zoom') + '</figure>' +
        '<div class="b-texte">' + infos + '</div>' + mini + '</section>';
    }
    return '<section class="heros h-a"><div class="a-texte">' + infos + '</div><figure class="a-ph">' + img(ph('heros'), 'Le plat du jour, servi', '56vw', 'zoom') + '</figure>' + mini + '</section>';
  }

  function sectionJour() {
    var m = menuDu(NOW.j);
    return '<section class="du-jour" id="du-jour"><div class="dj-tete" data-rv><p class="surtitre">Ce matin, à la craie</p><h2>L’ardoise du jour.</h2>' +
      '<p class="dj-txt">Touchez un jour de la semaine : l’ardoise s’efface et la craie réécrit le menu.</p></div>' +
      '<div class="dj-grille"><div class="cadre-bois"><div class="ardoise jour" id="ardoise-jour" data-j="' + NOW.j + '"><div class="surface"><div class="contenu">' + ardoiseJour(NOW.j) + '</div>' +
      '<span class="eponge" aria-hidden="true"></span></div></div>' + onglets(NOW.j) + '</div>' +
      '<figure class="dj-ph" id="dj-ph">' + img(m.p.p || ph('cuisine-1'), 'Le plat du jour', '45vw') + '<figcaption>' + e(m.p.n) + '</figcaption></figure></div>' + NOTE_EX + '</section>';
  }

  function sectionCuisine() {
    return '<section class="cuisine-s"><div class="cs-titre" data-rv><p class="surtitre">De la cuisine à la table</p><h2>Ça sort<br>de la cuisine.</h2></div>' +
      '<figure class="cs-a" data-rv>' + img(ph('cuisine-1'), 'Une sauce nappée sur la viande', '55vw') + '<figcaption>' + craie('La sauce, au dernier moment.') + '</figcaption></figure>' +
      '<figure class="cs-b" data-rv>' + img(ph('cuisine-2'), 'Une viande qui saisit dans la poêle', '30vw') + '<figcaption>' + craie('Ça grésille.') + '</figcaption></figure>' +
      '<figure class="cs-c" data-rv>' + img(ph('cuisine-3'), 'Des mains qui dressent une assiette', '30vw') + '<figcaption>' + craie('Dressé à la main.') + '</figcaption></figure>' +
      '<figure class="cs-d" data-rv>' + img(ph('cuisine-4'), 'Le dessert', '35vw') + '<figcaption>' + craie('Gardez de la place.') + '</figcaption></figure>' +
      '<p class="cs-mention">Photos d’illustration, à remplacer par les vôtres.</p></section>';
  }

  function sectionServices() {
    var midi = [], soir = [];
    if (HOR) HOR.forEach(function (r, j) { r.forEach(function (x) { (service(x) === 'midi' ? midi : soir).push(j); }); });
    function jours(l) {
      if (!HOR) return null;
      if (!l.length) return 'pas de service';
      if (l.length === 7) return 'tous les jours';
      var c = l.slice().sort(), suite = c.every(function (x, i) { return i === 0 || x === c[i - 1] + 1; });
      return suite && c.length > 2 ? 'du ' + JOURS[c[0]] + ' au ' + JOURS[c[c.length - 1]] : c.map(function (x) { return JOURS[x]; }).join(', ');
    }
    function heures(sv) { if (!HOR) return null; var r = null; HOR.forEach(function (l) { l.forEach(function (x) { if (!r && service(x) === sv) r = x; }); }); return r ? plage(r) : null; }
    function bloc(sv, titre, texte, photo) {
      var j = jours(sv === 'midi' ? midi : soir), h = heures(sv);
      return '<article class="sv ' + sv + '" data-rv><figure>' + img(photo, titre, '50vw') + '</figure><div class="sv-txt"><h3>' + titre + '</h3>' +
        '<p class="sv-h">' + (h ? nbsp(h) : '<span class="a-remplir">Vos horaires ' + (sv === 'midi' ? 'du midi' : 'du soir') + '</span>') + '</p>' +
        (j ? '<p class="sv-j">' + maj(j) + '</p>' : '') + '<p>' + e(texte) + '</p></div></article>';
    }
    return '<section class="services">' + bloc('midi', 'Le midi', T.midi, ph('midi')) + bloc('soir', 'Le soir', T.soir, ph('soir')) + '</section>';
  }

  function prestationsHtml(cls) {
    var L = { terrasse: 'Terrasse', emporter: 'À emporter', groupes: 'Groupes', privatisation: 'Privatisation', 'fait-maison': 'Fait maison' };
    var l = PREST.filter(function (p) { return L[p]; });
    if (!l.length) return '<p class="prest ' + (cls || '') + ' vide"><span>Terrasse ?</span> <span>À emporter ?</span> <span>Groupes ?</span> <span class="a-remplir">Ici, ce que vous proposez</span></p>';
    return '<p class="prest ' + (cls || '') + '">' + l.map(function (p) { return '<span>' + L[p] + '</span>'; }).join(' ') + '</p>';
  }

  function sectionSalle() {
    return '<section class="salle-s"><figure class="ss-ph" data-rv>' + img(ph('salle'), 'La salle du restaurant', '100vw') + '</figure>' +
      '<div class="ss-carte" data-rv><p class="surtitre">' + e(maj(T.maison)) + '</p><h2>La salle.</h2>' +
      (DESCR ? '<blockquote class="mot">' + e(DESCR) + '</blockquote>' : '<p>' + e(T.salle) + '</p><p class="a-remplir">Ici, vos mots : le nombre de couverts, la banquette près de la fenêtre, l’histoire de la maison.</p>') +
      prestationsHtml() + '<a class="lien" href="#maison">Entrer dans la maison</a></div></section>';
  }

  function murPro() {
    if (PRO.length < 3) return '';
    return '<section class="chez-vous" data-rv><div class="cv-tete"><p class="surtitre">' + e(NOM) + '</p><h2>En photos.</h2></div><div class="mur" data-mur>' +
      PRO.map(function (p, i) { return '<figure data-r="' + (p.l / p.h).toFixed(3) + '">' + img(p, 'Photo de ' + NOM + ' ' + (i + 1)) + '</figure>'; }).join('') + '</div></section>';
  }

  function sectionTable() {
    return '<section class="a-table"><div class="cadre-bois"><div class="ardoise large"><div class="surface">' +
      '<p class="cr-titre">' + craie('On vous garde une table ?') + '</p>' +
      '<div class="at-grille"><div>' + craie(F.adresse || 'Ici, votre adresse', 'moyen') + (F.adresse && F.adresse.indexOf(VILLE) >= 0 ? '' : craie(VILLE, 'moyen')) + '</div>' +
      '<div>' + craie(HOR ? 'Aujourd’hui : ' + horairesDuJour(NOW.j) : 'Ici, vos horaires', 'moyen') + (TEL ? craie(TEL, 'moyen') : '') + '</div></div>' +
      '<div class="actions"><a class="bt craie-bt" href="#reserver">Réserver une table</a><a class="bt craie-bt clair" href="#venir">Venir</a></div></div></div></div></section>';
  }

  /* ---- L'ARDOISE ---- */
  function pageArdoise() {
    var s = semaineCarte();
    function rub(titre, l, k) { return '<div class="rubrique"><h3>' + craie(titre) + '</h3><ul>' + l.map(function (x, i) { return ligneMenu(x, titre, k + '-' + i); }).join('') + '</ul></div>'; }
    var premier = (s.p[0] && s.p[0].p) || ph('cuisine-1');
    var extra = {
      bistrot: ['Le fromage, le café.', 'Une assiette de fromages affinés, un café serré au comptoir : les bistrots ont leurs rituels. Les vôtres s’écrivent ici.', ph('extra')],
      brasserie: ['Fruits de mer.', 'Huîtres, plateaux, bulots et crevettes, selon la saison et l’arrivage : votre banc de fruits de mer se présente ici.', ph('extra')],
      traditionnel: ['Le menu du dimanche.', 'Le rôti, le gratin, la tarte : le dimanche a son menu. Écrivez-le ici, avec ses prix et ses jours.', ph('extra')],
      monde: ['Nos spécialités.', 'Les recettes de famille, les épices, les plats à partager : votre carte complète se présente ici.', ph('extra')]
    }[TYPE];
    return '<section class="p-tete"><p class="surtitre">' + e(lieu) + '</p><h1>Ce qu’on cuisine<br>cette semaine.</h1><p class="p-chapo">Elle change avec le marché. Touchez un plat : il sort de la cuisine.</p></section>' +
      '<section class="semaine"><div class="cadre-bois"><div class="ardoise semaine-a"><div class="surface"><p class="cr-titre centre">' + craie('Semaine du ' + jourPlus(-NOW.j).jour + ' ' + MOIS[jourPlus(-NOW.j).mois]) + '</p>' +
      '<div class="rubriques">' + rub('Entrées', s.e, 'e') + rub('Plats', s.p, 'p') + rub('Desserts', s.d, 'd') + '</div>' +
      '<p class="formule centre">' + craie('Le midi : entrée, plat, dessert') + '<span class="prix vide">€</span></p></div></div></div>' +
      '<figure class="sem-ph" id="sem-ph" aria-live="polite">' + img(premier, 'Un plat de la semaine', '35vw') + '<figcaption>' + e((s.p[0] || {}).n || '') + '</figcaption></figure></section>' + NOTE_EX +
      '<section class="vin"><figure class="vin-ph" data-rv>' + img(ph('vin'), 'Un verre de vin à table', '50vw') + '</figure><div class="vin-txt" data-rv><p class="surtitre">À boire</p><h2>Au verre,<br>au pichet,<br>à la bouteille.</h2>' +
      '<p>Le vin du moment au pichet, les vignerons que vous aimez à la bouteille, le café et les digestifs : votre carte des boissons s’écrit ici.</p>' +
      '<ul class="lignes-vides"><li><span class="a-remplir">Rouge du moment</span><span class="prix vide">€</span></li><li><span class="a-remplir">Blanc du moment</span><span class="prix vide">€</span></li><li><span class="a-remplir">Le pichet</span><span class="prix vide">€</span></li></ul></div></section>' +
      '<section class="extra"><div class="extra-txt" data-rv><h2>' + extra[0] + '</h2><p>' + extra[1] + '</p></div><figure data-rv>' + img(extra[2], extra[0], '45vw') + '</figure></section>' +
      '<p class="allergenes">Allergènes : la liste des allergènes de chaque plat est à votre disposition, il suffit de la demander.</p>';
  }

  /* ---- LA MAISON ---- */
  function pageMaison() {
    var bandes = [];
    bandes.push(['La salle', DESCR || T.salle, ph('salle'), !DESCR, 'Entrez, installez-vous']);
    if (TYPE === 'bistrot' || TYPE === 'brasserie') bandes.push(['Le comptoir', 'Un café debout le matin, un verre en attendant sa table, l’addition qu’on règle en bavardant.', ph('comptoir'), false, 'Un café ?']);
    bandes.push(['En cuisine', 'Les casseroles, la poêle qui chante, les assiettes dressées au passe : ici, on cuisine pour vous.', ph('mains'), false, 'Ça mijote']);
    if (a('terrasse')) bandes.push(['La terrasse', 'Aux beaux jours, les tables sortent : un plat du jour au soleil, un verre en fin d’après-midi.', ph('terrasse'), false, 'Au soleil']);
    if (a('emporter')) bandes.push(['À emporter', 'Le plat du jour, à emporter : on appelle, on passe le prendre, on le mange chez soi.', ph('emporter'), false, 'Pour ce soir, chez vous']);
    if (a('groupes') || a('privatisation')) bandes.push([a('privatisation') ? 'Groupes et privatisation' : 'Les groupes', 'Un anniversaire, un repas d’équipe, une fête de famille : ' + (a('privatisation') ? 'la salle peut être à vous. ' : 'on vous prépare une grande tablée. ') + 'Parlons-en au téléphone.', ph('groupes'), false, 'Toute la tablée']);
    var html = '<section class="p-tete"><p class="surtitre">' + e(lieu) + '</p><h1>' + e(NOM) + '.</h1><p class="p-chapo">' + e(T.salle) + '</p></section>';
    html += '<section class="bandes">' + bandes.map(function (b, i) {
      return '<article class="bande' + (i % 2 ? ' inv' : '') + '"><figure data-rv>' + img(b[2], b[0], '60vw') + '<figcaption class="etiquette">' + craie(b[4] || 'À table') + '</figcaption></figure><div class="bande-txt" data-rv><h2>' + e(b[0]) + '</h2>' +
        (b[1] === DESCR ? '<blockquote class="mot">' + e(b[1]) + '</blockquote>' : '<p>' + e(b[1]) + '</p>') + (b[3] ? '<p class="a-remplir">Ici, vos mots sur votre salle.</p>' : '') + '</div></article>';
    }).join('') + '</section>';
    html += '<section class="services-liste" data-rv><h2>Ce qu’on peut faire pour vous.</h2>' + prestationsHtml('grand') + '</section>';
    var mur = PRO.length ? PRO.map(function (p) { return { k: p, r: p.l / p.h, pro: true }; }) : (F.mur || []).map(function (k) { return { k: k, r: F.dim && F.dim[k] ? F.dim[k][0] / F.dim[k][1] : 1.5 }; });
    if (mur.length) {
      html += '<section class="chez-vous"><div class="cv-tete" data-rv><p class="surtitre">' + (PRO.length ? e(NOM) : 'En images') + '</p><h2>' + (PRO.length ? 'En photos.' : 'À table.') + '</h2></div><div class="mur" data-mur>' +
        mur.map(function (x, i) { return '<figure data-r="' + x.r.toFixed(3) + '">' + img(x.k, 'Photo ' + (i + 1)) + '</figure>'; }).join('') + '</div>' +
        (PRO.length ? '' : '<p class="cs-mention">Photos d’illustration, à remplacer par les vôtres.</p>') + '</section>';
    }
    return html;
  }

  /* ---- RÉSERVER ---- */
  function pageReserver() {
    var jours = '';
    for (var n = 0, vus = 0; n < 14 && vus < 8; n++) {
      var d = jourPlus(n), ok = ouvertLe(d.j);
      jours += '<button type="button" class="jour-r' + (ok ? '' : ' ferme') + '" data-n="' + n + '"' + (ok ? '' : ' disabled') + ' aria-pressed="false"><b>' + (n === 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : JOURS_C[d.j] + '.') + '</b><span>' + d.jour + ' ' + MOIS_C[d.mois] + '</span>' + (ok ? '' : '<em>fermé</em>') + '</button>';
      vus++;
    }
    return '<section class="p-tete"><p class="surtitre">' + e(lieu) + '</p><h1>Une table<br>pour vous.</h1><p class="p-chapo">Choisissez le jour, le service et le nombre de couverts, puis envoyez la demande ' + (MOBILE ? 'par SMS ou par un appel.' : (TEL ? 'par un appel' + (F.mail ? ' ou par mail.' : '.') : 'par mail.')) + '</p></section>' +
      '<section class="resa"><form class="compo" id="compo" onsubmit="return false">' +
      '<fieldset><legend>Quel jour ?</legend><div class="jours-r">' + jours + '</div></fieldset>' +
      '<fieldset><legend>Midi ou soir ?</legend><div class="services-r"><button type="button" class="sv-r" data-s="midi" aria-pressed="false">Le midi</button><button type="button" class="sv-r" data-s="soir" aria-pressed="false">Le soir</button></div><p class="sv-info" id="sv-info"></p></fieldset>' +
      '<fieldset><legend>Combien de couverts ?</legend><div class="couverts"><button type="button" class="moins" aria-label="Un couvert de moins">−</button><output id="nb-couverts" aria-live="polite">2</output><button type="button" class="plus" aria-label="Un couvert de plus">+</button></div><p class="groupe-info" id="groupe-info" hidden>Pour une grande tablée, un coup de fil, c’est plus sûr.</p></fieldset>' +
      '<fieldset><legend>À quel nom ?</legend><input type="text" id="r-nom" autocomplete="name" placeholder="Votre nom"></fieldset>' +
      '<fieldset><legend>Un mot ?</legend><textarea id="r-mot" rows="2" placeholder="Une chaise haute, une table en terrasse, un anniversaire…"></textarea></fieldset></form>' +
      '<div class="carnet-z"><div class="carnet" aria-live="polite"><p class="carnet-t">Carnet de réservations</p><p class="carnet-l" id="carnet-l"></p><p class="carnet-m" id="carnet-m"></p></div>' +
      '<div class="envoi">' + (MOBILE ? '<a class="bt plein" id="r-sms" href="#">Envoyer par SMS</a>' : '') + (TEL ? '<a class="bt clair" id="r-tel" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '<span class="a-remplir">Ici, votre numéro : la demande partira par SMS ou par appel.</span>') + '</div>' +
      '<p class="envoi-note">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous l’envoyez vous-même.</p></div></section>' +
      '<section class="resa-ph"><figure data-rv>' + img(ph('resa'), 'Une table dressée', '100vw') + '</figure></section>';
  }

  /* ---- VENIR ---- */
  function pageVenir() {
    var lignes = JOURS.map(function (j, i) {
      var h = HOR ? horairesDuJour(i) : '';
      return '<li class="' + (i === NOW.j ? 'auj' : '') + (HOR && !HOR[i].length ? ' ferme' : '') + '">' + craie(maj(j)) + (HOR ? '<span class="hs">' + (HOR[i].length ? HOR[i].map(function (x) { return craie(plage(x), 'h'); }).join('') : craie('fermé', 'h')) + '</span>' : '<span class="h-vide" aria-label="à remplir"></span>') + '</li>';
    }).join('');
    var plan = F.adresse ? '<a class="bt clair" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(F.adresse) + '" target="_blank" rel="noopener">Ouvrir le plan</a>' : '';
    return '<section class="p-tete"><p class="surtitre">' + e(lieu) + '</p><h1>Nous trouver.</h1>' + etatHtml('grand') + '</section>' +
      '<section class="venir"><div class="v-adresse" data-rv><h2>' + (F.adresse ? e(F.adresse) : '<span class="a-remplir">Ici, votre adresse</span>') + '</h2><p class="v-ville">' + e(VILLE) + (F.dans ? ', ' + e(F.dans) : '') + '</p>' +
      '<div class="actions">' + plan + (TEL ? '<a class="bt plein" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '') + '</div>' +
      '<ul class="contacts">' + (MOBILE && FIXE ? '<li>Fixe : <a href="tel:' + telLien(FIXE) + '">' + nbsp(FIXE) + '</a></li>' : '') + (F.mail ? '<li><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') +
      (F.instagram ? '<li>Instagram : ' + e(F.instagram) + '</li>' : '') + (F.facebook ? '<li>Facebook : ' + e(F.facebook) + '</li>' : '') + '</ul></div>' +
      '<div class="cadre-bois"><div class="ardoise horaires"><div class="surface"><p class="cr-titre">' + craie('Les horaires') + '</p><ul class="semaine-h">' + lignes + '</ul>' +
      (HOR ? '' : '<p class="petit-ex">vos horaires ici, à la craie</p>') + '</div></div></div></section>' +
      '<section class="venir-ph"><figure data-rv>' + img(ph('venir'), 'La devanture et la terrasse', '100vw') + '</figure></section>';
  }

  function pied() {
    var sugg = (T.pages || []).map(function (p) { return '<li>' + e(p) + '</li>'; }).join('');
    return '<footer class="pied"><div class="pied-ardoise"><div class="pied-haut">' + craie('À tout à l’heure, à table.', 'gros') + '</div>' +
      '<div class="pied-col"><div><p class="pied-nom">' + e(NOM) + '</p><p>' + e(lieu) + '</p>' + (F.adresse ? '<p>' + e(F.adresse) + '</p>' : '') + (TEL ? '<p><a href="tel:' + telLien(TEL) + '">' + nbsp(TEL) + '</a></p>' : '') + '</div>' +
      '<nav aria-label="Pages du site"><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></nav>' +
      '<div class="pied-pages"><p>Votre site peut avoir autant de pages que vous voulez. Par exemple :</p><ul>' + sugg + '</ul></div></div></div>' +
      '<div class="hors-site"><p class="apercu">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<p class="credits">' + (PRO.length ? 'Photos de ' + e(NOM) + ', et photos d’illustration ' : 'Photos d’illustration, à remplacer par les vôtres ') + 'de Pexels : ' + e((F.credits || []).join(', ')) + '. Menus donnés en exemple. L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</p>' +
      '<a class="kz-bas" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ---------------- l'ossature ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var ouv = H.classList.contains('chargement') ? '<div class="ardoise grande ouv-ardoise" id="ouv-ardoise" aria-hidden="true"><div class="surface"><div class="ouv-in">' + craie(lieu, 'ouv-lieu') + craie(NOM, 'ouv-nom') + '</div></div></div>' : '';
  var rideau = '<div class="rideau" id="rideau" aria-hidden="true"><div class="tringle"></div><div class="pan g"><span class="embrasse"></span></div><div class="pan d"><span class="embrasse"></span></div></div>';
  var tete = '<header class="tete" id="tete"><a class="marque" href="#accueil"><b>' + e(NOM) + '</b><small>' + e(lieu) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="bt plein petit" href="#reserver">Réserver</a><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="surface"><button class="fermer" id="fermer-menu" type="button">Fermer</button><nav aria-label="Menu">' +
    PAGES.map(function (p) { return '<a href="#' + p[0] + '">' + craie(p[1]) + '</a>'; }).join('') + '</nav>' + etatHtml() +
    (TEL ? '<a class="bt craie-bt" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '') + '</div></div>';
  var contenus = {
    accueil: heros() + murPro() + sectionJour() + sectionCuisine() + sectionServices() + sectionSalle() + sectionTable(),
    ardoise: pageArdoise(), maison: pageMaison(), reserver: pageReserver(), venir: pageVenir()
  };
  D.body.insertAdjacentHTML('beforeend', ouv + rideau + tete + '<main id="contenu">' +
    PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '" hidden>' + contenus[p[0]] + '</div>'; }).join('') + '</main>' + pied());
  /* 10/12 : espaces insécables devant ? : ! ; » et après « (aucun signe seul en début de ligne au téléphone), aussi sur ce qui s'écrit plus tard */
  (function () {
    function passe(r) {
      if (!r || r.nodeType === 3) { if (r && / [?:!;»]|« /.test(r.nodeValue)) r.nodeValue = r.nodeValue.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); return; }
      if (r.nodeType !== 1) return;
      var w = D.createTreeWalker(r, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var t = n.nodeValue; if (/ [?:!;»]|« /.test(t)) n.nodeValue = t.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
    }
    passe(D.body);
    if (window.MutationObserver) new MutationObserver(function (l) { l.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) passe(m.addedNodes[i]); }); }).observe(D.body, { childList: true, subtree: true });
  })();

  /* ---------------- le mouvement ---------------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* apparitions au défilement */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) {
      if (!x.isIntersecting) return;
      var el = x.target; io.unobserve(el); el.classList.add('vu');
      var cr = $$('.cr', el).filter(function (c) { return !c.closest('.du-jour'); });
      if (cr.length) { var n = 0; cr.forEach(function (c) { n += c.getElementsByTagName('i').length; }); ecrire(cr, 250, Math.max(7, Math.min(30, 2600 / n))); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }) : null;
  function surveiller(r) {
    $$('[data-rv], .ardoise.large, .ardoise.horaires, .semaine-a, .pied-ardoise, .cs-a, .cs-b, .cs-c, .cs-d', r).forEach(function (el) { if (io) io.observe(el); else el.classList.add('vu'); });
  }

  /* l'ardoise du jour : écrite quand elle arrive, réécrite à chaque jour touché */
  var aj = $('#ardoise-jour');
  var ioJour = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { ioJour.disconnect(); ecrire($$('.contenu .cr', aj), 200, 38); } });
  }, { threshold: 0.35 }) : null;
  function changerJour(j) {
    if (!aj || +aj.getAttribute('data-j') === j) return;
    aj.setAttribute('data-j', j);
    $$('.onglet', aj.parentNode).forEach(function (o) { var s = +o.getAttribute('data-j') === j; o.classList.toggle('actif', s); o.setAttribute('aria-pressed', s); });
    aj.classList.remove('essuie'); void aj.offsetWidth; aj.classList.add('essuie');
    setTimeout(function () {
      $('.contenu', aj).innerHTML = ardoiseJour(j);
      ecrire($$('.contenu .cr', aj), 120, 34);
      var m = menuDu(j), f = $('#dj-ph');
      if (f && ouvertLe(j)) {
        var k = m.p.p || ph('cuisine-1');
        f.classList.add('change');
        setTimeout(function () { f.innerHTML = img(k, m.p.n, '45vw') + '<figcaption>' + e(m.p.n) + '</figcaption>'; var im = $('img', f); im.loading = 'eager'; f.classList.remove('change'); }, 320);
      }
    }, CALME ? 0 : 520);
  }
  D.addEventListener('click', function (ev) {
    var o = ev.target.closest('.onglet');
    if (o) changerJour(+o.getAttribute('data-j'));
  });

  /* les plats de la semaine : toucher un plat montre sa photo */
  function montrerPlat(li) {
    var k = li.getAttribute('data-photo'), f = $('#sem-ph');
    $$('.semaine-a .plat').forEach(function (x) { x.classList.toggle('choisi', x === li); });
    if (!f || !k) return;
    var nom = li.querySelector('.nom-plat').getAttribute('aria-label');
    if (f.getAttribute('data-k') === k) return;
    f.setAttribute('data-k', k);
    f.classList.add('change');
    setTimeout(function () { f.innerHTML = img(k, nom, '35vw') + '<figcaption>' + e(nom) + '</figcaption>'; $('img', f).loading = 'eager'; f.classList.remove('change'); }, 260);
  }
  $$('.semaine-a .plat').forEach(function (li) {
    if (li.getAttribute('data-photo')) { li.tabIndex = 0; li.setAttribute('role', 'button'); li.classList.add('a-photo'); }
    li.addEventListener('mouseenter', function () { montrerPlat(li); });
    li.addEventListener('click', function () { montrerPlat(li); });
    li.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); montrerPlat(li); } });
  });

  /* le mur de photos : des rangées justifiées, calculées à la taille de l'écran (jamais au défilement) */
  function murs() {
    $$('[data-mur]').forEach(function (m) {
      var W = m.clientWidth; if (!W) return;
      var g = 10, cible = innerWidth < 700 ? 170 : innerWidth > 1600 ? 320 : 260, figs = $$('figure', m), ligne = [], somme = 0;
      function poser(fin) {
        var h = (W - g * (ligne.length - 1)) / somme;
        if (fin && h > cible * 1.3) h = cible;
        ligne.forEach(function (f) { f.style.width = (h * f._r) + 'px'; f.style.height = h + 'px'; });
        ligne = []; somme = 0;
      }
      figs.forEach(function (f) { f._r = +f.getAttribute('data-r') || 1.5; ligne.push(f); somme += f._r; if ((W - g * (ligne.length - 1)) / somme < cible) poser(); });
      if (ligne.length) poser(true);
    });
  }

  /* ---------------- les pages et le rideau ---------------- */
  var rid = $('#rideau'), courant = null, enCours = false, cibleRideau = null;
  function montrer(nom) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== nom; });
    $$('.nav a, .pied nav a').forEach(function (x) { x.classList.toggle('ici', x.getAttribute('href') === '#' + nom); if (x.getAttribute('href') === '#' + nom) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    courant = nom;
    var pg = $('.page[data-page="' + nom + '"]');
    surveiller(pg); surveiller($('.pied'));
    requestAnimationFrame(murs);
    if (nom === 'accueil' && aj && ioJour) ioJour.observe(aj);
    if (nom === 'reserver') majResa();
    if (lenis) lenis.resize();
  }
  function aller(nom, sansRideau) {
    if (!PAGES.some(function (p) { return p[0] === nom; })) nom = 'accueil';
    fermerMenu();
    if (nom === courant) { if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo(0, 0); return; }
    if (enCours) { cibleRideau = nom; return; }
    if (sansRideau || CALME) { montrer(nom); enHaut(); return; }
    enCours = true; cibleRideau = nom;
    rid.classList.remove('ouvre'); rid.classList.add('ferme');
    setTimeout(function () {
      montrer(cibleRideau); enHaut();
      setTimeout(function () { rid.classList.remove('ferme'); rid.classList.add('ouvre'); enCours = false; setTimeout(function () { rid.classList.remove('ouvre'); }, 900); }, 160);
    }, 720);
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href').slice(1);
    if (h === '') { ev.preventDefault(); return; }
    if (PAGES.some(function (p) { return p[0] === h; })) {
      ev.preventDefault();
      if (location.hash !== '#' + h) history.pushState(null, '', '#' + h);
      aller(h);
    }
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* le menu du téléphone : une ardoise plein écran */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function ouvrirMenu() { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); ecrire($$('nav .cr', menu), 80, 22); if (lenis) lenis.stop(); setTimeout(function () { var a0 = $('nav a', menu); if (a0) a0.focus(); }, 60); }
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', ouvrirMenu);
  $('#fermer-menu').addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* l'en-tête se resserre quand on descend (une classe, pas de mesure à chaque image) */
  var tete0 = $('#tete'), bas = false;
  function surDefilement(y) { var b = y > 40; if (b !== bas) { bas = b; tete0.classList.toggle('serre', b); } }
  if (lenis) lenis.on('scroll', function (x) { surDefilement(x.scroll); }); else window.addEventListener('scroll', function () { surDefilement(window.scrollY); }, { passive: true });

  /* ---------------- réserver ---------------- */
  var R = { n: null, s: null, c: 2 };
  function premierJourOuvert() { for (var n = 0; n < 14; n++) if (ouvertLe(jourPlus(n).j)) return n; return 0; }
  function servicesDu(n) {
    var j = jourPlus(n).j;
    if (!HOR) return { midi: !(n === 0 && NOW.min > 14 * 60 + 30), soir: true };   /* 10/12 : sans horaires, plus de « le midi » proposé l'après-midi */
    var r = { midi: false, soir: false };
    HOR[j].forEach(function (x) { r[service(x)] = true; });
    if (n === 0) HOR[j].forEach(function (x) { if (NOW.min > x[1] - 30) r[service(x)] = false; });
    return r;
  }
  function majResa() {
    if (R.n === null) R.n = premierJourOuvert();
    var sv = servicesDu(R.n);
    if (!R.s || !sv[R.s]) R.s = sv.midi ? 'midi' : sv.soir ? 'soir' : null;
    $$('.jour-r').forEach(function (b) { var s = +b.getAttribute('data-n') === R.n; b.classList.toggle('actif', s); b.setAttribute('aria-pressed', s); });
    $$('.sv-r').forEach(function (b) { var k = b.getAttribute('data-s'); b.disabled = !sv[k]; var s = k === R.s; b.classList.toggle('actif', s); b.setAttribute('aria-pressed', s); });
    var d = jourPlus(R.n), info = $('#sv-info');
    if (info) {
      var hj = HOR ? HOR[d.j].filter(function (x) { return service(x) === R.s; })[0] : null;
      info.textContent = hj ? (R.s === 'midi' ? 'Service du midi : ' : 'Service du soir : ') + plage(hj).replace(/ h/g, ' h') : (HOR ? '' : 'Les heures de service s’afficheront ici.');
    }
    $('#nb-couverts').textContent = R.c;
    $('#groupe-info').hidden = R.c < 9;
    var nom = ($('#r-nom').value || '').trim(), mot = ($('#r-mot').value || '').trim();
    var quand = (R.n === 0 ? 'aujourd’hui ' : R.n === 1 ? 'demain ' : '') + JOURS[d.j] + ' ' + d.jour + ' ' + MOIS[d.mois];
    var ligne = maj(quand) + ', ' + (R.s === 'soir' ? 'le soir' : R.s === 'midi' ? 'le midi' : '') + ', ' + R.c + ' couvert' + (R.c > 1 ? 's' : '') + (nom ? ', au nom de ' + nom : '');
    var cl = $('#carnet-l'), cm = $('#carnet-m');
    if (cl.getAttribute('data-t') !== ligne) { cl.setAttribute('data-t', ligne); cl.innerHTML = craie(ligne, 'encre'); ecrire($$('.cr', cl), 0, 14); }
    var motT = mot ? '« ' + mot + ' »' : '';
    if (cm.getAttribute('data-t') !== motT) { cm.setAttribute('data-t', motT); cm.innerHTML = motT ? craie(motT, 'encre') : ''; if (motT) ecrire($$('.cr', cm), 0, 10); }
    var msg = 'Bonjour, je voudrais réserver une table pour ' + R.c + ' personne' + (R.c > 1 ? 's' : '') + ', ' + quand + (R.s ? ', ' + (R.s === 'midi' ? 'au déjeuner' : 'au dîner') : '') + '.' + (nom ? ' Au nom de ' + nom + '.' : '') + (mot ? ' ' + mot + (/[.!?…]$/.test(mot) ? '' : '.') : '') + ' Merci !';
    var sms = $('#r-sms');
    if (sms) sms.href = 'sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(msg);
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('.jour-r');
    if (b && !b.disabled) { R.n = +b.getAttribute('data-n'); majResa(); return; }
    b = ev.target.closest('.sv-r');
    if (b && !b.disabled) { R.s = b.getAttribute('data-s'); majResa(); return; }
    if (ev.target.closest('.couverts .moins')) { R.c = Math.max(1, R.c - 1); majResa(); return; }
    if (ev.target.closest('.couverts .plus')) { R.c = Math.min(20, R.c + 1); majResa(); }
  });
  var tempo;
  ['#r-nom', '#r-mot'].forEach(function (s) { var el = $(s); if (el) el.addEventListener('input', function () { clearTimeout(tempo); tempo = setTimeout(majResa, 350); }); });

  /* ---------------- l'ouverture : la craie écrit le nom sur une grande ardoise, puis l'ardoise devient celle de l'accueil ----------------
     Pendant le chargement (polices, photo d'accueil décodée), l'ardoise couvre l'écran et la craie écrit le nom de la
     maison lettre à lettre, au rythme du chargement. Puis un coup de chiffon l'efface, et l'ardoise rétrécit dans son
     cadre de bois jusqu'à la place de l'ardoise de l'accueil (le plat du jour, ou la grande ardoise du nom), où la craie
     reprend aussitôt. ?gel=0..2 fige une image (captures) ; ?sansbonjour et ?calme=1 sautent l'ouverture. */
  var OA = $('#ouv-ardoise');
  var depart = (location.hash || '#accueil').slice(1);
  montrer(PAGES.some(function (p) { return p[0] === depart; }) ? depart : 'accueil');
  function lancerHeros() {
    var hc = $('.heros .ardoise.grande');
    if (hc) ecrire($$('.cr', hc), 150, 30);
    var mini = $('.heros .ardoise.mini');
    if (mini) setTimeout(function () { mini.classList.add('vu'); ecrire($$('.cr', mini), 300, 36); }, 300);
    H.classList.add('pret');
  }
  if (H.classList.contains('chargement') && OA) (function () {
    var mini = $('.heros .ardoise.mini'), grande = $('.heros .ardoise.grande'), cible = mini || grande;
    if (cible && !cible.offsetParent) cible = null;
    var IN = $('.ouv-in', OA), LET = $$('.cr i', OA), nL = LET.length, faits = 0, tete = $('#tete'), ecrit = false;
    if (lenis) lenis.stop();
    if (mini) { mini.style.transition = 'none'; mini.style.opacity = '0'; mini.classList.add('vu'); }
    if (grande) grande.style.opacity = '0';
    var im = $('.heros img');
    // 07/12, disposition c (la grande ardoise du nom) : plus de chiffon ni de nom écrit deux fois. Les mots écrits pendant le
    // chargement s'envolent chacun à leur place sur la grande ardoise de l'accueil, qui arrive déjà écrite (le plat du jour
    // s'écrit vite pendant la fin du trajet) : à la fin de l'ouverture, elle est lisible.
    var modeC = !!cible && cible === grande, vols = null;
    function preparerVols() {
      vols = [];
      var cou = D.createElement('div'); cou.className = 'ardoise ouv-mots'; cou.setAttribute('aria-hidden', 'true');
      [['.ouv-lieu', '.lieu-craie .cr', 0.8], ['.ouv-nom', '.nom-craie .cr', 1]].forEach(function (z) {
        var so = $(z[0], OA), de = $(z[1], grande);
        if (!so || !de) return;
        var src = $$('.m', so), dst = $$('.m', de), fs = parseFloat(getComputedStyle(so).fontSize), ft = parseFloat(getComputedStyle(de).fontSize);
        src.forEach(function (m, i) {
          if (!dst[i]) return;
          var r = m.getBoundingClientRect(), c = D.createElement('span');
          c.className = 'cr ouv-mot'; c.innerHTML = '<span class="m">' + m.innerHTML + '</span>';
          $$('i', c).forEach(function (l) { l.style.animation = 'none'; l.style.opacity = '1'; });
          c.style.cssText = 'left:' + r.left.toFixed(1) + 'px;top:' + r.top.toFixed(1) + 'px;font-size:' + fs + 'px;line-height:' + getComputedStyle(so).lineHeight + ';opacity:' + z[2];
          cou.appendChild(c);
          vols.push({ el: c, de: r, vers: dst[i], s: ft / fs });
        });
      });
      $$('.lieu-craie .cr, .nom-craie .cr', grande).forEach(function (c) { c.classList.add('deja'); });
      D.body.appendChild(cou); vols.cou = cou;
      IN.style.visibility = 'hidden';
    }
    function rendu(p, q) {
      var W = innerWidth, Hh = innerHeight;
      // la craie : une lettre de plus à chaque pas du chargement
      var n = Math.floor(seg(p, 0.04, 0.92) * nL + 0.001);
      for (; faits < n; faits++) LET[faits].style.animation = 'trace .34s cubic-bezier(.25, .7, .35, 1) both';
      if (modeC) {
        if (q > 0 && !vols) preparerVols();
        if (vols) {
          var kv = doux(seg(q, 0.04, 0.82));
          vols.forEach(function (v) {
            var b = v.vers.getBoundingClientRect();
            v.el.style.transform = 'translate3d(' + ((b.left - v.de.left) * kv).toFixed(1) + 'px,' + ((b.top - v.de.top) * kv).toFixed(1) + 'px,0) scale(' + (1 + (v.s - 1) * kv).toFixed(4) + ')';
          });
          vols.cou.style.opacity = String(1 - seg(q, 0.93, 0.99));
          if (q >= 0.45 && !ecrit) {
            ecrit = true;
            ecrire($$('.cr', grande).filter(function (c) { return !c.classList.contains('deja'); }), 0, 9);
            H.classList.add('pret');
          }
        }
      } else {
        // le coup de chiffon, de gauche à droite
        var x = -10 + 140 * seg(q, 0, 0.42);
        IN.style.webkitMaskImage = IN.style.maskImage = q > 0 ? 'linear-gradient(100deg, transparent ' + (x - 22).toFixed(1) + '%, #000 ' + x.toFixed(1) + '%)' : '';
      }
      // l'ardoise rétrécit dans son cadre jusqu'à sa place dans l'accueil
      var w = W * 0.5, h = Hh * 0.4, cx = W / 2, cy = Hh / 2, rot = 0;
      if (cible) {
        var r = cible.getBoundingClientRect();
        w = cible.offsetWidth; h = cible.offsetHeight; cx = r.left + r.width / 2; cy = r.top + r.height / 2; rot = cible === mini ? -2.5 : 0;
      }
      var k = doux(seg(q, 0.12, 0.85)), lw = W + (w - W) * k, lh = Hh + (h - Hh) * k;
      var st = OA.style;
      st.width = lw.toFixed(1) + 'px'; st.height = lh.toFixed(1) + 'px';
      st.transform = 'translate3d(' + (W / 2 + (cx - W / 2) * k - lw / 2).toFixed(1) + 'px,' + (Hh / 2 + (cy - Hh / 2) * k - lh / 2).toFixed(1) + 'px,0) rotate(' + (rot * k).toFixed(2) + 'deg)';
      st.borderRadius = (10 * seg(q, 0.1, 0.4)).toFixed(1) + 'px';
      if (q >= 0.8 && !ecrit) {
        ecrit = true;
        if (grande) ecrire($$('.cr', grande), 120, 30);
        if (mini) ecrire($$('.cr', mini), 120, 34);
        H.classList.add('pret');
      }
      if (cible) { cible.style.opacity = String(seg(q, 0.84, 0.96)); st.opacity = String(1 - seg(q, 0.92, 1)); }
      else st.opacity = String(1 - seg(q, 0.55, 0.95));
      if (tete) tete.style.opacity = String(seg(q, 0.45, 0.85));
    }
    function fin() {
      OA.remove();
      if (vols) vols.cou.remove();
      H.classList.remove('chargement');
      [mini, grande, tete].forEach(function (x) { if (x) { x.style.removeProperty('opacity'); x.style.removeProperty('transition'); } });
      if (!ecrit) lancerHeros();
      if (lenis) lenis.start();
      murs();
    }
    ouvrir({ attendre: [D.fonts && D.fonts.ready, im && im.decode ? im.decode() : null], duree: 1000, tr: 1300, rendu: rendu, fin: fin });
  })();
  else {
    if (OA) OA.remove();
    H.classList.remove('chargement');
    lancerHeros();
  }

  // le chargement : p (0 à 1) avance avec ce qu'on attend (au moins 0,9 s, au plus 2 s), puis q (0 à 1) joue la transition
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(Q), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
    Promise.all(o.attendre.map(function (x) { return Promise.resolve(x).catch(function () {}); })).then(function () { pret = true; });
    setTimeout(function () { pret = true; }, 2050);
    if (gel) { var g = Math.min(2, +gel[1]); requestAnimationFrame(function fige() { o.rendu(Math.min(g, 1), Math.max(0, g - 1)); requestAnimationFrame(fige); }); return; }
    (function image(t) {
      var dt = Math.min(64, t - avant); avant = t;
      if (!t1) { p = Math.min(pret ? 1 : 0.86, p + dt / (pret && t - t0 > o.duree ? 260 : o.duree)); if (p >= 1 && t - t0 >= 900) t1 = t; }
      else q = Math.min(1, (t - t1) / o.tr);
      o.rendu(p, q);
      if (q < 1) requestAnimationFrame(image); else o.fin();
    })(t0);
  }
  function seg(x, a, b) { x = (x - a) / (b - a); return x < 0 ? 0 : x > 1 ? 1 : x; }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  var tr; window.addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(murs, 150); });
  window.addEventListener('load', murs);
})();
