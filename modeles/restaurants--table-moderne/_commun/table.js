/* Restaurants, DA « La table moderne » (restaurants--table-moderne, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : le dressage. Une grille stricte et beaucoup d'air, presque monochrome, une seule couleur d'accent.
   Les grands titres se composent lettre par lettre, les photos se découpent en bandes et se recomposent au défilement,
   une assiette vue du dessus pivote lentement. Deux moments à toucher, et rien d'autre : le menu du moment
   (les produits du mois, sur les 12 mois) et réserver (jour, service, couverts), qui part par SMS ou par appel
   depuis le téléphone du visiteur. Script classique, sans module : la page s'ouvre aussi depuis le disque. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q);
  var FIXE = CALME || /[?&]fixe=1/.test(Q);
  var PH = F.ph || {};
  var PRO = F.photos || [];
  var CER = F.cercles || {};
  var SEMENCE = F.h || 7;
  var DISP = F.disposition || 'a';

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nbsp(s) { return e(s).replace(/(\d) (h|€)/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function alea(n) { var x = Math.sin(n * 12.9898 + SEMENCE * 78.233) * 43758.5453; return x - Math.floor(x); }
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }

  /* une photo : clé de la banque (_commun/photos) ou photo du restaurant ({f, l, h}) */
  function img(k, alt, tailles, cls, tot) {
    if (!k) return '';
    var pro = typeof k === 'object';
    var s = pro ? ' src="' + e(k.f) + '"' : ' src="../_commun/photos/' + k + '-800.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '"';
    var cad = (!pro && F.cad && F.cad[k]) ? ' style="object-position:' + F.cad[k] + '"' : '';
    return '<img' + s + cad + ' alt="' + e(alt || '') + '"' + (tot ? '' : ' loading="lazy"') + ' decoding="async"' + (cls ? ' class="' + cls + '"' : '') + '>';
  }
  /* les photos du restaurant passent avant les photos d'illustration, dans cet ordre d'emplacements */
  var ORDRE_PRO = ['heros', 'heros2', 'salle', 'cuisine', 'venir', 'resa', 'midi', 'soir', 'salle2', 'detail'];
  ORDRE_PRO.forEach(function (k, i) { if (PRO[i]) PH[k] = PRO[i]; });
  function estPro(k) { return typeof k === 'object'; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- le restaurant ---------------- */
  var NOM = F.nom || 'Votre restaurant';
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var METIER = maj(F.metier || 'Restaurant');
  var LIGNE = METIER + (VILLE ? ' à ' + VILLE : '');
  var PREST = F.prestations || [];
  var MOBILE = F.mobile || '', FIXE_TEL = F.fixe || '';
  var TEL = MOBILE || FIXE_TEL;
  function a(p) { return PREST.indexOf(p) >= 0; }

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var JOURS_C = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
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
  function jourPlus(n) { var d = new Date(NOW.date.getTime() + n * 864e5); return { date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth(), n: n }; }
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
    var veille = HOR[(j + 6) % 7];
    for (k = 0; k < veille.length; k++) if (veille[k][1] > 1440 && m < veille[k][1] - 1440) return { ouvert: true, court: 'Ouvert', txt: 'Ouvert maintenant, jusqu’à ' + hTxt(veille[k][1]) };
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (m >= r[0] && m < r[1]) return { ouvert: true, court: 'Ouvert', txt: 'Ouvert maintenant, ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' jusqu’à ' + hTxt(r[1]) }; }
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (r[0] > m) return { ouvert: false, court: 'Fermé', txt: 'Fermé pour l’instant, on ouvre ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' à ' + hTxt(r[0]) }; }
    for (var n = 1; n <= 7; n++) {
      var jj = (j + n) % 7;
      if (HOR[jj].length) { r = HOR[jj][0]; return { ouvert: false, court: 'Fermé', txt: 'Fermé pour l’instant, on rouvre ' + (n === 1 ? 'demain' : JOURS[jj]) + ' ' + (service(r) === 'midi' ? 'midi' : 'soir') + ', à ' + hTxt(r[0]) }; }
    }
    return null;
  }
  var ST = statut();
  function etatHtml(cls) {
    if (ST) return '<p class="etat ' + (ST.ouvert ? 'ouvert' : 'ferme') + (cls ? ' ' + cls : '') + '"><span class="pastille" aria-hidden="true"></span>' + nbsp(ST.txt) + '</p>';
    return '<p class="etat attente' + (cls ? ' ' + cls : '') + '"><span class="pastille" aria-hidden="true"></span>Ici : « ouvert » ou « fermé », calculé d’après vos horaires</p>';
  }
  function ouvertLe(j) { return !HOR || HOR[j].length > 0; }
  function servicesDu(j) {
    if (!HOR) return [{ s: 'midi', r: null }, { s: 'soir', r: null }];
    var l = [];
    HOR[j].forEach(function (r) { var s = service(r); if (!l.some(function (x) { return x.s === s; })) l.push({ s: s, r: r }); });
    return l;
  }

  /* ---------------- le marché : ce que la France donne, mois par mois ---------------- */
  var MARCHE = [
    ['Poireau', 'Topinambour', 'Céleri-rave', 'Panais', 'Endive', 'Chou kale', 'Mâche', 'Saint-Jacques', 'Huître', 'Orange', 'Clémentine', 'Kiwi', 'Poire', 'Truffe noire'],
    ['Poireau', 'Endive', 'Chou-fleur', 'Panais', 'Salsifis', 'Carotte', 'Saint-Jacques', 'Huître', 'Orange sanguine', 'Pamplemousse', 'Citron', 'Kiwi'],
    ['Poireau', 'Épinard', 'Radis', 'Chou-fleur', 'Carotte', 'Ail des ours', 'Langoustine', 'Sole', 'Lieu jaune', 'Citron', 'Pomme', 'Rhubarbe'],
    ['Asperge', 'Radis', 'Épinard', 'Petits pois', 'Ail des ours', 'Morille', 'Oignon nouveau', 'Coques', 'Maquereau', 'Agneau', 'Rhubarbe', 'Fraise'],
    ['Asperge', 'Petits pois', 'Fève', 'Radis', 'Artichaut', 'Morille', 'Bar', 'Maquereau', 'Fraise', 'Rhubarbe', 'Cerise', 'Menthe'],
    ['Courgette', 'Petits pois', 'Fève', 'Artichaut', 'Concombre', 'Haricot vert', 'Thon', 'Sardine', 'Fraise', 'Cerise', 'Abricot', 'Framboise'],
    ['Tomate', 'Courgette', 'Aubergine', 'Poivron', 'Concombre', 'Haricot vert', 'Basilic', 'Thon', 'Sardine', 'Pêche', 'Abricot', 'Melon', 'Myrtille'],
    ['Tomate', 'Aubergine', 'Poivron', 'Maïs', 'Courgette', 'Concombre', 'Thon', 'Figue', 'Pêche', 'Prune', 'Mirabelle', 'Melon', 'Mûre'],
    ['Tomate', 'Cèpe', 'Potiron', 'Haricot coco', 'Poivron', 'Maquereau', 'Figue', 'Raisin', 'Prune', 'Poire', 'Noix', 'Mûre'],
    ['Potiron', 'Butternut', 'Carotte', 'Cèpe', 'Girolle', 'Céleri', 'Châtaigne', 'Saint-Jacques', 'Coing', 'Pomme', 'Poire', 'Raisin', 'Noix'],
    ['Topinambour', 'Courge', 'Champignons', 'Chou', 'Céleri-rave', 'Châtaigne', 'Saint-Jacques', 'Huître', 'Langoustine', 'Coing', 'Poire', 'Cassis', 'Truffe noire'],
    ['Saint-Jacques', 'Huître', 'Topinambour', 'Panais', 'Endive', 'Poireau', 'Céleri-rave', 'Chou', 'Châtaigne', 'Clémentine', 'Mandarine', 'Truite', 'Truffe noire']
  ];
  /* un exemple de menu par mois : [nom, photo d'illustration] pour l'entrée, le plat, le dessert */
  var MENUS = [
    [['Céleri, carotte et panais en rubans, vinaigrette noisette', 'assiette-01'], ['Volaille fermière, champignons, jus corsé', 'dessus-01'], ['Brioche roulée, chocolat noir, orange', 'assiette-05']],
    [['Truite crue, crème fumée, poireau', 'dessus-11'], ['Canard, chou-fleur, orange sanguine', 'dessus-05'], ['Meringue, crème vanille, pamplemousse', 'dessus-07']],
    [['Langoustines, épinards, écume de radis', 'dessus-02'], ['Bœuf, carottes fanes, chou-fleur rôti', 'dessus-03'], ['Panna cotta, rhubarbe pochée', 'dessert-04']],
    [['Coques, petits pois, oignons nouveaux', 'dessus-08'], ['Maquereau, velouté d’asperge, ail des ours', 'dessus-09'], ['Première fraise, rhubarbe, verveine', 'assiette-04']],
    [['Fromage frais, fèves, menthe, huile d’olive', 'dessus-04'], ['Bœuf, asperges vertes, jus corsé', 'dessus-03'], ['Fraises rôties, cerises, sorbet', 'dessert-02']],
    [['Thon cru, concombre, sésame noir', 'dessus-10'], ['Bœuf grillé, haricots verts, courgette', 'dessus-03'], ['Fraises, framboises, crème légère', 'dessert-03']],
    [['Tomates anciennes, feta, pain grillé', 'dessus-06'], ['Sardine, velouté de courgette, basilic', 'dessus-09'], ['Sorbet citron, abricot rôti', 'dessert-01']],
    [['Thon cru, pêche blanche, concombre', 'dessus-10'], ['Volaille, maïs grillé, poivron', 'dessus-01'], ['Pavlova, mûres, romarin', 'dessert-05']],
    [['Tomates, figues, feta, huile d’olive', 'dessus-06'], ['Volaille, cèpes, jus corsé', 'dessus-01'], ['Figues rôties, sucre glace', 'assiette-02']],
    [['Butternut et carotte en rubans, noix', 'assiette-01'], ['Canard, coing, céleri', 'dessus-05'], ['Raisin rôti, poire, sorbet', 'dessert-02']],
    [['Langoustines, topinambour, écume', 'dessus-02'], ['Volaille, champignons, châtaigne', 'dessus-01'], ['Panna cotta, coing, cassis', 'dessert-04']],
    [['Truite crue, clémentine, aneth', 'dessus-11'], ['Canard, céleri-rave, jus corsé', 'dessus-05'], ['Meringue, crème vanille, clémentine', 'dessus-07']]
  ];
  var COURS = ['Entrée', 'Plat', 'Dessert'];
  var SAISON_PH = ['produit-08', 'produit-01', 'produit-02', 'produit-06'];
  var SAISON_TXT = [
    'L’hiver : la mer, les racines, les agrumes. Les cuissons longues et les assiettes qui réchauffent.',
    'Le printemps : les premières asperges, les petits pois, les herbes. Tout redevient vert et croquant.',
    'L’été : la tomate, les fruits à noyau, les poissons grillés. Peu de cuisson, beaucoup de goût.',
    'L’automne : les courges, les champignons, le gibier de plume. La carte prend de la profondeur.'
  ];
  function racine(p) { return p.toLowerCase().split(/[ -]/)[0].replace(/s$/, ''); }
  function enAvant(m) {
    var txt = MENUS[m].map(function (x) { return x[0]; }).join(' ').toLowerCase();
    return MARCHE[m].filter(function (p) { var r = racine(p); return r.length > 2 && txt.indexOf(r) >= 0; });
  }

  /* la carte de la fiche, si le restaurant l'a donnée ; sinon une carte d'exemple tirée des mois voisins */
  var CARTE = F.carte || null;
  function carteExemple() {
    var l = [[], [], []];
    [-1, 0, 1].forEach(function (d) { var m = (NOW.mois + d + 12) % 12; MENUS[m].forEach(function (x, i) { if (l[i].indexOf(x[0]) < 0) l[i].push(x[0]); }); });
    return l.map(function (r) { return r.map(function (n) { return { n: n, prix: '' }; }); });
  }
  var LA_CARTE = CARTE ? ['entrees', 'plats', 'desserts'].map(function (k) { return (CARTE[k] || []).map(function (x) { return { n: x.nom || x.n, prix: x.prix || '' }; }); }) : carteExemple();

  /* ---------------- les titres qui se composent, lettre à lettre ---------------- */
  var NC = 0;
  function lettres(txt) {
    var n = String(txt).replace(/ /g, '').length, i = 0;
    var pas = Math.max(12, Math.min(36, 820 / Math.max(1, n)));
    var b = NC; NC += 23;
    return String(txt).split(' ').map(function (m) {
      return '<span class="mot">' + Array.prototype.map.call(m, function (c) {
        var d = Math.max(0, Math.round((i + (alea(i + b) - 0.5) * 3.2) * pas)); i++;
        return '<span class="l" style="--d:' + d + 'ms">' + e(c) + '</span>';
      }).join('') + '</span>';
    }).join(' ');
  }
  function compo(txt, tag, cls, plus) {
    tag = tag || 'h2';
    return '<' + tag + ' class="compo ' + (cls || '') + '" aria-label="' + e(txt) + '" data-rv' + (plus || '') + '><span class="cp" aria-hidden="true">' + lettres(txt) + '</span></' + tag + '>';
  }
  /* recompose un titre avec un autre texte (changement de mois, page de transition) */
  function recomposer(el, txt) {
    el.setAttribute('aria-label', txt);
    var cp = $('.cp', el);
    el.classList.remove('vu');
    cp.innerHTML = lettres(txt);
    void el.offsetWidth;
    requestAnimationFrame(function () { el.classList.add('vu'); });
  }

  /* ---------------- les photos en bandes ---------------- */
  function bandes(k, alt, o) {
    o = o || {};
    var n = o.n || 6, s = '';
    for (var i = 0; i < n; i++) s += '<span class="b" style="--k:' + i + '"' + (i ? ' aria-hidden="true"' : '') + '>' + img(k, i ? '' : alt, o.tailles || '60vw', '', o.tot) + '</span>';
    return '<figure class="bandes ' + (o.cls || '') + '" style="--n:' + n + '" data-bandes' + (o.auto ? ' data-auto' : '') + '><div class="b-int">' + s + '</div>' +
      (o.leg ? '<figcaption>' + o.leg + '</figcaption>' : '') + '</figure>';
  }
  function legIllu(k) { return estPro(k) ? '' : 'Photo d’illustration'; }

  /* ---------------- l'assiette qui pivote ---------------- */
  function assiette(k, cls, alt) {
    var c = CER[k] || [0.5, 0.5, 0.3, 0.667];
    return '<div class="assiette ' + (cls || '') + '" data-tourne data-rv><div class="vire"><div class="tourne">' +
      '<img src="../_commun/photos/' + k + '.webp" alt="' + e(alt || 'Une assiette vue du dessus') + '" decoding="async" style="--cx:' + c[0] + ';--cy:' + c[1] + ';--rw:' + c[2] + ';--ar:' + c[3] + '">' +
      '</div></div></div>';
  }

  /* ---------------- les pages ---------------- */
  var PAGES = [['accueil', 'Accueil'], ['menu', 'Le menu'], ['maison', 'La maison'], ['reserver', 'Réserver'], ['venir', 'Venir']];
  var PHRASES = ['Le produit, la saison, le geste.', 'Peu de choses, mais justes.', 'La saison décide de la carte.'];
  var PHRASE = PHRASES[SEMENCE % PHRASES.length];
  var DESCR = F.description || 'Une cuisine d’aujourd’hui, construite autour du produit et de la saison : une carte courte, qui bouge avec le marché, et des assiettes nettes où chaque élément a sa raison d’être.';
  var PRESTA = { terrasse: 'Terrasse', emporter: 'À emporter', groupes: 'Groupes', privatisation: 'Privatisation', 'fait-maison': 'Fait maison' };
  var MOIS_ACT = NOW.mois;

  function boutons(cls) {
    return '<div class="actions ' + (cls || '') + '"><a class="bt plein" href="#reserver">Réserver une table</a>' +
      (TEL ? '<a class="bt ligne" href="tel:' + telLien(TEL) + '">' + nbsp(TEL) + '</a>' : '<a class="bt ligne" href="#menu">Le menu du moment</a>') + '</div>';
  }
  function surTitre() { return '<p class="sur" data-rv><span>' + e(METIER) + '</span>' + (VILLE ? ' à ' + e(VILLE) : '') + '</p>'; }
  function nomH1() { return compo(NOM, 'h1', 'nom', ' data-fit'); }
  /* l'assiette de l'accueil est le plat du mois (sa légende dit ce qu'elle montre) */
  var PLAT_MOIS = MENUS[NOW.mois][1];
  var ASS = CER[PLAT_MOIS[1]] ? PLAT_MOIS[1] : PH.assiette;
  function legendeMoment() {
    return '<a class="legende" href="#menu" data-rv><span>Le plat de ' + MOIS[NOW.mois] + '</span>' + e(ASS === PLAT_MOIS[1] ? PLAT_MOIS[0] : MENUS[NOW.mois].map(function (x) { return x[0]; }).join(' / ')) + '</a>';
  }

  function heros() {
    var h = '<section class="heros heros-' + DISP + '" aria-label="' + e(NOM) + '">';
    if (DISP === 'b') {
      h += bandes(PH.heros, 'Photo de ' + NOM, { cls: 'h-photo', auto: true, n: 7, tailles: '100vw', tot: true }) +
        '<div class="h-bas">' + nomH1() + '<div class="h-info">' + surTitre() + etatHtml() + boutons() + '</div></div>';
    } else if (DISP === 'c') {
      h += '<div class="h-haut">' + surTitre() + etatHtml() + '</div>' + nomH1() +
        '<div class="h-planche">' + bandes(PH.heros, 'Photo de ' + NOM, { cls: 'p1', auto: true, n: 5, tailles: '40vw', tot: true }) +
        '<div class="p2">' + assiette(ASS, 'petite', PLAT_MOIS[0]) + '</div>' +
        bandes(PH.heros2, '', { cls: 'p3', auto: true, n: 4, tailles: '25vw', tot: true }) +
        '<div class="p4">' + boutons('pile') + legendeMoment() + '</div></div>';
    } else {
      var vis = PRO.length ? bandes(PH.heros, 'Photo de ' + NOM, { cls: 'h-pro', auto: true, n: 6, tailles: '45vw', tot: true }) : assiette(ASS, 'grande', PLAT_MOIS[0]);
      h += '<div class="h-txt">' + surTitre() + nomH1() + etatHtml() + boutons() + '</div><div class="h-vis">' + vis + legendeMoment() + '</div>';
    }
    return h + '</section>';
  }

  function murPro() {
    if (PRO.length < 3) return '';
    return '<section class="bloc mur-pro"><div class="bloc-tete"><p class="etiq">En photos</p>' + compo('Chez ' + NOM, 'h2', 'grand') + '</div>' +
      '<div class="mur" data-mur>' + PRO.map(function (p, i) { return '<figure data-r="' + (p.l / p.h).toFixed(3) + '" data-rv>' + img(p, 'Photo de ' + NOM + ' ' + (i + 1), '40vw') + '</figure>'; }).join('') + '</div></section>';
  }

  /* le menu du moment : un bloc partagé par l'accueil et la page « Le menu » */
  function moment(avecMois) {
    var m = MOIS_ACT, mn = MENUS[m], av = enAvant(m);
    var mois = '';
    if (avecMois) {
      mois = '<div class="mois-liste" role="group" aria-label="Choisir un mois">' + MOIS_C.map(function (x, i) {
        return '<button type="button" class="mois-bt' + (i === m ? ' choisi' : '') + (i === NOW.mois ? ' ce-mois' : '') + '" data-mois="' + i + '" aria-pressed="' + (i === m) + '">' + x + (i === NOW.mois ? '<small>ce mois-ci</small>' : '') + '</button>';
      }).join('') + '</div>';
    }
    return '<section class="bloc moment' + (avecMois ? ' avec-mois' : '') + '" data-moment data-m="' + m + '" data-s="0">' +
      '<div class="mo-tete">' + (avecMois ? '' : '<p class="etiq">Le menu du moment</p>') + compo(maj(MOIS[m]), 'h2', 'geant mois') +
      '<p class="marche" data-rv><span class="m-titre">Au marché</span> <span class="m-liste">' + marcheHtml(m, av) + '</span></p></div>' + mois +
      '<div class="mo-corps"><ol class="services">' + mn.map(function (x, i) {
        return '<li><button type="button" class="cours' + (i === 0 ? ' choisi' : '') + '" data-s="' + i + '" aria-pressed="' + (i === 0) + '"><span class="c-et">' + COURS[i] + '</span><span class="c-nom">' + e(x[0]) + '</span><span class="c-prix" aria-label="votre prix">€</span></button></li>';
      }).join('') + '</ol>' +
      bandes(mn[0][1], mn[0][0], { cls: 'mo-photo', n: 6, tailles: '50vw', leg: 'Photo d’illustration' }) + '</div>' +
      '<p class="note" data-rv>Exemple de menu, composé avec les produits de ' + MOIS[m] + '. <b>Ici, votre menu et vos prix.</b>' + (avecMois ? '' : ' <a href="#menu">Voir le menu</a>') + '</p></section>';
  }
  function marcheHtml(m, av) { return MARCHE[m].map(function (p) { return '<span' + (av.indexOf(p) >= 0 ? ' class="av"' : '') + '>' + e(p) + '</span>'; }).join(', '); }

  function pageAccueil() {
    var s = heros() + murPro();
    s += '<section class="bloc manifeste"><p class="etiq">La cuisine</p>' + compo(PHRASE, 'h2', 'geant') +
      '<div class="ma-grille">' + bandes(PH.cuisine, 'En cuisine', { cls: 'ma-photo', n: 6, tailles: '55vw', leg: legIllu(PH.cuisine) }) +
      '<div class="ma-txt" data-rv><p class="chapo">' + nbsp(DESCR) + '</p>' +
      '<p>Le midi, on vient pour le menu du jour. Le soir, on prend le temps : la carte, un verre de vin, une table où l’on s’entend parler.</p>' +
      '<a class="lien" href="#maison">La maison</a></div></div></section>';
    s += moment(false);
    s += '<section class="saison">' + bandes(SAISON_PH[SAISON], 'Des produits de saison', { cls: 'pleine', n: 8, tailles: '100vw' }) +
      '<div class="sa-leg"><p class="etiq">La saison</p>' + compo('La saison décide.', 'h2', 'grand') + '<p data-rv>' + e(SAISON_TXT[SAISON]) + '</p></div></section>';
    s += '<section class="bloc salle">' + bandes(PH.salle, 'La salle', { cls: 'sa-photo', n: 5, tailles: '55vw', leg: legIllu(PH.salle) }) +
      '<div class="sa-txt"><p class="etiq">La salle</p>' + compo('Une table, et le temps qu’il faut.', 'h2', 'grand') +
      '<p data-rv>Une salle claire, des tables bien espacées, un service attentif sans cérémonie. On vient à deux, entre amis, ou pour un repas d’affaires qui ne traîne pas.</p>' +
      (PREST.length ? '<ul class="presta" data-rv>' + PREST.map(function (p) { return '<li>' + PRESTA[p] + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      bandes(PH.detail, 'Sur la table', { cls: 'sa-detail', n: 4, tailles: '30vw' }) + '</section>';
    s += sectionServices();
    s += sectionAppel();
    return s;
  }

  function joursDe(sv) {
    if (!HOR) return null;
    var l = [];
    HOR.forEach(function (r, j) { if (r.some(function (x) { return service(x) === sv; })) l.push(j); });
    if (!l.length) return '';
    if (l.length === 7) return 'tous les jours';
    var suite = l.every(function (x, i) { return i === 0 || x === l[i - 1] + 1; });
    return suite && l.length > 2 ? 'du ' + JOURS[l[0]] + ' au ' + JOURS[l[l.length - 1]] : l.map(function (x) { return JOURS[x]; }).join(', ');
  }
  function heuresDe(sv) {
    if (!HOR) return null;
    var vus = [];
    HOR.forEach(function (l) { l.forEach(function (x) { if (service(x) === sv && vus.indexOf(plage(x)) < 0) vus.push(plage(x)); }); });
    return vus;
  }
  function sectionServices() {
    function bloc(sv, mot, txt, photo) {
      var hs = heuresDe(sv), js = joursDe(sv);
      var heures = hs === null ? '<p class="sj-h vide">Ici, vos horaires du ' + sv + '</p>' :
        (hs.length ? '<p class="sj-h">' + hs.map(nbsp).join('<br>') + '</p><p class="sj-j">' + e(maj(js)) + '</p>' : '<p class="sj-h">Pas de service le ' + sv + '</p>');
      return '<div class="sj sj-' + sv + '">' + compo(mot, 'h2', 'geant') + heures + '<p class="sj-t" data-rv>' + txt + '</p>' +
        bandes(photo, mot, { cls: 'sj-photo', n: 4, tailles: '40vw' }) + '</div>';
    }
    return '<section class="bloc services-jour inverse"><div class="sj-tete"><p class="etiq">Les services</p>' + etatHtml('clair') + '</div>' +
      bloc('midi', 'Le midi', 'Un menu court, servi à l’heure : entrée et plat, ou plat et dessert, et l’après-midi peut reprendre.', PH.midi) +
      bloc('soir', 'Le soir', 'La carte entière, des accords avec les vins, et le temps de rester à table.', PH.soir) + '</section>';
  }
  function prochainsJours(n) {
    var l = [];
    for (var i = 0; i < 21 && l.length < n; i++) { var d = jourPlus(i); if (ouvertLe(d.j)) l.push(d); }
    return l;
  }
  function nomJour(d) { return d.n === 0 ? 'Aujourd’hui' : d.n === 1 ? 'Demain' : maj(JOURS[d.j]) + ' ' + d.jour; }
  function sectionAppel() {
    var js = prochainsJours(3);
    return '<section class="bloc appel"><p class="etiq">Une table ?</p>' + compo('Réserver', 'h2', 'enorme', ' data-fitl') +
      '<div class="ap-bas"><p data-rv>Touchez un jour, la demande part ensuite ' + (MOBILE ? 'par SMS ou par un appel' : 'par un appel') + '.</p>' +
      '<div class="ap-jours" data-rv>' + js.map(function (d) { return '<a href="#reserver" data-jour="' + d.n + '">' + nomJour(d) + '</a>'; }).join('') + '</div></div></section>';
  }

  /* ---------------- page : Le menu ---------------- */
  function tetePage(etiq, titre, chapo) {
    return '<section class="tete-page"><p class="etiq">' + etiq + '</p>' + compo(titre, 'h1', 'titre-page') + (chapo ? '<p class="chapo" data-rv>' + chapo + '</p>' : '') + '</section>';
  }
  function pageMenu() {
    var s = tetePage('Le menu', 'La saison dans l’assiette', 'Entrée, plat, dessert : un exemple de menu composé avec le marché du mois. Changez de mois pour voir la carte suivre la saison.');
    s += moment(true);
    var rub = ['Entrées', 'Plats', 'Desserts'];
    s += '<section class="bloc carte"><div class="bloc-tete"><p class="etiq">' + (CARTE ? 'La carte' : 'La carte, en exemple') + '</p>' + compo('La carte', 'h2', 'grand') +
      (CARTE ? '' : '<p class="chapo" data-rv>Ici, votre carte et vos prix. En attendant, quelques assiettes de saison pour donner le ton.</p>') + '</div>' +
      '<div class="ca-cols">' + LA_CARTE.map(function (l, i) {
        return '<div class="ca-col" data-rv><h3>' + rub[i] + '</h3><ul>' + l.map(function (x) {
          return '<li><span class="ca-n">' + e(x.n) + '</span><span class="ca-p' + (x.prix ? '' : ' vide') + '">' + (x.prix ? nbsp(x.prix + ' €') : '€') + '</span></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div></section>';
    s += '<section class="bloc vins">' + bandes(PH.vin, 'Un verre de vin', { cls: 'vi-photo', n: 5, tailles: '45vw', leg: legIllu(PH.vin) }) +
      '<div class="vi-txt"><p class="etiq">À boire</p>' + compo('Le vin', 'h2', 'grand') +
      '<p data-rv>Une carte courte, qui suit les assiettes : des vignerons, des vins vivants, quelques bouteilles pour les grandes occasions, et de quoi boire sans alcool.</p>' +
      '<ul class="lignes" data-rv><li><span>Au verre</span><i>vos vins ici</i></li><li><span>À la bouteille</span><i>vos vins ici</i></li><li><span>Sans alcool</span><i>jus, infusions, limonades</i></li><li><span>Le café</span><i>votre torréfacteur ici</i></li></ul></div></section>';
    s += '<p class="allergenes" data-rv>La liste des allergènes présents dans chaque plat est disponible sur demande. Une allergie, un régime : dites-le en réservant.</p>';
    return s;
  }

  /* ---------------- page : La maison ---------------- */
  function pageMaison() {
    var s = tetePage('La maison', NOM, 'Une cuisine, une salle, et les gens qui font pousser, pêcher, élever ce qui arrive dans l’assiette.');
    s += '<section class="bloc en-cuisine">' + assiette(PH.assiette2, 'moyenne') +
      '<div class="ec-txt"><p class="etiq">En cuisine</p>' + compo('Tout part du produit.', 'h2', 'grand') +
      '<p data-rv>' + nbsp(DESCR) + '</p><p data-rv>Ici, quelques mots sur le chef et son équipe : d’où ils viennent, ce qu’ils aiment cuisiner, ce qui les fait courir au marché.</p></div></section>';
    s += '<section class="bloc geste"><div class="bloc-tete"><p class="etiq">Le geste</p>' + compo('Précis, jamais compliqué.', 'h2', 'grand') + '</div>' +
      '<div class="ge-grille">' + bandes(PH['geste-a'], 'Le dressage', { cls: 'g1', n: 4, tailles: '35vw' }) + bandes(PH['geste-b'], 'En cuisine', { cls: 'g2', n: 6, tailles: '50vw' }) +
      bandes(PH['geste-c'], 'La découpe', { cls: 'g3', n: 3, tailles: '25vw' }) +
      '<p class="ge-t" data-rv>On taille, on assaisonne, on goûte, on dresse. La cuisine est ouverte sur la salle ou cachée derrière le passe, mais rien n’y est fait à la chaîne.</p></div></section>';
    var PROD = [['Le maraîcher', 'Légumes et herbes'], ['Le pêcheur', 'Poissons et coquillages'], ['L’éleveur', 'Viandes et volailles'], ['Le fromager', 'Fromages affinés'], ['Le vigneron', 'Vins et cidres']];
    s += '<section class="bloc producteurs"><div class="pr-txt"><p class="etiq">Les producteurs</p>' + compo('Ceux qui nous livrent.', 'h2', 'grand') +
      '<ul class="pr-liste">' + PROD.map(function (p) { return '<li data-rv><b>' + p[0] + '</b><span>' + p[1] + '</span><i>Ici, son nom et son village</i></li>'; }).join('') + '</ul></div>' +
      '<div class="pr-photos">' + bandes(PH['produit-a'], 'Du marché', { cls: 'pa', n: 4, tailles: '30vw' }) + bandes(PH['produit-b'], 'De saison', { cls: 'pb', n: 4, tailles: '30vw' }) + '</div></section>';
    s += '<section class="bloc salle-m">' + bandes(PH.salle2, 'La salle', { cls: 'sm-photo', n: 6, tailles: '60vw', leg: legIllu(PH.salle2) }) +
      '<div class="sm-txt"><p class="etiq">La salle</p>' + compo('Bois, verre, lumière du jour.', 'h2', 'grand') +
      '<p data-rv>Ici, votre salle en quelques mots : le nombre de couverts, la lumière, la terrasse aux beaux jours, la table qu’on demande toujours.</p>' +
      '<ul class="presta" data-rv>' + (PREST.length ? PREST.map(function (p) { return '<li>' + PRESTA[p] + '</li>'; }).join('') : '<li class="vide">Terrasse ?</li><li class="vide">Groupes ?</li><li class="vide">Privatisation ?</li>') + '</ul></div></section>';
    var mur = PRO.length >= 3 ? [] : (F.mur || []).map(function (k) { return { k: k, r: F.dim && F.dim[k] ? F.dim[k][0] / F.dim[k][1] : 1.5 }; });
    if (mur.length) {
      s += '<section class="bloc mur-maison"><div class="bloc-tete"><p class="etiq">En images</p>' + compo(PRO.length ? 'Chez ' + NOM : 'Quelques assiettes.', 'h2', 'grand') + '</div>' +
        '<div class="mur" data-mur>' + mur.map(function (x, i) { return '<figure data-r="' + x.r.toFixed(3) + '" data-rv>' + img(x.k, 'Photo ' + (i + 1), '35vw') + '</figure>'; }).join('') + '</div>' +
        (PRO.length ? '' : '<p class="note">Photos d’illustration, à remplacer par les vôtres.</p>') + '</section>';
    }
    return s;
  }

  /* ---------------- page : Réserver ---------------- */
  function pageReserver() {
    var jours = [];
    for (var i = 0; i < 14; i++) jours.push(jourPlus(i));
    var s = tetePage('Réserver', 'Une table pour vous', 'Choisissez le jour, le service et le nombre de couverts, puis envoyez la demande ' + (MOBILE ? 'par SMS ou par un appel' : 'par un appel') + '. Le restaurant vous confirme.');
    s += '<section class="bloc resa" data-resa><div class="re-form">' +
      '<fieldset class="re-champ"><legend>Le jour</legend><div class="re-jours">' + jours.map(function (d) {
        var ok = ouvertLe(d.j);
        return '<button type="button" class="jour' + (ok ? '' : ' ferme') + '" data-n="' + d.n + '"' + (ok ? '' : ' disabled aria-label="' + maj(JOURS[d.j]) + ' ' + d.jour + ', fermé"') + ' aria-pressed="false">' +
          '<span class="j-n">' + JOURS_C[d.j] + '</span><b>' + d.jour + '</b><span class="j-m">' + (d.n === 0 ? 'auj.' : d.n === 1 ? 'demain' : MOIS_C[d.mois].toLowerCase()) + '</span></button>';
      }).join('') + '</div></fieldset>' +
      '<fieldset class="re-champ"><legend>Le service</legend><div class="re-services"></div></fieldset>' +
      '<fieldset class="re-champ"><legend>Les couverts</legend><div class="re-couverts">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
        return '<button type="button" class="couv' + (n === 2 ? ' choisi' : '') + '" data-c="' + n + '" aria-pressed="' + (n === 2) + '">' + n + '</button>';
      }).join('') + '<button type="button" class="couv plus" data-c="9" aria-pressed="false">9 et +</button></div><p class="re-plus" hidden>Au-delà de 8, un coup de fil est plus sûr : on vous prépare la bonne table.</p></fieldset>' +
      '<div class="re-champ re-nom"><label for="re-nom">À quel nom</label><input id="re-nom" type="text" autocomplete="family-name" placeholder="Votre nom"></div>' +
      '<div class="re-champ re-mot"><label for="re-mot">Un mot <small>(facultatif)</small></label><textarea id="re-mot" rows="2" placeholder="Une allergie, un anniversaire, une chaise haute..."></textarea></div>' +
      '</div><aside class="re-bon" aria-live="polite"><p class="etiq">Votre demande</p><p class="re-phrase"></p><div class="re-envoi"></div>' +
      '<p class="re-note">Rien ne part tout seul : votre téléphone ouvre le message, vous l’envoyez. La table est réservée quand le restaurant vous répond.</p></aside></section>';
    s += '<section class="bloc resa-photo">' + bandes(PH.resa, 'La table', { cls: 'rp', n: 7, tailles: '100vw' }) + '</section>';
    return s;
  }

  /* ---------------- page : Venir ---------------- */
  function pageVenir() {
    var adr = F.adresse || '';
    var lignes = JOURS.map(function (j, i) {
      var h = HOR ? (HOR[i].length ? HOR[i].map(plage).map(nbsp).join('<br>') : 'Fermé') : '<i>à remplir</i>';
      return '<li class="' + (i === NOW.j ? 'auj' : '') + (HOR && !HOR[i].length ? ' ferme' : '') + '"><span>' + maj(j) + (i === NOW.j ? ' <small>aujourd’hui</small>' : '') + '</span><b>' + h + '</b></li>';
    }).join('');
    var s = tetePage('Venir', 'Nous trouver', null);
    s += '<section class="bloc venir"><div class="ve-adr"><p class="etiq">L’adresse</p>' +
      (adr ? compo(adr.replace(/,\s*\d{5}.*/, ''), 'p', 'adresse') + '<p class="ve-ville" data-rv>' + e(adr.indexOf(',') > 0 ? adr.slice(adr.indexOf(',') + 1).trim() : VILLE) + '</p>' +
        '<a class="bt ligne" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(adr) + '" target="_blank" rel="noopener">Ouvrir le plan</a>'
        : compo('Ici, votre adresse', 'p', 'adresse vide') + '<p class="ve-ville" data-rv>' + e(VILLE) + (F.dans ? ', ' + e(F.dans) : '') + '</p>') +
      etatHtml() +
      '<ul class="ve-contact" data-rv>' + (TEL ? '<li><span>Téléphone</span><a href="tel:' + telLien(TEL) + '">' + nbsp(TEL) + '</a></li>' : '<li><span>Téléphone</span><i>ici, votre numéro</i></li>') +
      (MOBILE && FIXE_TEL ? '<li><span>Fixe</span><a href="tel:' + telLien(FIXE_TEL) + '">' + nbsp(FIXE_TEL) + '</a></li>' : '') +
      (F.mail ? '<li><span>Mail</span><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') +
      (F.instagram ? '<li><span>Instagram</span><a href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">@' + e(F.instagram) + '</a></li>' : '') +
      (F.facebook ? '<li><span>Facebook</span><a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">' + e(F.facebook) + '</a></li>' : '') + '</ul></div>' +
      '<div class="ve-hor"><p class="etiq">Les horaires</p><ul class="horaires" data-rv>' + lignes + '</ul></div></section>';
    s += '<section class="bloc venir-photo">' + bandes(PH.venir, 'Devant ' + NOM, { cls: 'vp', n: 6, tailles: '100vw', leg: legIllu(PH.venir) }) + '</section>';
    return s;
  }

  /* ---------------- le pied de page ---------------- */
  function pied() {
    var sugg = ['La carte des vins', 'Le chef et l’équipe', 'Nos producteurs', 'Les menus de groupe', 'Les soirées accords', 'Bons cadeaux'];
    var hj = HOR ? (HOR[NOW.j].length ? 'Aujourd’hui : ' + HOR[NOW.j].map(plage).join(' et ') : 'Fermé aujourd’hui') : 'Ici, vos horaires';
    return '<footer class="pied"><div class="pi-nom">' + compo(NOM, 'p', 'nom-pied', ' data-fitl') + '</div>' +
      '<div class="pi-grille"><div><p class="etiq">' + e(LIGNE) + '</p><p>' + (F.adresse ? e(F.adresse) : 'Ici, votre adresse') + '</p><p>' + nbsp(hj) + '</p></div>' +
      '<div><p class="etiq">Contact</p>' + (TEL ? '<p><a href="tel:' + telLien(TEL) + '">' + nbsp(TEL) + '</a></p>' : '<p>Ici, votre numéro</p>') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
      '<p><a class="bt plein petit" href="#reserver">Réserver</a></p></div>' +
      '<nav aria-label="Pages du site"><p class="etiq">Le site</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></nav>' +
      '<div><p class="etiq">Et d’autres pages</p><p class="pi-sugg">Ce site peut avoir autant de pages que vous voulez : ' + sugg.map(e).join(', ') + '...</p></div></div>' +
      '<div class="pi-bas"><p class="credits">Photos d’illustration, à remplacer par les vôtres' + (F.credits ? ' : ' + F.credits.map(e).join(', ') + ' (Pexels)' : '') + '.</p>' +
      '<p class="apercu">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<a class="kz-bas" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ---------------- on écrit la page ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var contenus = { accueil: pageAccueil(), menu: pageMenu(), maison: pageMaison(), reserver: pageReserver(), venir: pageVenir() };
  var etatCourt = ST ? '<span class="etat-court ' + (ST.ouvert ? 'ouvert' : 'ferme') + '"><span class="pastille" aria-hidden="true"></span>' + ST.court + '</span>' : '';
  D.body.insertAdjacentHTML('afterbegin',
    '<a class="evitement" href="#contenu">Aller au contenu</a>' +
    '<div class="bande-apercu"><p>Aperçu préparé pour ' + e(NOM) + ' : textes, photos, couleurs, pages, tout se modifie.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete"><a class="marque" href="#accueil">' + e(NOM) + '</a><nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d">' + etatCourt + '<a class="bt plein petit" href="#reserver">Réserver</a>' +
    '<button type="button" class="bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button></div></header>' +
    '<div class="menu-tel" id="menu-tel" aria-hidden="true"><nav aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '">' + compo(p[1], 'span', 'mt') + '</a>'; }).join('') + '</nav>' +
    etatHtml() + (TEL ? '<a class="bt ligne" href="tel:' + telLien(TEL) + '">Appeler, ' + nbsp(TEL) + '</a>' : '') + '<button type="button" class="mt-fermer">Fermer</button></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '" hidden>' + contenus[p[0]] + '</div>'; }).join('') + '</main>' + pied() +
    '<div class="rideau" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<span style="--i:' + i + '"></span>'; }).join('') + '<p class="ri-mot compo"><span class="cp"></span></p></div>');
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

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    try { lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 }); } catch (x) { lenis = null; }
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function sy() { return lenis ? lenis.animatedScroll : (window.pageYOffset || 0); }

  /* ---------------- apparitions ---------------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -9% 0px', threshold: 0 }) : null;
  function surveiller(r) { $$('[data-rv]', r).forEach(function (el) { if (el.classList.contains('vu')) return; if (io && !CALME) io.observe(el); else el.classList.add('vu'); }); }

  /* ---------------- bandes et assiettes : une seule boucle, sans lecture de mise en page au défilement ---------------- */
  var BANDES = [], TOURNE = [];
  var ioB = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { var o = x.target._b || x.target._t; if (o) o.actif = x.isIntersecting; if (x.target._t) x.target.classList.toggle('joue', x.isIntersecting); });
  }, { rootMargin: '10% 0px 10% 0px' }) : null;
  function enregistrer(r) {
    $$('[data-bandes]', r).forEach(function (f) {
      if (f._b) return;
      var o = { el: f, bs: $$('.b', f), amp: [], auto: f.hasAttribute('data-auto'), p: -1, top: 0, h: 0, actif: !ioB, t0: 0 };
      o.bs.forEach(function (b, k) { o.amp.push((k % 2 ? 1 : -1) * (22 + 16 * alea(k * 7 + o.bs.length))); });
      f._b = o; BANDES.push(o); if (ioB) ioB.observe(f);
    });
    $$('[data-tourne]', r).forEach(function (t) {
      if (t._t) return;
      var o = { el: t, v: $('.vire', t), top: 0, h: 0, actif: !ioB, r: -1 };
      t._t = o; TOURNE.push(o); if (ioB) ioB.observe(t); else t.classList.add('joue');
    });
  }
  var VH = window.innerHeight, DOC = 1;
  function mesurer() {
    VH = window.innerHeight; DOC = D.documentElement.scrollHeight;
    var s = window.pageYOffset || 0;
    BANDES.concat(TOURNE).forEach(function (o) {
      if (!o.el.offsetParent) { o.top = -1e6; return; }
      var r = o.el.getBoundingClientRect(); o.top = r.top + s; o.h = r.height;
    });
  }
  function avancement(o, y) {
    if (FIXE) return 1;
    var t = o.top - y, fin = o.top - Math.max(0, DOC - VH);
    var den = Math.max(60, Math.min(VH * 0.34, VH - fin)); /* 10/12 : en place dès que la bande est bien entrée (un tiers d écran), plus à mi-écran */
    return (VH - t) / den;
  }
  function boucle(now) {
    if (lenis) lenis.raf(now);
    var y = sy();
    for (var i = 0; i < BANDES.length; i++) {
      var o = BANDES[i];
      if (!o.actif && !o.swap) continue;
      var p = o.auto ? (o.t0 ? ease((now - o.t0) / 1500) : 0) : ease(avancement(o, y));
      if (o.auto && FIXE && o.t0) p = 1;
      if (o.swap) {
        var dt = now - o.swap.t0;
        if (dt < 380) p = Math.min(p, 1 - ease(dt / 380));
        else { if (!o.swap.fait) { o.swap.fait = true; o.swap.cb(); } p = Math.min(p, ease((dt - 380) / 900)); if (dt > 1300) o.swap = null; }
      }
      if (Math.abs(p - o.p) < 0.0008) continue;
      o.p = p;
      for (var k = 0; k < o.bs.length; k++) o.bs[k].style.transform = p >= 0.999 ? '' : 'translate3d(0,' + (o.amp[k] * (1 - p)).toFixed(2) + '%,0)';
    }
    for (var j = 0; j < TOURNE.length; j++) {
      var t = TOURNE[j];
      if (!t.actif) continue;
      var r = FIXE ? 0 : ((y - t.top) * 0.05) % 360;
      if (Math.abs(r - t.r) < 0.02) continue;
      t.r = r; t.v.style.transform = 'rotate(' + r.toFixed(2) + 'deg)';
    }
    requestAnimationFrame(boucle);
  }

  /* ---------------- le nom à la bonne taille (au chargement et au redimensionnement, jamais au défilement) ---------------- */
  function ajuster() {
    var petit = window.innerWidth < 760;
    $$('[data-fit]').forEach(function (el) {
      if (!el.offsetParent) return;
      var haut = window.innerHeight * (petit ? 0.34 : { a: 0.5, b: 0.3, c: 0.36 }[DISP]);
      var max = petit ? 96 : { a: 230, b: 260, c: 320 }[DISP], min = 28, lo = min, hi = max;
      for (var i = 0; i < 14; i++) {
        var m = (lo + hi) / 2; el.style.fontSize = m + 'px';
        if (el.scrollWidth <= el.clientWidth + 1 && el.offsetHeight <= haut) lo = m; else hi = m;
      }
      el.style.fontSize = lo + 'px';
    });
    $$('[data-fitl]').forEach(function (el) {
      if (!el.offsetParent) return;
      var cp = $('.cp', el); el.style.fontSize = '100px';
      var w = cp.scrollWidth || cp.offsetWidth;
      if (w) el.style.fontSize = Math.min(window.innerWidth * 0.42, 100 * el.clientWidth / w * 0.99, window.innerWidth < 760 ? 72 : 1e4) + 'px'; /* 10/12 : plus de « Réserver » de 125 px au téléphone */
    });
    /* garde-fou : aucun titre composé ne dépasse sa colonne */
    $$('.compo').forEach(function (el) {
      if (!el.offsetParent || el.hasAttribute('data-fit') || el.hasAttribute('data-fitl')) return;
      if (el._g) { el.style.fontSize = ''; el._g = false; }
      if (el.scrollWidth > el.clientWidth + 1) {
        var fs = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = Math.max(18, fs * el.clientWidth / el.scrollWidth * 0.98) + 'px';
        el._g = true;
      }
    });
    murs();
    mesurer();
  }

  /* mur de photos justifié */
  function murs() {
    $$('[data-mur]').forEach(function (m) {
      if (!m.offsetParent) return;
      var W = m.clientWidth, g = 12, cible = window.innerWidth < 760 ? 150 : Math.min(330, window.innerHeight * 0.42);
      var figs = $$('figure', m), ligne = [], somme = 0;
      function poser(fin) {
        var h = fin ? Math.min(cible, (W - g * (ligne.length - 1)) / somme) : (W - g * (ligne.length - 1)) / somme;
        ligne.forEach(function (f) { f.style.width = Math.floor(h * f._r) + 'px'; f.style.height = Math.round(h) + 'px'; });
        ligne = []; somme = 0;
      }
      figs.forEach(function (f) { f._r = +f.getAttribute('data-r') || 1.5; ligne.push(f); somme += f._r; if ((W - g * (ligne.length - 1)) / somme < cible) poser(); });
      if (ligne.length) poser(cible * somme + g * (ligne.length - 1) < W * 0.6);
    });
  }

  /* ---------------- le menu du moment ---------------- */
  function choisirCours(bloc, s, auto) {
    var m = +bloc.getAttribute('data-m');
    if (+bloc.getAttribute('data-s') === s && !auto) return;
    bloc.setAttribute('data-s', s);
    $$('.cours', bloc).forEach(function (b) { var ok = +b.getAttribute('data-s') === s; b.classList.toggle('choisi', ok); b.setAttribute('aria-pressed', ok); });
    changerPhoto(bloc, MENUS[m][s]);
  }
  function changerPhoto(bloc, plat) {
    var f = $('.mo-photo', bloc), o = f._b;
    var poser = function () { $$('img', f).forEach(function (im, i) { im.removeAttribute('loading'); im.srcset = '../_commun/photos/' + plat[1] + '-800.webp 800w, ../_commun/photos/' + plat[1] + '.webp 1600w'; im.src = '../_commun/photos/' + plat[1] + '-800.webp'; if (!i) im.alt = plat[0]; }); };
    if (!o || CALME) { poser(); return; }
    o.swap = { t0: performance.now(), cb: poser };
  }
  function choisirMois(bloc, m) {
    bloc.setAttribute('data-m', m);
    $$('.mois-bt', bloc).forEach(function (b) { var ok = +b.getAttribute('data-mois') === m; b.classList.toggle('choisi', ok); b.setAttribute('aria-pressed', ok); });
    recomposer($('.mois', bloc), maj(MOIS[m]));
    var av = enAvant(m), ml = $('.m-liste', bloc);
    ml.classList.remove('arrive'); ml.innerHTML = marcheHtml(m, av); void ml.offsetWidth; ml.classList.add('arrive');
    $$('.cours', bloc).forEach(function (b, i) { var n = $('.c-nom', b); n.textContent = MENUS[m][i][0]; n.classList.remove('arrive'); void n.offsetWidth; n.classList.add('arrive'); });
    var note = $('.note', bloc); if (note) note.innerHTML = 'Exemple de menu, composé avec les produits de ' + MOIS[m] + '. <b>Ici, votre menu et vos prix.</b>';
    choisirCours(bloc, +bloc.getAttribute('data-s'), true);
    setTimeout(ajuster, 60);
  }
  /* sur l'accueil, le menu passe tout seul d'un service à l'autre tant qu'on n'y a pas touché */
  var autoMoment = null;
  function lancerAuto() {
    clearInterval(autoMoment);
    if (CALME) return;
    autoMoment = setInterval(function () {
      var bloc = $('.page:not([hidden]) .moment:not(.avec-mois)');
      if (!bloc || bloc._touche || !bloc._b2) return;
      choisirCours(bloc, (+bloc.getAttribute('data-s') + 1) % 3, true);
    }, 4200);
  }
  var ioM = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) { l.forEach(function (x) { x.target._b2 = x.isIntersecting; }); }, { threshold: 0.35 }) : null;
  $$('.moment').forEach(function (b) { if (ioM) ioM.observe(b); });

  /* ---------------- réserver ---------------- */
  var RESA = { n: null, s: null, c: 2 };
  var resa = $('[data-resa]');
  function premierJourOuvert() { for (var i = 0; i < 14; i++) { var d = jourPlus(i); if (ouvertLe(d.j) && servicesPossibles(d).length) return i; } return null; }
  function servicesPossibles(d) {
    return servicesDu(d.j).filter(function (x) { return !(d.n === 0 && x.r && NOW.min > x.r[1] - 45); });
  }
  function choisirJour(n) {
    RESA.n = n;
    $$('.jour', resa).forEach(function (b) { var ok = +b.getAttribute('data-n') === n; b.classList.toggle('choisi', ok); b.setAttribute('aria-pressed', ok); });
    var d = jourPlus(n), tous = servicesDu(d.j), poss = servicesPossibles(d);
    if (!poss.some(function (x) { return x.s === RESA.s; })) RESA.s = poss.length ? poss[poss.length > 1 && NOW.min > 15 * 60 && n === 0 ? 1 : 0].s : null;
    $('.re-services', resa).innerHTML = (tous.length ? tous : [{ s: 'midi', r: null }, { s: 'soir', r: null }]).map(function (x) {
      var ok = poss.some(function (y) { return y.s === x.s; });
      return '<button type="button" class="serv' + (x.s === RESA.s ? ' choisi' : '') + '" data-s="' + x.s + '"' + (ok ? '' : ' disabled') + ' aria-pressed="' + (x.s === RESA.s) + '"><b>' + maj(x.s) + '</b><span>' + (x.r ? nbsp(plage(x.r)) : 'horaires à venir') + (ok ? '' : ', passé') + '</span></button>';
    }).join('');
    phrase();
  }
  function phrase() {
    var d = RESA.n === null ? null : jourPlus(RESA.n);
    var nom = ($('#re-nom') || {}).value || '', mot = ($('#re-mot') || {}).value || '';
    var quand = d ? (d.n === 0 ? 'aujourd’hui, ' : d.n === 1 ? 'demain, ' : '') + JOURS[d.j] + ' ' + d.jour + ' ' + MOIS[d.mois] : 'le jour de votre choix';
    var c = RESA.c > 8 ? 'plus de 8 personnes' : RESA.c + (RESA.c > 1 ? ' couverts' : ' couvert');
    var srv = RESA.s ? (RESA.s === 'midi' ? 'le midi' : 'le soir') : '';
    var txt = 'Une table pour ' + c + ', ' + quand + (srv ? ', ' + srv : '') + (nom ? ', au nom de ' + nom : '') + '.';
    $('.re-phrase', resa).innerHTML = '<span class="cp">' + e(txt) + '</span>';
    var corps = 'Bonjour, je souhaite réserver une table pour ' + (RESA.c > 8 ? 'plus de 8 personnes' : RESA.c + (RESA.c > 1 ? ' personnes' : ' personne')) + ', ' + quand + (srv ? ', ' + srv : '') + '.' + (nom ? ' Au nom de ' + nom + '.' : '') + (mot ? ' ' + mot : '') + ' Merci !';
    var env = '';
    if (MOBILE && RESA.c <= 8) env += '<a class="bt plein" href="sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(corps) + '">Envoyer par SMS</a>';
    if (TEL) env += '<a class="bt ' + (MOBILE && RESA.c <= 8 ? 'ligne' : 'plein') + '" href="tel:' + telLien(TEL) + '">Appeler, ' + nbsp(TEL) + '</a>';
    else if (F.mail) env += '<a class="bt plein" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent('Réservation') + '&body=' + encodeURIComponent(corps) + '">Envoyer par mail</a>';
    else env += '<span class="bt vide">Ici, votre numéro</span>';
    $('.re-envoi', resa).innerHTML = env;
    $('.re-plus', resa).hidden = RESA.c <= 8;
  }
  if (resa) {
    resa.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.classList.contains('jour')) choisirJour(+b.getAttribute('data-n'));
      else if (b.classList.contains('serv')) { RESA.s = b.getAttribute('data-s'); $$('.serv', resa).forEach(function (x) { var ok = x === b; x.classList.toggle('choisi', ok); x.setAttribute('aria-pressed', ok); }); phrase(); }
      else if (b.classList.contains('couv')) { RESA.c = +b.getAttribute('data-c'); $$('.couv', resa).forEach(function (x) { var ok = x === b; x.classList.toggle('choisi', ok); x.setAttribute('aria-pressed', ok); }); phrase(); }
    });
    resa.addEventListener('input', phrase);
    var p0 = premierJourOuvert();
    choisirJour(p0 === null ? 0 : p0);
  }

  /* ---------------- pages et rideau en bandes ---------------- */
  var rideau = $('.rideau'), enCours = false, PAGE = null;
  function montrer(nom) {
    PAGE = nom;
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== nom; });
    $$('.nav a, .pied nav a').forEach(function (x) { var ok = x.getAttribute('href') === '#' + nom; x.classList.toggle('ici', ok); if (ok) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    var pg = $('.page[data-page="' + nom + '"]');
    enHaut();
    ajuster();
    $$('.heros [data-rv]', pg).forEach(function (x) { x.classList.add('vu'); });
    surveiller(pg);
    var t = performance.now() + (H.classList.contains('chargement') ? 1e9 : 150);   // pendant l'ouverture, les bandes attendent son signal
    $$('[data-auto]', pg).forEach(function (f) { if (f._b) { f._b.t0 = t; f._b.p = -1; } });
    D.title = (nom === 'accueil' ? '' : PAGES.filter(function (p) { return p[0] === nom; })[0][1] + ', ') + NOM + ', ' + METIER.toLowerCase() + (VILLE ? ' à ' + VILLE : '');
  }
  function aller(nom, sans, jour) {
    if (!PAGES.some(function (p) { return p[0] === nom; })) nom = 'accueil';
    if (jour !== undefined && resa) choisirJour(+jour);
    if (nom === PAGE) { enHaut(); return; }
    if (sans || CALME || enCours) { montrer(nom); return; }
    enCours = true;
    /* 10/12 : le rideau compose le nom de la maison, plus le mot de l'onglet qu'on vient de toucher (il se répétait) */
    recomposer($('.ri-mot', rideau), NOM);
    rideau.classList.remove('ouvre'); rideau.classList.add('ferme');
    setTimeout(function () {
      montrer(nom);
      setTimeout(function () { rideau.classList.remove('ferme'); rideau.classList.add('ouvre'); enCours = false; setTimeout(function () { rideau.classList.remove('ouvre'); }, 900); }, 260);
    }, 620);
  }
  D.addEventListener('click', function (ev) {
    var c = ev.target.closest('.cours'), mb = ev.target.closest('.mois-bt');
    if (c) { var bl = c.closest('[data-moment]'); bl._touche = true; choisirCours(bl, +c.getAttribute('data-s')); return; }
    if (mb) { var bl2 = mb.closest('[data-moment]'); bl2._touche = true; choisirMois(bl2, +mb.getAttribute('data-mois')); return; }
    var l = ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href').slice(1);
    if (h === 'contenu') return;
    if (PAGES.some(function (p) { return p[0] === h; })) {
      ev.preventDefault();
      fermerMenu();
      if (location.hash !== '#' + h) history.pushState(null, '', '#' + h);
      aller(h, false, l.getAttribute('data-jour') !== null ? l.getAttribute('data-jour') : undefined);
    }
  });
  $$('.cours').forEach(function (c) {
    c.addEventListener('mouseenter', function () { var bl = c.closest('[data-moment]'); bl._touche = true; choisirCours(bl, +c.getAttribute('data-s')); });
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* le menu du téléphone */
  var menu = $('.menu-tel'), btMenu = $('.bt-menu');
  function ouvrirMenu() {
    menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true');
    $$('.mt', menu).forEach(function (m) { m.classList.remove('vu'); void m.offsetWidth; m.classList.add('vu'); });
    if (lenis) lenis.stop();
    setTimeout(function () { var a0 = $('nav a', menu); if (a0) a0.focus(); }, 60);
  }
  function fermerMenu() {
    if (!menu.classList.contains('ouvert')) return;
    menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
  }
  btMenu.addEventListener('click', function () { if (menu.classList.contains('ouvert')) fermerMenu(); else ouvrirMenu(); });
  $('.mt-fermer', menu).addEventListener('click', function () { fermerMenu(); btMenu.focus(); });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* l'en-tête prend un fond quand on a défilé */
  var tete = $('.tete');
  window.addEventListener('scroll', function () { tete.classList.toggle('pose', (window.pageYOffset || 0) > 30); }, { passive: true });

  /* ---------------- l'ouverture : le nom se compose, les traits de coupe se tracent, la page se découpe en bandes ----------------
     Pendant le chargement (polices, photo d'accueil décodée), la page est nue : le nom de la maison se compose lettre à
     lettre à sa place exacte de titre, et cinq traits fins se tracent de haut en bas (la grille, les futures coupes).
     Quand tout est prêt, la page se découpe le long de ces traits : les six bandes partent l'une vers le haut, l'autre
     vers le bas, et découvrent l'accueil autour du nom, qui reste. ?gel=0..2 fige une image (captures) ;
     ?sansbonjour et ?calme=1 sautent l'ouverture. */
  function ouverture() {
    if (!H.classList.contains('chargement')) return;
    var pg = $('.page[data-page="' + PAGE + '"]'), NOMH = $('.heros h1.nom', pg) || $('h1', pg);
    var cache = $$('.heros [data-rv]', pg).filter(function (x) { return x !== NOMH; });
    cache.forEach(function (x) { x.classList.remove('vu'); });
    var B = D.createElement('div');
    B.className = 'ouv-bandes'; B.setAttribute('aria-hidden', 'true');
    B.innerHTML = [0, 1, 2, 3, 4, 5].map(function (i) { return '<span class="ob">' + (i < 5 ? '<i></i>' : '') + '</span>'; }).join('');
    D.body.appendChild(B);
    var BD = $$('.ob', B), TR = $$('.ob i', B);
    var CL = null, LT = [];
    if (NOMH) {
      CL = D.createElement('div');
      CL.className = 'compo ouv-nom'; CL.setAttribute('aria-hidden', 'true');
      CL.innerHTML = $('.cp', NOMH).outerHTML;
      D.body.appendChild(CL);
      LT = $$('.l', CL);
    }
    if (lenis) lenis.stop();
    var parti = false, im = $('.heros img', pg);
    function rendu(p, q) {
      // le nom, à sa place de titre, lettre à lettre
      if (CL) {
        var r = NOMH.getBoundingClientRect(), c = getComputedStyle(NOMH), st = CL.style;
        st.fontFamily = c.fontFamily; st.fontSize = c.fontSize; st.fontWeight = c.fontWeight; st.fontStretch = c.fontStretch;
        st.letterSpacing = c.letterSpacing; st.lineHeight = c.lineHeight; st.textTransform = c.textTransform; st.textAlign = c.textAlign; st.color = c.color;
        st.left = r.left + 'px'; st.top = r.top + 'px'; st.width = r.width + 'px';
        var n = LT.length;
        LT.forEach(function (l, i) {
          var a = 0.04 + 0.62 * i / Math.max(1, n - 1);
          l.style.transform = 'translate3d(0,' + (112 * (1 - sortie(seg(p, a, a + 0.3)))).toFixed(1) + '%,0)';
        });
        st.opacity = String(1 - seg(q, 0.86, 0.98));
      }
      // les traits de coupe, puis les bandes qui partent
      TR.forEach(function (t, i) { t.style.transform = 'scaleY(' + sortie(seg(p, 0.08 + i * 0.09, 0.58 + i * 0.09)).toFixed(4) + ')'; t.style.opacity = String(0.16 * (1 - seg(q, 0.05, 0.3))); });
      BD.forEach(function (b, i) { var v = doux(seg(q, 0.04 + i * 0.05, 0.6 + i * 0.05)); b.style.transform = 'translate3d(0,' + ((i % 2 ? 101 : -101) * v).toFixed(2) + '%,0)'; });
      if (q > 0 && !parti) {
        parti = true;
        $$('[data-auto]', pg).forEach(function (f) { if (f._b) { f._b.t0 = performance.now() + 120; f._b.p = -1; } });
      }
      if (q >= 0.3) cache.forEach(function (x) { x.classList.add('vu'); });
    }
    function fin() {
      if (B.parentNode) B.parentNode.removeChild(B);
      if (CL && CL.parentNode) CL.parentNode.removeChild(CL);
      cache.forEach(function (x) { x.classList.add('vu'); });
      H.classList.remove('chargement');
      if (lenis) lenis.start();
      ajuster();
    }
    ouvrir({ attendre: [D.fonts && D.fonts.ready, im && im.decode ? im.decode() : null], duree: 1000, tr: 1250, rendu: rendu, fin: fin });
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
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }

  /* ---------------- départ ---------------- */
  enregistrer(D);
  var depart = (location.hash || '#accueil').slice(1);
  if (!PAGES.some(function (p) { return p[0] === depart; })) depart = 'accueil';
  montrer(depart);
  surveiller($('.pied'));
  ouverture();
  lancerAuto();
  requestAnimationFrame(boucle);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajuster);
  var tRs = null;
  window.addEventListener('resize', function () { clearTimeout(tRs); tRs = setTimeout(ajuster, 140); });
  window.addEventListener('load', ajuster);
  if ('ResizeObserver' in window) { var tRo = null; new ResizeObserver(function () { clearTimeout(tRo); tRo = setTimeout(mesurer, 120); }).observe($('main')); }
})();
