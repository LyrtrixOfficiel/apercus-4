/* Restaurants, DA « La maison » (restaurants--maison-classique, 04/12/2026). Archétype : sobre et classique.
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : le site est une grande carte de restaurant imprimée sur beau papier. Un cadre de filets doubles borde l'écran,
   la typographie fait le travail (serif de caractère, petites capitales, chiffres romains, folios), de grandes photos
   réelles bien cadrées arrivent doucement. Ouverture : le cadre se trace et le nom se compose. Entre deux pages : une feuille
   qui tourne. La carte (page II) est une carte en trois volets qui se déplie au défilement. Réserver : un carton-réponse,
   une phrase à trous, qui part par SMS ou par appel depuis le téléphone du visiteur.
   Script classique, sans module : la page s'ouvre aussi depuis le disque. Ne lit jamais prefers-reduced-motion. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q);
  var FIG = CALME || /[?&]fixe=1/.test(Q); /* ?fixe=1 : photos immobiles et carte dépliée (pour les captures pleine page) */
  var PH = F.ph || {};
  var PRO = F.photos || [];

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  /* 10/12 : « Chez Les Deux Tabliers », « Chez Brasserie du... » sonnaient faux : « Chez » seulement devant un nom propre */
  function chez(leg) { var n = String(F.nom || ''); return /^(chez|le|la|les|l['’]|au|aux|brasserie|restaurant|bistrot|auberge|café|hôtel|maison|table|crêperie)(?=[ '’])/i.test(n) || /^l['’]/i.test(n) ? e(n) + (leg ? '' : ', en&nbsp;images') : 'Chez ' + e(n); }
  function nbsp(s) { return e(s).replace(/(\d) (h|€)/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lisse(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  var rom = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

  /* une photo : clé de la banque (_commun/photos) ou photo du restaurant ({f, l, h}) */
  function src(k, tailles) {
    if (typeof k === 'object') return ' src="' + e(k.f) + '"';
    return ' src="../_commun/photos/' + k + '-800.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '"';
  }
  function img(k, alt, tailles, tot) {
    if (!k) return '';
    var cad = (typeof k !== 'object' && F.cad && F.cad[k]) ? ' style="object-position:' + F.cad[k] + '"' : '';
    return '<img' + src(k, tailles) + cad + ' alt="' + e(alt || '') + '"' + (tot ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  function estPro(k) { return typeof k === 'object'; }
  /* les photos du restaurant passent avant les photos d'illustration, dans cet ordre d'emplacements */
  /* chaque emplacement veut une photo en largeur (L) ou en hauteur (H) : une photo du restaurant n'y va que si elle s'y prête */
  var DISP0 = F.disposition || 'a';
  var ORDRE_PRO = [['heros', DISP0 === 'c' ? 'H' : 'L'], ['heros3', 'H'], ['heros2', 'H'], ['jour', 'L'], ['mot', 'H'], ['salle', 'L'], ['venir', 'L'], ['resa', 'H'],
    ['service', 'H'], ['tablees', 'L'], ['cuisineA', 'H'], ['cuisineB', 'H'], ['vin', 'H']];
  (function () {
    var libres = PRO.slice();
    ORDRE_PRO.forEach(function (x) {
      if (x[0] !== 'heros' && (x[0] === 'heros2' || x[0] === 'heros3') && DISP0 !== 'c') return;
      for (var i = 0; i < libres.length; i++) {
        var r = libres[i].l / libres[i].h;
        if (x[1] === 'L' ? r >= 1.15 : r <= 1.05) { PH[x[0]] = libres[i]; libres.splice(i, 1); return; }
      }
    });
  })();
  /* figure photo : cadre qui se découvre, image en légère parallaxe, légende en italique */
  var nFig = 0;
  function fig(k, alt, leg, cls, tailles, tot, par) {
    if (!k) return '';
    nFig++;
    if (estPro(k) && leg) leg = chez(true) + '.';
    var ill = estPro(k) ? '' : '<span class="ill">illustration</span>';
    return '<figure class="ph ' + (cls || '') + '"' + (par === 0 ? '' : ' data-par="' + (par || 0.07) + '"') + '><div class="ph-c"><div class="ph-p">' + img(k, alt, tailles, tot) + '</div></div>' +
      (leg !== false ? '<figcaption><span class="fn">fig. ' + nFig + '</span>' + (leg ? '<span class="lg">' + leg + '</span>' : '') + ill + '</figcaption>' : '') + '</figure>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  /* le fleuron de la maison : un seul ornement typographique, tracé à la plume, utilisé avec parcimonie */
  var FLEURON = '<svg class="fleuron" viewBox="0 0 120 24" aria-hidden="true"><path pathLength="1" d="M2 12h38M80 12h38"/>' +
    '<path pathLength="1" d="M60 4c-7 0-12 4-12 8s5 8 12 8 12-4 12-8-5-8-12-8z"/><path pathLength="1" d="M48 12c-3-5-7-6-10-4M72 12c3-5 7-6 10-4M48 12c-3 5-7 6-10 4M72 12c3 5 7 6 10 4"/>' +
    '<path class="plein" d="M60 9l3 3-3 3-3-3z"/></svg>';
  var LOSANGE = '<span class="losange" aria-hidden="true"><i></i></span>';

  /* ---------------- le restaurant ---------------- */
  var NOM = F.nom || 'Votre restaurant';
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var METIER = maj(F.metier || 'Restaurant');
  var LIGNE = METIER + (VILLE ? ' à ' + VILLE : '');
  var PREST = F.prestations || [];
  var MOBILE = F.mobile || '', FIXE = F.fixe || '';
  var TEL = MOBILE || FIXE;
  function a(p) { return PREST.indexOf(p) >= 0; }
  var TYPE = (function () {
    if (/^(bistrot|brasserie|traditionnel|monde)$/.test(F.type || '')) return F.type;
    var m = String(F.metier || '').toLowerCase();
    if (/brasserie/.test(m)) return 'brasserie';
    if (/bistro/.test(m)) return 'bistrot';
    if (/indien|marocain|libanais|vietnam|italien|japonais|chinois|thaï|monde/.test(m)) return 'monde';
    return 'traditionnel';
  })();
  var CUISINE = (F.cuisine || '').toLowerCase();

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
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
  function jourPlus(n) { var d = new Date(NOW.date.getTime() + n * 864e5); return { date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth(), n: n }; }
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var SAISONS = ['hiver', 'printemps', 'ete', 'automne'];
  var SAISONS_T = ['Hiver', 'Printemps', 'Été', 'Automne'];
  var SAISON = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][NOW.mois];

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
  function hTxt(m) { if (m === 1440) return 'minuit'; m = m % 1440; var h = Math.floor(m / 60), mi = m % 60; return h + ' h' + (mi ? ' ' + (mi < 10 ? '0' : '') + mi : ''); }
  function service(r) { return r[0] < 16 * 60 ? 'midi' : 'soir'; }
  function plage(r) { return hTxt(r[0]) + ' à ' + hTxt(r[1]); }
  function statut() {
    if (!HOR) return null;
    var j = NOW.j, m = NOW.min, k, r;
    var veille = HOR[(j + 6) % 7];
    for (k = 0; k < veille.length; k++) if (veille[k][1] > 1440 && m < veille[k][1] - 1440) return { ouvert: true, txt: 'Ouvert en ce moment, jusqu’à ' + hTxt(veille[k][1]) };
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (m >= r[0] && m < r[1]) return { ouvert: true, txt: 'Ouvert en ce moment, ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' jusqu’à ' + hTxt(r[1]) }; }
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (r[0] > m) return { ouvert: false, txt: 'Fermé pour l’instant, la maison ouvre ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' à ' + hTxt(r[0]) }; }
    for (var n = 1; n <= 7; n++) {
      var jj = (j + n) % 7;
      if (HOR[jj].length) { r = HOR[jj][0]; return { ouvert: false, txt: 'Fermé pour l’instant, réouverture ' + (n === 1 ? 'demain' : JOURS[jj]) + ' ' + (service(r) === 'midi' ? 'midi' : 'soir') + ', à ' + hTxt(r[0]) }; }
    }
    return null;
  }
  var ST = statut();
  function etatHtml(cls) {
    if (ST) return '<p class="etat ' + (ST.ouvert ? 'ouvert' : 'ferme') + (cls ? ' ' + cls : '') + '"><span class="marque" aria-hidden="true"></span>' + nbsp(ST.txt) + '</p>';
    return '<p class="etat attente' + (cls ? ' ' + cls : '') + '"><span class="marque" aria-hidden="true"></span>Ici : « ouvert » ou « fermé », calculé d’après vos horaires</p>';
  }
  function servicesDu(j) {
    if (!HOR) return [{ s: 'midi', r: null }, { s: 'soir', r: null }];
    var l = [];
    HOR[j].forEach(function (r) { var s = service(r); if (!l.some(function (x) { return x.s === s; })) l.push({ s: s, r: r }); });
    return l;
  }

  /* ---------------- les mots, selon le type de maison ---------------- */
  var TXT = {
    traditionnel: {
      mot: 'Une maison où l’on cuisine comme on reçoit : avec soin, sans hâte. Des produits choisis, des sauces qui prennent leur temps, une salle où l’on se sent attendu, du premier service du midi au dernier café du soir.',
      citation: 'On ne vient pas seulement pour manger : on vient pour être reçu.',
      cuisine: 'Une cuisine de tradition : des fonds qui mijotent depuis le matin, des sauces montées au dernier moment, des cuissons surveillées. Les recettes que l’on connaît par cœur, faites comme il faut.',
      service: 'Le service à l’assiette, la carafe d’eau sans la demander, le pain qui revient. On vous conseille un plat, un verre, et l’on vous laisse le temps.'
    },
    bistrot: {
      mot: 'Un bistrot comme on les aime : une cuisine de marché, des plats qui ont du goût, des assiettes généreuses et une salle où l’on se sent vite chez soi.',
      citation: 'Une bonne adresse, c’est une table où l’on revient.',
      cuisine: 'Des plats de bistrot faits pour de vrai : la terrine, le plat qui mijote, la viande saisie, la sauce de la maison. Le marché décide, la cuisine suit.',
      service: 'Un service vif et souriant, le plat du jour annoncé à voix haute, le café qui suit. On vous connaît dès la deuxième fois.'
    },
    brasserie: {
      mot: 'Les grands classiques, servis comme il faut et tout au long du service : les huîtres en saison, la viande saisie, la sauce faite, les frites croustillantes et le café serré.',
      citation: 'La brasserie : une grande salle, une grande carte, et toujours une table.',
      cuisine: 'Une cuisine de brasserie, franche et régulière : les plats que l’on vient chercher, faits de la même façon à chaque service, du déjeuner au dernier couvert du soir.',
      service: 'Le tablier blanc, le pas rapide, la commande retenue sans carnet. Le service de brasserie, efficace et attentif.'
    },
    monde: {
      mot: 'Une cuisine de famille, venue de loin et faite ici : les recettes de la maison, les épices dosées juste, et une table où l’on partage.',
      citation: 'Les recettes de famille ont le goût du voyage et celui de la maison.',
      cuisine: 'Les recettes transmises, les gestes appris enfant, les épices choisies avec soin. Une cuisine sincère, préparée chaque jour.',
      service: 'On vous explique chaque plat, on vous conseille, on vous propose de goûter. Ici, on reçoit comme à la maison.'
    }
  }[TYPE];
  var NOM_TYPE = { traditionnel: 'restaurant traditionnel', bistrot: 'bistrot', brasserie: 'brasserie', monde: 'restaurant' }[TYPE];

  /* ---------------- la carte d'exemple ---------------- */
  /* [nom, quelques mots, photo d'illustration] ; aucun prix n'est jamais inventé */
  var MAISON = {
    hiver: [
      [['Soupe à l’oignon gratinée', 'sous sa croûte dorée', 'entree-01'], ['Œufs mayonnaise', 'à la ciboulette', 'entree-02'], ['Terrine de campagne', 'cornichons et pain grillé', 'plat-09']],
      [['Bœuf bourguignon', 'mijoté au vin rouge, purée de pommes de terre', 'plat-02'], ['Quenelle de brochet', 'sauce Nantua', 'entree-04'], ['Poisson du jour au beurre blanc', 'selon la marée', 'plat-01']],
      [['Tarte Tatin', 'crème crue', 'dessert-01'], ['Crème brûlée', 'à la vanille', 'dessert-04'], ['Mousse au chocolat', 'comme à la maison', 'dessert-07']]
    ],
    printemps: [
      [['Œufs mayonnaise', 'à la ciboulette', 'entree-02'], ['Rillettes et pain brioché', 'pickles de légumes', 'entree-03'], ['Salade de saison', 'vinaigrette à la moutarde', 'entree-08']],
      [['Sole meunière', 'beurre noisette, asperges vertes', 'plat-06'], ['Pièce de bœuf, sauce au vin', 'pommes rissolées', 'plat-04'], ['Joue de bœuf braisée', 'carottes fondantes', 'plat-03']],
      [['Tarte au citron meringuée', 'pâte sablée', 'dessert-08'], ['Île flottante', 'crème anglaise, caramel', 'dessert-05'], ['Crème brûlée', 'à la vanille', 'dessert-04']]
    ],
    ete: [
      [['Tartare de bœuf', 'au couteau, condiments', 'entree-07'], ['Huîtres', 'citron, pain de seigle', 'entree-09'], ['Salade de saison', 'herbes fraîches', 'entree-08']],
      [['Filet de poisson rôti', 'légumes du moment, sauce vierge', 'plat-05'], ['Volaille rôtie', 'jus court, pommes grenaille', 'plat-07'], ['Sole meunière', 'beurre noisette', 'plat-06']],
      [['Tarte aux fruits de saison', 'crème fouettée', 'dessert-03'], ['Profiteroles', 'sauce chocolat chaude', 'dessert-06'], ['Île flottante', 'crème anglaise, caramel', 'dessert-05']]
    ],
    automne: [
      [['Velouté de champignons', 'crème fraîche', 'plat-10'], ['Escargots de Bourgogne', 'beurre persillé', 'entree-05'], ['Terrine de campagne', 'cornichons et pain grillé', 'plat-09']],
      [['Jarret braisé', 'purée à l’ancienne', 'plat-12'], ['Pot-au-feu en cocotte', 'les légumes du bouillon', 'plat-11'], ['Volaille rôtie', 'jus court, légumes d’automne', 'plat-07']],
      [['Tarte fine aux pommes', 'glace vanille', 'dessert-02'], ['Tarte Tatin', 'crème crue', 'dessert-01'], ['Le plateau de fromages', 'affinés, pain de campagne', 'dessert-09']]
    ]
  };
  var BRASSERIE = [
    [['Huîtres', 'la douzaine ou la demi-douzaine', 'entree-09'], ['Soupe à l’oignon gratinée', 'sous sa croûte dorée', 'entree-01'], ['Escargots de Bourgogne', 'beurre persillé', 'entree-06'], ['Œufs mayonnaise', 'à la ciboulette', 'entree-02']],
    [['Tartare de bœuf', 'préparé ou à préparer, frites', 'entree-07'], ['Pièce du boucher', 'sauce au poivre, pommes rissolées', 'plat-04'], ['Sole meunière', 'beurre noisette', 'plat-06'], ['Souris d’agneau confite', 'jus au thym', 'plat-08']],
    [['Profiteroles', 'sauce chocolat chaude', 'dessert-06'], ['Crème brûlée', 'à la vanille', 'dessert-04'], ['Tarte au citron meringuée', 'pâte sablée', 'dessert-08'], ['Le plateau de fromages', 'affinés', 'dessert-09']]
  ];
  var MONDE = {
    indienne: [[['Samoussas', 'légumes épicés, chutney de menthe'], ['Pakoras', 'beignets d’oignon'], ['Dal', 'lentilles corail au cumin']], [['Poulet tikka masala', 'riz basmati'], ['Agneau korma', 'sauce aux amandes'], ['Biryani de légumes', 'raïta']], [['Kulfi', 'glace à la pistache'], ['Gulab jamun', 'au sirop de rose'], ['Lassi à la mangue', '']]],
    marocaine: [[['Harira', 'soupe de lentilles et pois chiches'], ['Briouates', 'feuilletés au fromage'], ['Zaalouk', 'aubergines et tomates']], [['Couscous royal', 'légumes, bouillon, merguez'], ['Tajine d’agneau', 'aux pruneaux et amandes'], ['Pastilla au poulet', 'cannelle et sucre glace']], [['Cornes de gazelle', ''], ['Pastilla au lait', ''], ['Thé à la menthe', 'et pâtisseries']]],
    libanaise: [[['Houmous', 'huile d’olive, paprika'], ['Taboulé', 'persil, menthe, citron'], ['Falafels', 'sauce tahini']], [['Chich taouk', 'brochettes de poulet mariné'], ['Kafta grillée', 'bœuf, persil, oignon'], ['Assiette de mezzés', 'à partager']], [['Baklawa', 'pistache et miel'], ['Mouhallabieh', 'fleur d’oranger'], ['Achta', 'crème et pistache']]],
    vietnamienne: [[['Nems', 'salade et menthe'], ['Rouleaux de printemps', 'crevettes, herbes fraîches'], ['Salade de papaye verte', '']], [['Phở au bœuf', 'bouillon parfumé'], ['Bò bún', 'vermicelles, bœuf sauté'], ['Porc au caramel', 'riz blanc']], [['Perles de coco', ''], ['Banane flambée', ''], ['Chè', 'haricots et lait de coco']]]
  };
  var COURS = ['Les entrées', 'Les plats', 'Les desserts'];
  var COURS_PH = TYPE === 'monde' || CARTE_FICHE_PRESENTE() ? ['table-03', 'salle-05', 'table-05'] : ['entree-08', 'plat-04', 'dessert-04'];
  function CARTE_FICHE_PRESENTE() { return !!F.carte; }
  var CARTE_FICHE = F.carte ? [F.carte.entrees || [], F.carte.plats || [], F.carte.desserts || []] : null;
  var SAISONNIER = !CARTE_FICHE && (TYPE === 'traditionnel' || TYPE === 'bistrot');
  function carteDe(s) {
    if (CARTE_FICHE) return CARTE_FICHE.map(function (l) { return l.map(function (x) { return [x.nom || '', x.desc || x.description || '', null, x.prix || '']; }); });
    if (TYPE === 'brasserie') return BRASSERIE;
    if (TYPE === 'monde') return MONDE[CUISINE] || [[['Ici, votre entrée', 'quelques mots pour la décrire'], ['Ici, une autre entrée', ''], ['Ici, une troisième', '']], [['Ici, votre plat', 'quelques mots pour le décrire'], ['Ici, un autre plat', ''], ['Ici, un troisième', '']], [['Ici, votre dessert', ''], ['Ici, un autre dessert', ''], ['Ici, un troisième', '']]];
    return MAISON[SAISONS[s]];
  }
  var AVEC_PHOTOS = !CARTE_FICHE && TYPE !== 'monde';

  /* ---------------- les morceaux de la page ---------------- */
  function tete(id, n, titre, sous) {
    return '<header class="chap ap" id="' + id + '-tete"><p class="chap-n">' + ROM[n] + '</p><div class="chap-t"><p class="petites">' + e(NOM) + '</p><h2 class="titre-mots">' + mots(titre) + '</h2>' +
      (sous ? '<p class="chap-s">' + sous + '</p>' : '') + '</div>' + FLEURON + '</header>';
  }
  /* un titre découpé en mots qui montent de leur ligne (jamais coupés au milieu d'un mot) */
  function mots(t) {
    return String(t).split(' ').map(function (m, i) { return '<span class="mo"><span style="--i:' + i + '">' + e(m) + '</span></span>'; }).join(' ');
  }
  function folio(n) { return '<p class="folio" aria-hidden="true"><span>' + ROM[n] + '</span></p>'; }
  function boutonsContact(cls) {
    var h = '<div class="boutons ' + (cls || '') + '"><a class="bt plein" href="#reserver" data-page="reserver">Réserver une table</a>';
    if (TEL) h += '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>';
    else h += '<span class="bt vide">Ici, votre numéro</span>';
    return h + '</div>';
  }

  /* l'accueil : trois mises en page, toujours le métier et la ville en clair, l'état ouvert ou fermé, réserver, appeler */
  function accueil() {
    var DISP = F.disposition || 'a';
    var dans = F.dans ? ', ' + F.dans : '';
    var ligne = '<p class="petites h-metier">' + e(METIER) + LOSANGE + e(VILLE) + '</p>';
    var nom = '<h1 class="h-nom titre-mots">' + mots(NOM) + '</h1>';
    var lieu = '<p class="h-lieu">' + (VILLE ? 'à ' + e(VILLE) + e(dans) : e(F.dans || '')) + '</p>';
    var h = '<section class="page" id="accueil" data-n="0"><div class="heros disp-' + DISP + '">';
    if (DISP === 'b') {
      h += '<div class="hb-haut ap">' + ligne + nom + lieu + '</div>' +
        fig(PH.heros, 'La salle du restaurant', false, 'hb-ph', '100vw', true, 0.12) +
        '<div class="hb-bas ap"><div>' + '<p class="petites">Aujourd’hui</p>' + etatHtml() + '</div><div><p class="petites">Réserver</p><a class="bt plein" href="#reserver" data-page="reserver">Réserver une table</a></div>' +
        '<div><p class="petites">Par téléphone</p>' + (TEL ? '<a class="h-tel" href="tel:' + telLien(TEL) + '">' + nbsp(TEL) + '</a>' : '<span class="h-tel vide">Ici, votre numéro</span>') + '</div></div>';
    } else if (DISP === 'c') {
      h += fig(PH.heros3 || PH.heros, 'La salle', false, 'hc-g', '30vw', true, 0.1) +
        '<div class="hc-m ap">' + FLEURON + ligne + nom + lieu + '<span class="filet"></span>' + etatHtml() + boutonsContact('col') + '</div>' +
        fig(PH.heros2, 'Une assiette de la maison', false, 'hc-d', '30vw', true, 0.1);
    } else {
      h += '<div class="ha-t ap">' + FLEURON + ligne + nom + lieu + '<span class="filet"></span>' + etatHtml() + boutonsContact() + servicesJour() + '</div>' +
        fig(PH.heros, 'La salle du restaurant', 'La salle, dressée pour le service.', 'ha-ph', '58vw', true, 0.1);
    }
    h += '</div>';

    /* le mot de la maison */
    var desc = F.description || TXT.mot;
    var lettre = desc.charAt(0), reste = desc.slice(1);
    h += '<div class="mot grille">' +
      '<div class="mot-t ap"><p class="petites">Le mot de la maison</p><blockquote class="mot-cit"><p>« ' + nbsp(TXT.citation) + ' »</p></blockquote><p class="lettrine"><span class="lt" aria-hidden="true">' + e(lettre) + '</span><span class="vh">' + e(lettre) + '</span>' + nbsp(reste) + '</p>' +
      '<p class="signe">' + (PRENOM ? e(PRENOM) + ', et toute la maison' : 'Toute la maison') + '</p>' +
      (F.description ? '' : '<p class="note">Ici, vos mots à vous : l’histoire de la maison, ce que vous aimez servir.</p>') + '</div>' +
      fig(PH.mot, 'En cuisine', 'En cuisine, le dressage.', 'mot-ph', '30vw') + '</div>';

    /* les photos du restaurant, s'il y en a au moins trois */
    if (PRO.length >= 3) {
      h += '<div class="chez"><p class="petites ap">' + chez() + '</p><div class="chez-m">' + PRO.slice(0, 9).map(function (p, i) {
        return '<figure class="chez-f ap" style="--d:' + (i % 3) + ';--r:' + (p.l / p.h).toFixed(3) + '"><img src="' + e(p.f) + '" alt="' + e(NOM) + ', photo ' + (i + 1) + '" loading="lazy" decoding="async"></figure>';
      }).join('') + '</div></div>';
    }

    /* à table : entrée, plat, dessert de la saison */
    var c = carteDe(SAISON);
    var pE = c[0][0], pP = c[1][0], pD = c[2][0];
    h += '<div class="atable grille"><div class="at-tx ap"><p class="petites">À table, ' + (SAISONNIER ? 'cet ' + (SAISON === 1 ? 'printemps' : SAISONS_T[SAISON].toLowerCase()) : 'en ce moment') + '</p>' +
      '<h3 class="titre-mots">' + mots('Ce que l’on sert') + '</h3><p>Trois assiettes pour donner le ton de la carte. <em>Exemples : vos plats ici.</em></p>' +
      '<a class="lien" href="#carte" data-page="carte">Lire toute la carte</a></div>' +
      (AVEC_PHOTOS ? fig(pP[2], pP[0], '<b>' + rom[1] + '.</b> ' + e(pP[0]), 'at-p', '45vw') + fig(pE[2], pE[0], '<b>' + rom[0] + '.</b> ' + e(pE[0]), 'at-e', '25vw') + fig(pD[2], pD[0], '<b>' + rom[2] + '.</b> ' + e(pD[0]), 'at-d', '25vw')
        : fig(PH.jour || 'table-03', 'La table', 'La table dressée.', 'at-p', '45vw') + '<ol class="at-liste ap">' + [pE, pP, pD].map(function (x, i) { return '<li><b>' + rom[i] + '.</b> ' + e(x[0]) + '</li>'; }).join('') + '</ol>') + '</div>';

    /* aujourd'hui : la salle en grand, et un carton posé à côté */
    h += '<div class="jour">' + fig(PH.jour, 'La salle', false, 'jour-ph', '100vw', false, 0.14) + '<div class="carton jour-c ap"><p class="petites">Aujourd’hui, ' + JOURS[NOW.j] + ' ' + NOW.jour + ' ' + MOIS[NOW.mois] + '</p>' + jourHtml() + '</div></div>';

    h += '<div class="invite ap">' + FLEURON + '<p class="invite-t">Une table vous attend.</p><p class="invite-s">Par téléphone ou par message : la maison vous répond.</p>' + boutonsContact('centre') + '</div>';
    h += folio(0) + '</section>';
    return h;
  }
  /* les services du jour, en une ligne de petites capitales */
  function servicesJour() {
    if (!HOR) return '<p class="h-serv petites">Ici, vos horaires du midi et du soir</p>';
    var sv = servicesDu(NOW.j);
    if (!sv.length) return '<p class="h-serv petites">Fermé aujourd’hui</p>';
    return '<p class="h-serv petites">' + sv.map(function (x) { return '<span class="hs">' + (x.s === 'midi' ? 'Déjeuner ' : 'Dîner ') + '<em>' + nbsp(plage(x.r)) + '</em></span>'; }).join(LOSANGE) + '</p>';
  }
  function jourHtml() {
    if (!HOR) return '<p class="jour-l"><span>Le déjeuner</span><em>Ici, vos horaires du midi</em></p><p class="jour-l"><span>Le dîner</span><em>Ici, vos horaires du soir</em></p>';
    var sv = servicesDu(NOW.j);
    if (!sv.length) {
      var n = 1; while (n < 7 && !HOR[(NOW.j + n) % 7].length) n++;
      return '<p class="jour-f">La maison est fermée aujourd’hui.</p><p class="jour-l"><span>Réouverture</span><em>' + (n === 1 ? 'demain' : JOURS[(NOW.j + n) % 7]) + ', ' + nbsp(plage(HOR[(NOW.j + n) % 7][0])) + '</em></p>';
    }
    return ['midi', 'soir'].map(function (s) {
      var x = sv.filter(function (y) { return y.s === s; })[0];
      return '<p class="jour-l"><span>' + (s === 'midi' ? 'Le déjeuner' : 'Le dîner') + '</span><em>' + (x ? nbsp(plage(x.r)) : 'pas de service') + '</em></p>';
    }).join('') + etatHtml('petit');
  }

  /* la carte : trois volets qui se déplient */
  function listeHtml(l) {
    return l.map(function (x, i) {
      var prix = x[3] ? '<span class="prix">' + nbsp(x[3] + ' €') + '</span>' : '<span class="prix vide" title="Ici, votre prix"><i></i>&nbsp;€</span>';
      return '<li style="--i:' + i + '"><button type="button" class="plat' + (i === 0 ? ' choisi' : '') + '" data-i="' + i + '"' + (x[2] ? '' : ' disabled') + '><span class="pn">' + e(x[0]) + '</span>' + prix +
        (x[1] ? '<span class="pd">' + e(x[1]) + '</span>' : '') + '</button></li>';
    }).join('');
  }
  function voletHtml(i, l) {
    var ph = AVEC_PHOTOS ? (l[0] && l[0][2]) : COURS_PH[i];
    if (!ph) ph = COURS_PH[i];
    return '<div class="v-tete"><p class="v-n">' + ROM[i] + '</p><h3>' + COURS[i] + '</h3></div>' +
      '<div class="v-ph"><img' + src(ph, '30vw') + ' alt="" loading="lazy" decoding="async"><span class="ill">photo d’illustration</span></div>' +
      '<ul class="v-l">' + listeHtml(l) + '</ul>';
  }
  function carte() {
    var c = carteDe(SAISON);
    var h = '<section class="page" id="carte" data-n="1">' + tete('carte', 1, 'La carte', SAISONNIER ? 'Elle change avec les saisons. Choisissez-en une : la carte se réimprime.' : (TYPE === 'brasserie' ? 'Les classiques de la brasserie, midi et soir.' : 'Les plats de la maison.'));
    if (SAISONNIER) {
      h += '<div class="saisons ap" role="tablist" aria-label="Saisons">' + SAISONS_T.map(function (s, i) {
        return '<button type="button" role="tab" class="saison" data-s="' + i + '" aria-selected="' + (i === SAISON ? 'true' : 'false') + '">' + s + (i === SAISON ? '<small>la saison</small>' : '') + '</button>';
      }).join('') + '</div>';
    }
    h += '<div class="pli-z"><div class="pli" id="pli">' +
      '<div class="volet v-g"><div class="face">' + voletHtml(0, c[0]) + '<span class="ombre"></span></div><div class="dos"><div class="couv">' + FLEURON + '<p class="petites">' + e(METIER) + '</p><p class="couv-nom">' + e(NOM) + '</p><p class="couv-s">La carte</p>' + (VILLE ? '<p class="petites">' + e(VILLE) + '</p>' : '') + '</div></div></div>' +
      '<div class="volet v-c"><div class="face">' + voletHtml(1, c[1]) + '<span class="ombre"></span></div></div>' +
      '<div class="volet v-d"><div class="face">' + voletHtml(2, c[2]) + '<span class="ombre"></span></div><div class="dos"><div class="couv"><p class="petites">Entrées</p><p class="petites">Plats</p><p class="petites">Desserts</p>' + FLEURON + '<p class="couv-s">' + (SAISONNIER ? SAISONS_T[SAISON] : 'Midi et soir') + '</p></div></div></div>' +
      '</div></div>';
    h += '<p class="pli-note ap">' + (CARTE_FICHE ? 'La carte de la maison.' : 'Exemple de carte, annoncé comme tel : vos plats, vos mots et vos prix prendront sa place.') + (a('fait-maison') ? ' Les plats sont faits maison.' : '') + (AVEC_PHOTOS ? ' Touchez un plat pour voir l’assiette.' : '') + '</p>';

    /* les menus */
    var MENUS = {
      traditionnel: [['Le menu du déjeuner', 'Entrée et plat, ou plat et dessert', 'le midi'], ['Le menu de la maison', 'Entrée, plat et dessert', 'midi et soir'], ['Le menu des enfants', 'Un plat, un dessert, une boisson', 'jusqu’à 10 ans']],
      bistrot: [['La formule du midi', 'Entrée et plat, ou plat et dessert', 'le midi'], ['Le menu du bistrot', 'Entrée, plat et dessert', 'midi et soir'], ['Le menu des enfants', 'Un plat, un dessert, une boisson', 'jusqu’à 10 ans']],
      brasserie: [['La formule du midi', 'Le plat du jour et un café', 'le midi'], ['Le plateau de fruits de mer', 'Huîtres, crevettes, bulots, selon l’arrivage', 'pour une ou deux personnes'], ['Le menu des enfants', 'Un plat, un dessert, une boisson', 'jusqu’à 10 ans']],
      monde: [['Le menu découverte', 'Une entrée, un plat, un dessert', 'pour goûter la maison'], ['Le menu à partager', 'Plusieurs plats au centre de la table', 'à partir de deux'], ['Le menu des enfants', 'Un plat, un dessert, une boisson', 'jusqu’à 10 ans']]
    }[TYPE];
    h += '<div class="menus">' + MENUS.map(function (m, i) {
      return '<div class="menu-c ap" style="--d:' + i + '"><p class="v-n">' + rom[i] + '</p><h3>' + e(m[0]) + '</h3><p class="m-quand petites">' + e(m[2]) + '</p><span class="filet"></span><p class="m-q">' + e(m[1]) + '</p><p class="m-prix">Ici, votre prix</p></div>';
    }).join('') + '</div>';

    /* le vin */
    var VINS = [['Les blancs', [['Un vin de Loire', 'votre domaine, votre millésime'], ['Un bourgogne', 'votre domaine, votre millésime'], ['Un vin du Sud', 'votre domaine, votre millésime']]],
      ['Les rouges', [['Un bordeaux', 'votre domaine, votre millésime'], ['Un côtes-du-rhône', 'votre domaine, votre millésime'], ['Un vin de pays', 'votre domaine, votre millésime']]],
      ['Les rosés', [['Un rosé de Provence', 'votre domaine, votre millésime'], ['Un rosé de Loire', 'votre domaine, votre millésime']]],
      ['Les bulles', [['Un crémant', 'votre domaine'], ['Une coupe de champagne', 'votre maison']]]];
    h += '<div class="vins grille"><div class="vins-t ap"><p class="petites">La cave</p><h3 class="titre-mots">' + mots('Le vin, au verre ou à la bouteille') + '</h3><p>Un verre conseillé avec chaque plat, une carafe pour la table, une bouteille pour les grandes occasions.</p><p class="note">Exemple : vos vins, vos domaines et vos prix ici.</p></div>' +
      fig(PH.vin, 'Le vin servi à table', 'Le vin, servi à table.', 'vins-ph', '30vw') +
      '<div class="vins-l ap" style="--d:1"><p class="vins-col petites"><span></span><span>le verre</span><span>la bouteille</span></p>' + VINS.map(function (g) {
        return '<h4>' + g[0] + '</h4><ul>' + g[1].map(function (v) { return '<li><span class="vn">' + v[0] + '<small>' + v[1] + '</small></span><span class="prix vide"><i></i></span><span class="prix vide"><i></i></span></li>'; }).join('') + '</ul>';
      }).join('') + '</div></div>';
    h += '<p class="allerg ap">Le fromage, le café, les digestifs : <em>ici, la fin de votre carte.</em> La liste des allergènes de chaque plat est à votre disposition : demandez-la en salle.</p>';
    h += folio(1) + '</section>';
    return h;
  }

  /* la maison : la salle, la cuisine, le service, l'histoire, les grandes tablées, une journée */
  function maison() {
    var h = '<section class="page" id="maison" data-n="2">' + tete('maison', 2, 'La maison', 'Une salle, une cuisine, une équipe : ce qui fait qu’on revient.');
    h += '<div class="salle">' + fig(PH.salle, 'La salle', 'La salle.', 'salle-ph', '100vw', false, 0.12) +
      '<div class="salle-t grille"><h3 class="ap titre-mots">' + mots('Une salle où l’on prend le temps') + '</h3><div class="ap" style="--d:1"><p>Des nappes, de la lumière, des tables assez espacées pour parler sans hausser la voix. ' +
      (a('terrasse') ? 'Aux beaux jours, la terrasse prend le relais. ' : '') + (a('privatisation') ? 'La salle se privatise pour vos événements. ' : '') + '</p><p class="note">Ici : le nombre de couverts, la cheminée, la véranda, ce qui rend votre salle unique.</p></div></div></div>';
    h += '<div class="cuisine grille">' + fig(PH.cuisineA, 'En cuisine', 'Le passe, au moment du service.', 'cu-a', '30vw') + fig(PH.cuisineB, 'Une sauce', 'La sauce, au dernier moment.', 'cu-b', '25vw') +
      '<div class="cu-t ap"><p class="petites">La cuisine</p><h3 class="titre-mots">' + mots('Les gestes du métier') + '</h3><p>' + nbsp(TXT.cuisine) + '</p></div></div>';
    h += '<div class="serv grille"><div class="serv-t ap"><p class="petites">Le service</p><h3 class="titre-mots">' + mots('Être reçu') + '</h3><p>' + nbsp(TXT.service) + '</p></div>' + fig(PH.service, 'Le service en salle', 'Le service en salle.', 'serv-ph', '40vw') + '</div>';
    /* l'histoire : l'année de la fiche, sinon un emplacement honnête */
    h += '<div class="histoire ap">' + (F.creation ? '<p class="petites">La maison</p><p class="h-an"><span>depuis</span> ' + e(F.creation) + '</p><p>' + (NOW.an - (+F.creation) > 1 ? 'Plus de ' + (NOW.an - (+F.creation)) + ' ans de services, de fidèles et de recettes transmises.' : 'Une maison toute jeune, déjà pleine d’habitués.') + '</p>'
      : '<p class="petites">L’histoire</p><p class="h-phrase">Une adresse qu’on se transmet, des habitués qui reviennent, et des recettes qui ne changent pas.</p><p class="note">Avec votre année d’ouverture, elle s’affiche ici en grand.</p>') + '</div>'; /* 10/12 : sans date, une phrase au lieu d'un « depuis ___ » vide */
    /* les grandes tablées */
    var occ = [['Les repas de famille', 'Les dimanches, les retrouvailles, les anniversaires des grands-parents.'], ['Les baptêmes et communions', 'Un menu choisi ensemble, une table dressée pour l’occasion.'],
      ['Les anniversaires', 'Le gâteau, la bougie, et la salle qui chante.'], ['Les repas d’affaires', 'Un déjeuner tenu, un service attentif et discret.']];
    if (a('groupes')) occ.push(['Les groupes', 'Associations, clubs, sorties : un menu de groupe sur demande.']);
    if (a('privatisation')) occ.push(['La salle privatisée', 'La maison rien que pour vous, le temps d’une soirée.']);
    h += '<div class="tablees grille">' + fig(PH.tablees, 'Une grande tablée', 'Une grande tablée dressée.', 'tb-ph', '50vw') +
      '<div class="tb-t"><p class="petites ap">Les grandes tablées</p><h3 class="ap titre-mots">' + mots('Pour les jours qui comptent') + '</h3><ol class="occ">' + occ.map(function (o, i) {
        return '<li class="ap" style="--d:' + (i % 3) + '"><span class="occ-n">' + rom[i] + '.</span><b>' + o[0] + '</b><span>' + o[1] + '</span></li>';
      }).join('') + '</ol><a class="lien" href="#reserver" data-page="reserver">Parler de votre repas</a></div></div>';
    /* une journée à la maison (photos d'illustration), ou le mur des photos du restaurant */
    if (PRO.length < 3) {
      var JRN = [['maison-05', 'Le matin', 'Le pain arrive, la salle s’aère.'], ['cuisine-03', 'Avant midi', 'Les sauces, la mise en place.'], ['service-03', 'Midi', 'Le premier service.'],
        ['table-06', 'L’après-midi', 'On redresse les tables.'], ['service-05', 'Le soir', 'Les bougies, le vin, le dîner.']];
      h += '<div class="journee"><p class="petites ap">Une journée à la maison</p><div class="jr">' + JRN.map(function (j, i) {
        return '<figure class="jr-f ap" style="--d:' + i + '"><div class="jr-c">' + img(j[0], j[2], '22vw') + '</div><figcaption><b>' + j[1] + '</b>' + j[2] + '</figcaption></figure>';
      }).join('') + '</div><p class="ill-l ap">Photos d’illustration, à remplacer par les vôtres.</p></div>';
    }
    h += folio(2) + '</section>';
    return h;
  }

  /* réserver : le carton-réponse */
  function reserver() {
    var h = '<section class="page" id="reserver" data-n="3">' + tete('reserver', 3, 'Réserver une table', 'Composez votre demande : elle part de votre téléphone, par message ou par appel.');
    h += '<div class="resa grille">' + fig(PH.resa, 'Une table dressée', 'Votre table, dressée.', 'resa-ph', '30vw') +
      '<div class="carton rc ap"><p class="petites rc-tete">' + e(NOM) + LOSANGE + 'Carton de réservation</p>' +
      '<p class="phrase" aria-live="polite">Nous souhaitons réserver une table de <b class="trou" id="t-couv">2 couverts</b>, <b class="trou" id="t-jour">…</b>, pour le <b class="trou" id="t-serv">…</b>, au nom de <b class="trou vide" id="t-nom">votre nom</b>.<span id="t-mot"></span></p>' +
      '<div class="rc-ch"><p class="rc-l petites">Le jour</p><div class="jours" id="jours"></div></div>' +
      '<div class="rc-ch rc-2"><div><p class="rc-l petites">Le service</p><div class="servs" id="servs"></div></div><div><p class="rc-l petites">Les couverts</p><div class="nb-couv" id="couv"></div></div></div>' +
      '<p class="rc-grand" id="grand" hidden>Pour une grande tablée, le plus simple est d’appeler : la maison prépare la salle.</p>' +
      '<div class="rc-ch rc-2"><label><span class="rc-l petites">Au nom de</span><input id="r-nom" type="text" autocomplete="family-name" placeholder="Votre nom" maxlength="40"></label>' +
      '<label><span class="rc-l petites">Un mot pour la maison</span><input id="r-mot" type="text" placeholder="Un anniversaire, une chaise haute, une allergie…" maxlength="120"></label></div>' +
      '<div class="boutons" id="r-env"></div>' +
      '<p class="rc-note">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous l’envoyez vous-même. La table est réservée quand la maison vous répond.</p></div></div>';
    h += folio(3) + '</section>';
    return h;
  }

  /* venir : l'adresse, les horaires de la semaine, le plan */
  function venir() {
    var h = '<section class="page" id="venir" data-n="4">' + tete('venir', 4, 'Venir', 'L’adresse, les horaires, et comment nous joindre.');
    var adr = F.adresse || '';
    var adrH = adr ? e(adr).replace(/,\s*(\d{5})/, '<br>$1') : '<span class="vide">Ici, votre adresse</span>';
    var com = (F.communes || []).filter(function (c) { return c !== VILLE; });
    h += '<div class="venir grille"><div class="ve-a ap"><p class="petites">L’adresse</p><p class="adr">' + adrH + '</p>' +
      (adr ? '<a class="lien" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(adr) + '" target="_blank" rel="noopener">Ouvrir le plan</a>' : '') +
      etatHtml() + '<dl class="contacts">' +
      (FIXE ? '<dt class="petites">Téléphone</dt><dd><a href="tel:' + telLien(FIXE) + '">' + nbsp(FIXE) + '</a></dd>' : '') +
      (MOBILE ? '<dt class="petites">' + (FIXE ? 'Portable' : 'Téléphone') + '</dt><dd><a href="tel:' + telLien(MOBILE) + '">' + nbsp(MOBILE) + '</a></dd>' : '') +
      (!TEL ? '<dt class="petites">Téléphone</dt><dd class="vide">Ici, votre numéro</dd>' : '') +
      (F.mail ? '<dt class="petites">Courriel</dt><dd><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></dd>' : '') +
      (F.instagram ? '<dt class="petites">Instagram</dt><dd><a href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">@' + e(F.instagram) + '</a></dd>' : '') +
      (F.facebook ? '<dt class="petites">Facebook</dt><dd><a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">' + e(F.facebook) + '</a></dd>' : '') +
      '</dl>' + (com.length ? '<p class="ve-com">On vient aussi de ' + com.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.</p>' : '') + '</div>';
    /* les horaires de la semaine, le jour même en rehaut */
    h += '<div class="ve-h ap" style="--d:1"><p class="petites">Les horaires</p><table class="hor"><thead><tr><th></th><th class="petites">Déjeuner</th><th class="petites">Dîner</th></tr></thead><tbody>' + JOURS.map(function (j, i) {
      var cel = function (s) {
        if (!HOR) return '<td class="vide"><i></i></td>';
        var x = HOR[i].filter(function (r) { return service(r) === s; });
        return x.length ? '<td>' + x.map(function (r) { return nbsp(plage(r)); }).join('<br>') + '</td>' : '<td class="ferme">fermé</td>';
      };
      return '<tr' + (i === NOW.j ? ' class="auj"' : '') + '><th>' + maj(j) + (i === NOW.j ? '<small>aujourd’hui</small>' : '') + '</th>' + cel('midi') + cel('soir') + '</tr>';
    }).join('') + '</tbody></table>' + (HOR ? '' : '<p class="note">Ici, vos horaires : le midi, le soir, les jours de fermeture. L’état « ouvert » ou « fermé » se calculera tout seul.</p>') + '</div></div>';
    h += fig(PH.venir, 'Le village', VILLE ? 'Le chemin de la maison.' : 'Le chemin de la maison.', 've-ph', '100vw', false, 0.12);
    h += '</section>';
    return h;
  }

  function pied() {
    var cr = (F.credits || []).join(', ');
    return '<footer class="pied">' + FLEURON + '<p class="pied-nom">' + e(NOM) + '</p><p class="petites">' + e(LIGNE) + '</p>' +
      '<nav class="pied-nav" aria-label="Pages">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '"><i>' + ROM[i] + '</i> ' + p[1] + '</a>'; }).join('') + '</nav>' +
      '<p class="pied-plus">Ce site compte cinq pages ; il peut en avoir autant que vous le souhaitez : les menus de fêtes, la carte des vins complète, les groupes et séminaires, les bons cadeaux, la vente à emporter, l’actualité de la maison.</p>' +
      (cr ? '<p class="pied-cr">Photographies d’illustration : ' + e(cr) + ' (Pexels), à remplacer par les vôtres.</p>' : '') +
      '<div class="pied-kz"><p>Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a>' +
      '<p class="pied-fin">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  var PAGES = [['accueil', 'Accueil'], ['carte', 'La carte'], ['maison', 'La maison'], ['reserver', 'Réserver'], ['venir', 'Venir']];

  /* ---------------- écrire la page ---------------- */
  var corps = '<div class="apercu"><p>Aperçu préparé pour ' + e(NOM) + ' : textes, photos, couleurs, pages, tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete" id="tete"><nav class="tete-nav" aria-label="Pages">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '"><i>' + ROM[i] + '</i>' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<a class="tete-nom" href="#accueil" data-page="accueil"><span>' + e(NOM) + '</span><small>' + e(LIGNE) + '</small></a>' +
    '<div class="tete-d">' + (ST ? '<span class="tete-etat ' + (ST.ouvert ? 'ouvert' : 'ferme') + '"><span class="marque"></span>' + (ST.ouvert ? 'Ouvert' : 'Fermé') + '</span>' : '') + '<a class="bt plein petit" href="#reserver" data-page="reserver">Réserver</a>' +
    '<button class="menu-b" id="menu-b" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<main id="main">' + accueil() + carte() + maison() + reserver() + venir() + '</main>' + pied() +
    '<div class="menu" id="menu" hidden><div class="menu-f"><p class="petites">' + e(NOM) + '</p><nav aria-label="Pages">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '"><i>' + ROM[i] + '</i>' + p[1] + '</a>'; }).join('') + '</nav>' +
    (TEL ? '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '') + '<button class="bt menu-x" type="button" id="menu-x">Fermer</button></div></div>' +
    '<div class="cadre" aria-hidden="true"><i></i></div><div class="grain" aria-hidden="true"></div>' +
    '<div class="tourne" id="tourne" aria-hidden="true"><div class="feuille"><div class="f-in"><p class="f-n"></p><p class="f-t"></p>' + FLEURON + '<p class="petites f-nom">' + e(NOM) + '</p></div><span class="f-ombre"></span></div></div>';
  // l'ouverture (voir tout en bas) : le cadre de filets se trace, le fleuron, puis le nom se compose
  var ouv = H.classList.contains('chargement') ? '<svg class="ouv-cadre" id="ouv-cadre" aria-hidden="true"><path class="o1" pathLength="1"/><path class="o1" pathLength="1"/><path class="o2" pathLength="1"/><path class="o2" pathLength="1"/></svg>' +
    FLEURON.replace('class="fleuron"', 'class="ouv-fleuron" id="ouv-fleuron"') : '';
  D.body.insertAdjacentHTML('afterbegin', corps + ouv);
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
  /* le nom en très grand : taille réglée sur sa longueur */
  var lg = NOM.length;
  H.style.setProperty('--nom-k', String(clamp(14 / Math.max(lg, 8), 0.42, 1.2).toFixed(3)));
  if (lg > 22) H.classList.add('nom-long');

  /* ---------------- le mouvement ---------------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    try { lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 }); } catch (x) { lenis = null; }
  }
  function sy() { return lenis ? lenis.animatedScroll : (window.pageYOffset || 0); }
  var TETE = $('#tete');
  function teteH() { return TETE ? TETE.offsetHeight : 0; }
  function aller(id, immediat) {
    var el = D.getElementById(id); if (!el) return;
    var n = el.querySelector('.chap-n') || el;
    var y = id === 'accueil' ? 0 : n.getBoundingClientRect().top + (window.pageYOffset || 0) - teteH() - Math.min(70, VH * 0.07);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
  }

  /* apparitions */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function guetter() {
    $$('.ap, .ph, .titre-mots, .filet, .fleuron, .volet').forEach(function (el) { if (io && !CALME) io.observe(el); else el.classList.add('vu'); });
  }

  /* mesures, prises hors du défilement (au chargement, au redimensionnement, quand la page change de hauteur) */
  var PAR = [], SECT = [], PLI = null, pliY = 0, pliH = 0, VH = window.innerHeight, VW = window.innerWidth;
  function mesurer() {
    VH = window.innerHeight; VW = window.innerWidth;
    var s = window.pageYOffset || 0;
    PAR = $$('.ph[data-par]').map(function (f) {
      var r = f.getBoundingClientRect();
      return { el: f.querySelector('.ph-p'), y: r.top + s, h: r.height, k: +f.getAttribute('data-par'), v: null };
    });
    SECT = PAGES.map(function (p) { var el = D.getElementById(p[0]); return el ? el.getBoundingClientRect().top + s : 0; });
    PLI = $('#pli');
    if (PLI) { var r2 = PLI.getBoundingClientRect(); pliY = r2.top + s; pliH = r2.height; }
    dessiner(true);
  }
  var dernier = -1, pageAct = -1, colle = null;
  var VG = $('.v-g'), VD = $('.v-d'), OMB = $$('.pli .ombre');
  var verti = false;
  function dessiner(force) {
    var y = sy();
    if (!force && y === dernier) return;
    dernier = y;
    /* parallaxe légère des photos visibles */
    for (var i = 0; i < (FIG ? 0 : PAR.length); i++) {
      var p = PAR[i];
      if (y + VH < p.y - 50 || y > p.y + p.h + 50) continue;
      var t = ((y + VH / 2) - (p.y + p.h / 2)) / (VH + p.h);
      var v = Math.round(-t * p.k * p.h * 10) / 10;
      if (v !== p.v) { p.v = v; p.el.style.transform = 'translate3d(0,' + v + 'px,0)'; }
    }
    /* la carte se déplie : le volet gauche d'abord, puis le droit */
    if (PLI && !CALME && !verti) {
      var deb = pliY - VH * 0.6, fin = pliY - Math.max(teteH() + 30, (VH - pliH) / 2 + 30);
      if (fin <= deb + 120) fin = deb + Math.max(260, VH * 0.5);
      var q = FIG ? 1 : clamp((y - deb) / (fin - deb), 0, 1);
      var qg = lisse(q / 0.55), qd = lisse((q - 0.45) / 0.55);
      var ag = 180 * (1 - qg), ad = 180 * (1 - qd);
      if (verti) {
        VG.style.transform = 'translateZ(' + (2 * (1 - qg)).toFixed(2) + 'px) rotateX(' + (-ag).toFixed(2) + 'deg)';
        VD.style.transform = 'translateZ(' + (1 - qd).toFixed(2) + 'px) rotateX(' + ad.toFixed(2) + 'deg)';
      } else {
        VG.style.transform = 'translateZ(' + (2 * (1 - qg)).toFixed(2) + 'px) rotateY(' + ag.toFixed(2) + 'deg)';
        VD.style.transform = 'translateZ(' + (1 - qd).toFixed(2) + 'px) rotateY(' + (-ad).toFixed(2) + 'deg)';
      }
      if (OMB[0]) OMB[0].style.opacity = (Math.sin(ag * Math.PI / 180) * 0.5).toFixed(3);
      if (OMB[2]) OMB[2].style.opacity = (Math.sin(ad * Math.PI / 180) * 0.5).toFixed(3);
      if (OMB[1]) OMB[1].style.opacity = ((1 - qd) * 0.18).toFixed(3);
      PLI.classList.toggle('ouverte', q >= 1);
    }
    /* la page en cours dans le menu */
    var n = 0;
    for (var k = 0; k < SECT.length; k++) if (y + VH * 0.35 >= SECT[k]) n = k;
    if (n !== pageAct) {
      pageAct = n;
      $$('[data-page]').forEach(function (l) { l.classList.toggle('actif', l.getAttribute('data-page') === PAGES[n][0] && !l.classList.contains('bt')); });
    }
    var c = y > 30;
    if (c !== colle) { colle = c; TETE.classList.toggle('colle', c); }
  }
  function boucle(t) {
    if (lenis) lenis.raf(t);
    dessiner(false);
    requestAnimationFrame(boucle);
  }

  /* ---------------- la feuille qui tourne (changement de page) ---------------- */
  var TOURNE = $('#tourne'), FEUILLE = TOURNE && $('.feuille', TOURNE), occupe = false;
  function tourner(id) {
    var i = PAGES.map(function (p) { return p[0]; }).indexOf(id);
    if (CALME || !FEUILLE || occupe) { aller(id); return; }
    occupe = true;
    $('.f-n', TOURNE).textContent = ROM[i];
    /* 10/12 : la feuille ne répète plus le mot de l'onglet touché (le chapitre l'affiche juste après) : le numéro et le nom de la maison suffisent */
    $('.f-t', TOURNE).textContent = '';
    TOURNE.style.perspective = Math.max(2400, VW * 2.6) + 'px';
    TOURNE.classList.remove('b'); TOURNE.classList.add('on', 'a');
    if (lenis) lenis.stop();
    setTimeout(function () {
      aller(id);
      if (lenis) lenis.start();
      dessiner(true);
      TOURNE.classList.remove('a'); void FEUILLE.offsetWidth; TOURNE.classList.add('b');
      setTimeout(function () { TOURNE.classList.remove('on', 'b'); occupe = false; }, 760);
    }, 640);
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[data-page]');
    if (!l) return;
    ev.preventDefault();
    var id = l.getAttribute('data-page');
    if (!MENU.hidden) fermerMenu(true);
    tourner(id);
    try { history.replaceState(null, '', '#' + id); } catch (x) {}
  });

  /* ---------------- le menu du téléphone : une feuille posée sur la page ---------------- */
  var MENU = $('#menu'), MB = $('#menu-b');
  function ouvrirMenu() { MENU.hidden = false; void MENU.offsetWidth; MENU.classList.add('ouvert'); MB.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var l = $('a', MENU); if (l) l.focus(); }
  function fermerMenu(vite) {
    MENU.classList.remove('ouvert'); MB.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start();
    if (vite) MENU.hidden = true; else setTimeout(function () { if (!MENU.classList.contains('ouvert')) MENU.hidden = true; }, 520);
  }
  MB.addEventListener('click', ouvrirMenu);
  $('#menu-x').addEventListener('click', function () { fermerMenu(); MB.focus(); });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !MENU.hidden) { fermerMenu(); MB.focus(); } });

  /* ---------------- la carte : saisons et photos des plats ---------------- */
  var saisonAct = SAISON;
  function brancherPlats() {
    $$('.pli .volet').forEach(function (v, iv) {
      $$('.plat', v).forEach(function (b) {
        var montrer = function () {
          var c = carteDe(saisonAct)[iv][+b.getAttribute('data-i')];
          if (!c || !c[2]) return;
          $$('.plat', v).forEach(function (x) { x.classList.toggle('choisi', x === b); });
          var box = $('.v-ph', v), old = $('img', box);
          if (old && old.getAttribute('data-k') === c[2]) return;
          var im = D.createElement('img');
          im.alt = c[0]; im.decoding = 'async'; im.setAttribute('data-k', c[2]);
          im.src = '../_commun/photos/' + c[2] + '-800.webp';
          im.className = 'entre';
          box.insertBefore(im, box.firstChild.nextSibling);
          var fini = function () { im.classList.remove('entre'); setTimeout(function () { if (old && old.parentNode) old.parentNode.removeChild(old); }, 700); };
          if (im.complete) requestAnimationFrame(fini); else { im.onload = fini; im.onerror = fini; }
        };
        b.addEventListener('click', montrer);
        b.addEventListener('mouseenter', montrer);
        b.addEventListener('focus', montrer);
      });
    });
  }
  $$('.saison').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = +b.getAttribute('data-s');
      if (s === saisonAct) return;
      saisonAct = s;
      $$('.saison').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      var c = carteDe(s);
      PLI.classList.add('efface');
      setTimeout(function () {
        $$('.pli .volet').forEach(function (v, iv) {
          $('.v-l', v).innerHTML = listeHtml(c[iv]);
          var box = $('.v-ph', v), im = $('img', box);
          if (c[iv][0][2]) { im.removeAttribute('srcset'); im.src = '../_commun/photos/' + c[iv][0][2] + '-800.webp'; im.setAttribute('data-k', c[iv][0][2]); }
        });
        brancherPlats();
        PLI.classList.remove('efface');
      }, CALME ? 0 : 420);
    });
  });

  /* ---------------- réserver ---------------- */
  var R = { j: null, s: null, n: 2, nom: '', mot: '' };
  var JOURS_L = [];
  (function () {
    for (var n = 0; n < 14; n++) {
      var d = jourPlus(n), sv = servicesDu(d.j);
      sv = sv.map(function (x) { return { s: x.s, r: x.r, passe: n === 0 && x.r ? NOW.min > x.r[1] - 45 : (n === 0 && !x.r ? (x.s === 'midi' ? NOW.min > 14 * 60 : NOW.min > 21 * 60 + 30) : false) }; });
      var ouvert = sv.some(function (x) { return !x.passe; });
      JOURS_L.push({ d: d, sv: sv, ouvert: ouvert });
    }
  })();
  function jourTxt(d, court) {
    var n = d.n;
    var base = JOURS[d.j] + ' ' + d.jour + (court ? '' : ' ' + MOIS[d.mois]);
    return n === 0 ? 'aujourd’hui, ' + base : n === 1 ? 'demain, ' + base : base;
  }
  var EJ = $('#jours'), ES = $('#servs'), EC = $('#couv'), EE = $('#r-env');
  EJ.innerHTML = JOURS_L.map(function (x, i) {
    return '<button type="button" class="jr-b' + (x.ouvert ? '' : ' ferme') + '" data-i="' + i + '"' + (x.ouvert ? '' : ' disabled') + ' aria-pressed="false"><small>' + (i === 0 ? 'auj.' : JOURS[x.d.j].slice(0, 3) + '.') + '</small><b>' + x.d.jour + '</b><small>' + (x.ouvert ? MOIS_C[x.d.mois] : 'fermé') + '</small></button>';
  }).join('');
  EC.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" class="cv-b" data-n="' + n + '" aria-pressed="false">' + (n === 9 ? '9 et +' : n) + '</button>'; }).join('');
  function choisirJour(i) {
    R.j = i;
    $$('.jr-b', EJ).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === i ? 'true' : 'false'); });
    var x = JOURS_L[i];
    ES.innerHTML = x.sv.map(function (s, k) {
      return '<button type="button" class="sv-b" data-k="' + k + '"' + (s.passe ? ' disabled' : '') + ' aria-pressed="false"><b>' + (s.s === 'midi' ? 'Déjeuner' : 'Dîner') + '</b><small>' + (s.passe ? 'service passé' : (s.r ? nbsp(plage(s.r)) : (s.s === 'midi' ? 'le midi' : 'le soir'))) + '</small></button>';
    }).join('');
    var libre = x.sv.map(function (s, k) { return s.passe ? -1 : k; }).filter(function (k) { return k >= 0; });
    var garde = R.s && x.sv.some(function (s, k) { return s.s === R.s && !s.passe; }) ? R.s : (x.sv[libre[0]] || {}).s;
    R.s = garde;
    $$('.sv-b', ES).forEach(function (b) {
      var s = x.sv[+b.getAttribute('data-k')];
      b.setAttribute('aria-pressed', s.s === R.s ? 'true' : 'false');
      b.addEventListener('click', function () { R.s = s.s; $$('.sv-b', ES).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); phrase(); });
    });
    phrase();
  }
  $$('.jr-b', EJ).forEach(function (b) { b.addEventListener('click', function () { choisirJour(+b.getAttribute('data-i')); }); });
  $$('.cv-b', EC).forEach(function (b) {
    b.addEventListener('click', function () { R.n = +b.getAttribute('data-n'); $$('.cv-b', EC).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); phrase(); });
  });
  $('#r-nom').addEventListener('input', function () { R.nom = this.value.trim(); phrase(); });
  $('#r-mot').addEventListener('input', function () { R.mot = this.value.trim(); phrase(); });
  function remplir(id, txt, vide) {
    var el = D.getElementById(id);
    if (el.textContent === txt) return;
    el.textContent = txt; el.classList.toggle('vide', !!vide);
    el.classList.remove('encre'); void el.offsetWidth; el.classList.add('encre');
  }
  function phrase() {
    var x = JOURS_L[R.j];
    var couv = R.n >= 9 ? 'plus de 8 couverts' : R.n + (R.n > 1 ? ' couverts' : ' couvert');
    var sv = x && x.sv.filter(function (s) { return s.s === R.s; })[0];
    remplir('t-couv', couv);
    remplir('t-jour', x ? jourTxt(x.d) : '…');
    remplir('t-serv', R.s ? (R.s === 'midi' ? 'déjeuner' : 'dîner') : '…');
    remplir('t-nom', R.nom || 'votre nom', !R.nom);
    D.getElementById('t-mot').innerHTML = R.mot ? ' Un mot : <i class="trou">' + e(R.mot) + '</i>' : '';
    D.getElementById('grand').hidden = R.n < 9;
    var txt = 'Bonjour, je souhaiterais réserver une table pour ' + (R.n >= 9 ? 'plus de 8 personnes' : R.n + (R.n > 1 ? ' personnes' : ' personne')) + ' ' + (x ? (x.d.n < 2 ? jourTxt(x.d).replace(', ', ', le ') : 'le ' + jourTxt(x.d)) : '') +
      (R.s ? ', pour le ' + (R.s === 'midi' ? 'déjeuner' : 'dîner') + (sv && sv.r ? ' (' + plage(sv.r) + ')' : '') : '') + (R.nom ? ', au nom de ' + R.nom : '') + '.' + (R.mot ? ' ' + R.mot + '.' : '') + ' Merci !';
    var h = '';
    if (MOBILE) h += '<a class="bt plein" href="sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(txt) + '">Envoyer la demande par SMS</a>';
    if (TEL) h += '<a class="bt' + (MOBILE ? '' : ' plein') + '" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>';
    if (F.mail) h += '<a class="bt" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent('Réservation') + '&body=' + encodeURIComponent(txt) + '">Écrire un courriel</a>';
    if (!h) h = '<span class="bt vide">Ici, votre numéro : la demande partira par SMS</span>';
    EE.innerHTML = h;
  }
  var premier = 0; while (premier < JOURS_L.length && !JOURS_L[premier].ouvert) premier++;
  $$('.cv-b', EC)[1].setAttribute('aria-pressed', 'true');
  choisirJour(premier < JOURS_L.length ? premier : 0);

  /* ---------------- le départ ---------------- */
  function demarrer() {
    H.classList.add('pret');
    guetter();
    mesurer();
    if ('ResizeObserver' in window) {
      var t0 = null;
      new ResizeObserver(function () { clearTimeout(t0); t0 = setTimeout(mesurer, 120); }).observe(D.body);
    }
    window.addEventListener('resize', function () {
      var v = window.innerWidth < 900;
      if (v && !verti) $$('.pli .volet, .pli .ombre').forEach(function (x) { x.style.transform = ''; x.style.opacity = ''; });
      verti = v; dernier = -1; mesurer();
    });
    requestAnimationFrame(boucle);
  }
  verti = window.innerWidth < 900;
  brancherPlats();
  if (location.hash) { var h0 = location.hash.slice(1); if (D.getElementById(h0)) setTimeout(function () { aller(h0); }, 60); }
  /* ---------------- l'ouverture : la carte se compose ----------------
     Pendant le chargement (polices, photo d'accueil décodée), sur le papier nu, le double filet du cadre se trace autour de
     l'écran (il part du haut et se referme en bas), le fleuron se dessine au centre, puis le nom de la maison se compose
     mot à mot dans la typographie du titre. Quand tout est prêt, le fleuron et le nom glissent à leur place dans l'accueil
     (ils deviennent le fleuron et le titre), le tracé devient le cadre de la page, les photos se découvrent et les lignes
     de l'accueil arrivent. ?gel=0..2 fige une image (captures) ; ?sansbonjour et ?calme=1 sautent l'ouverture. */
  var OC = $('#ouv-cadre'), OF = $('#ouv-fleuron');
  if (H.classList.contains('chargement') && OC) (function () {
    if (lenis) lenis.stop();
    var surAccueil = !location.hash || location.hash === '#accueil';
    var HE = $('#accueil .heros'), NOMH = $('.h-nom', HE), FLH = $('.fleuron', HE), CADRE = $('.cadre'), CI = $('.cadre i');
    var MAIN = $('#main'), TT = $('#tete'), AP = $('.apercu'), PIED = $('.pied');
    // l'accueil est posé d'avance (caché) : le titre et le fleuron sont déjà à leur place, les autres lignes arriveront
    var aps = $$('.ap', HE), lignes = [];
    aps.forEach(function (a) { a.style.transition = 'none'; a.classList.add('vu'); });
    if (NOMH) { NOMH.classList.add('vu'); NOMH.style.opacity = '0'; }
    if (FLH) { FLH.classList.add('vu'); FLH.style.opacity = '0'; }
    aps.forEach(function (a) { Array.prototype.forEach.call(a.children, function (c) { if (c !== NOMH && c !== FLH) { lignes.push(c); c.style.opacity = '0'; } }); });
    // le nom du chargement : une copie du titre, mot à mot
    var CL = D.createElement('div');
    CL.className = 'ouv-nom'; CL.setAttribute('aria-hidden', 'true');
    CL.innerHTML = NOMH ? NOMH.innerHTML : e(NOM);
    D.body.appendChild(CL);
    var MOTS = $$('.mo > span', CL), nM = MOTS.length, MOTSH = NOMH ? $$('.mo', NOMH) : [];
    var CHEM = $$('path', OC), FP = $$('path', OF).filter(function (x) { return !x.classList.contains('plein'); }), FPL = $('.plein', OF);
    var parti = false;
    var im = $('#accueil .heros img');
    function rendu(p, q) {
      var W = innerWidth, Hh = innerHeight, cs = getComputedStyle(CADRE), m = parseFloat(cs.top) || 0;
      // le double filet : deux moitiés partent du milieu du haut et se rejoignent au milieu du bas
      OC.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); OC.setAttribute('width', W); OC.setAttribute('height', Hh);
      [[m + 0.5, cs.borderTopColor, sortie(seg(p, 0, 0.7))], [m + 5.5, getComputedStyle(CI).borderTopColor, sortie(seg(p, 0.14, 0.84))]].forEach(function (f, k) {
        var a = f[0], x0 = a, x1 = W - a, y0 = a, y1 = Hh - a, cx = W / 2;
        CHEM[k * 2].setAttribute('d', 'M' + cx + ' ' + y0 + 'H' + x0 + 'V' + y1 + 'H' + cx);
        CHEM[k * 2 + 1].setAttribute('d', 'M' + cx + ' ' + y0 + 'H' + x1 + 'V' + y1 + 'H' + cx);
        CHEM[k * 2].style.stroke = CHEM[k * 2 + 1].style.stroke = f[1];
        CHEM[k * 2].style.strokeDashoffset = CHEM[k * 2 + 1].style.strokeDashoffset = String(1 - f[2]);
      });
      // le titre : sa typographie, l'étendue de ses mots
      var r = NOMH ? NOMH.getBoundingClientRect() : { left: W * 0.1, top: Hh * 0.45, width: W * 0.8, height: 60 };
      if (NOMH) {
        var c = getComputedStyle(NOMH), st = CL.style;
        st.fontFamily = c.fontFamily; st.fontSize = c.fontSize; st.fontWeight = c.fontWeight; st.letterSpacing = c.letterSpacing;
        st.lineHeight = c.lineHeight; st.textAlign = c.textAlign; st.color = c.color;
      }
      CL.style.width = r.width + 'px'; CL.style.left = r.left + 'px'; CL.style.top = r.top + 'px';
      var tg = 1e5, td = -1e5, th = 1e5, tb = -1e5;
      MOTSH.forEach(function (x) { var b = x.getBoundingClientRect(); tg = Math.min(tg, b.left); td = Math.max(td, b.right); th = Math.min(th, b.top); tb = Math.max(tb, b.bottom); });
      if (!MOTSH.length) { tg = r.left; td = r.left + r.width; th = r.top; tb = r.top + r.height; }
      var tw = td - tg, hn = tb - th, s0 = Math.min(1, W * 0.84 / Math.max(1, tw));
      // au départ, le fleuron et le nom sont groupés au centre de l'écran
      var gH = 24 + 26 + hn * s0, gT = Hh / 2 - gH / 2;
      var k = surAccueil ? doux(seg(q, 0.08, 0.68)) : 0;
      var ncx = W / 2 + ((tg + td) / 2 - W / 2) * k, ncy = gT + 50 + hn * s0 / 2 + ((th + tb) / 2 - (gT + 50 + hn * s0 / 2)) * k;
      CL.style.transformOrigin = ((tg + td) / 2 - r.left).toFixed(1) + 'px ' + ((th + tb) / 2 - r.top).toFixed(1) + 'px';
      CL.style.transform = 'translate3d(' + (ncx - (tg + td) / 2).toFixed(1) + 'px,' + (ncy - (th + tb) / 2).toFixed(1) + 'px,0) scale(' + (s0 + (1 - s0) * k).toFixed(4) + ')';
      MOTS.forEach(function (x, i) {
        var a = 0.34 + i * 0.3 / Math.max(1, nM);
        x.style.transform = 'translate3d(0,' + (108 * (1 - sortie(seg(p, a, a + 0.36)))).toFixed(1) + '%,0)';
      });
      // le fleuron
      var fx = W / 2, fy = gT + 12, fr = FLH && surAccueil ? FLH.getBoundingClientRect() : null;
      if (fr) { fx += (fr.left + fr.width / 2 - fx) * k; fy += (fr.top + fr.height / 2 - fy) * k; }
      OF.style.transform = 'translate3d(' + (fx - 59).toFixed(1) + 'px,' + (fy - 12).toFixed(1) + 'px,0)';
      var dess = String(1 - sortie(seg(p, 0.08, 0.55)));
      FP.forEach(function (x) { x.style.strokeDashoffset = dess; });
      FPL.style.opacity = String(seg(p, 0.45, 0.6));
      // la page arrive : l'en-tête, les photos qui se découvrent, les lignes de l'accueil une à une
      var fond = String(seg(q, 0.3, 0.45));
      MAIN.style.opacity = fond;
      if (PIED) PIED.style.opacity = fond;
      var bandeau = String(seg(q, 0.45, 0.85));
      if (TT) TT.style.opacity = bandeau;
      if (AP) AP.style.opacity = bandeau;
      lignes.forEach(function (x, i) { var v = sortie(seg(q, 0.52 + i * 0.05, 0.82 + i * 0.05)); x.style.opacity = String(v); x.style.transform = 'translate3d(0,' + ((1 - v) * 16).toFixed(1) + 'px,0)'; });
      if (q >= 0.4 && !parti) { parti = true; demarrer(); }
      // le tracé devient le cadre ; la copie du nom et du fleuron cède la place aux vrais
      if (surAccueil) {
        var v2 = seg(q, 0.8, 0.95);
        if (NOMH) NOMH.style.opacity = String(v2);
        if (FLH) FLH.style.opacity = String(v2);
        CL.style.opacity = OF.style.opacity = String(1 - seg(q, 0.86, 0.98));
        if (!FLH) OF.style.opacity = String(1 - seg(q, 0, 0.3));
      } else CL.style.opacity = OF.style.opacity = String(1 - seg(q, 0.1, 0.5));
    }
    function fin() {
      [OC, OF, CL].forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
      H.classList.remove('chargement');
      [MAIN, PIED, TT, AP, NOMH, FLH].concat(lignes).forEach(function (x) { if (x) { x.style.removeProperty('opacity'); x.style.removeProperty('transform'); } });
      aps.forEach(function (a) { a.style.removeProperty('transition'); });
      if (!parti) demarrer();
      if (lenis) lenis.start();
    }
    ouvrir({ attendre: [D.fonts && D.fonts.ready, im && im.decode ? im.decode() : null], duree: 1000, tr: 1400, rendu: rendu, fin: fin });
  })();
  else {
    [OC, OF].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); });
    H.classList.remove('chargement');
    demarrer();
  }

  // le chargement : p (0 à 1) avance avec ce qu'on attend (au moins 0,9 s, au plus 2 s), puis q (0 à 1) joue la transition
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(location.search), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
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
})();
