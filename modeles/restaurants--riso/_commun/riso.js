/* Restaurants, DA « L'imprimé riso » (restaurants--riso, 09/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le site est un menu imprimé en risographie : papier crème, trois encres superposées (sombre c, vive m, claire j),
   vraies photos tramées en points (une couche par encre, _outils/trame.py), calage qui glisse au défilement et se recale.
   Ouverture : l'accueil s'imprime en trois passages. Entre deux pages, la feuille repasse dans la machine.
   Jeux : la carte qu'on feuillette (plat du jour selon le jour réel), « On réserve ? » (un ticket s'imprime, part par SMS
   ou appel depuis le téléphone du visiteur), le tampon ouvert ou fermé selon l'heure de Paris.
   Script classique, sans module : la page s'ouvre aussi depuis le disque. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var mg = Q.match(/[?&]gel=([\d.]+)/), GEL = mg ? +mg[1] : null;
  var PH = F.ph || {};
  var PRO = F.photos || [];
  var TYPE = F.type || 'bistrot';
  var SEMENCE = F.h || 7;
  var NOM = F.nom || 'Votre restaurant';
  var MET = F.metier || 'Restaurant';
  var VILLE = F.ville || '';
  var MOBILE = F.mobile || '';
  var TEL = F.mobile || F.fixe || '';
  var lieu = MET + (VILLE ? ' à ' + VILLE : '');

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nbsp(s) { return e(s).replace(/(\d) (h|€|couverts?|personnes?)/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function hache(s) { var h = 7; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- les photos tramées ---------------- */
  /* une photo = trois couches de points (j, m, c), colorées par la palette et superposées en « multiplier » */
  function base(k) { return typeof k === 'object' ? k.f : '../_commun/trames/' + k; }
  function ratio(k) { if (typeof k === 'object') return k.l / k.h; var d = F.dim && F.dim[k]; return d ? d[0] / d[1] : 1.5; }
  var nFig = 0;
  function riso(k, alt, cls, tot) {
    if (!k) return '';
    var b = base(k), n = nFig++;
    var pos = F.cad && typeof k === 'string' && F.cad[k] ? ' style="--pos:' + F.cad[k] + '"' : '';
    var couches = ['j', 'm', 'c'].map(function (c) {
      return '<span class="enc ' + c + '"><img src="' + b + '-' + c + '.webp" alt="" ' + (tot ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async"><i></i></span>';
    }).join('');
    return '<figure class="riso ' + (cls || '') + '" data-n="' + n + '" role="img" aria-label="' + e(alt) + '"' + pos + '>' + couches + '</figure>';
  }
  function ph(k) { return PH[k]; }
  /* les photos du restaurant passent avant les photos d'illustration */
  var ORDRE_PRO = ['heros', 'salle', 'heros2', 'maison-1', 'venir', 'resa', 'maison-2', 'maison-3', 'soir', 'midi'];
  ORDRE_PRO.forEach(function (k, i) { if (PRO[i]) PH[k] = PRO[i]; });

  /* un titre imprimé en deux encres mal calées */
  function imp(txt, tag, cls, attrs) {
    tag = tag || 'h2';
    var t = e(txt).split(' ').map(function (m) { return '<span class="mot">' + m + '</span>'; }).join(' ');
    return '<' + tag + ' class="imp ' + (cls || '') + '"' + (attrs || '') + '><span class="imp-a">' + t + '</span><span class="imp-b" aria-hidden="true">' + t + '</span></' + tag + '>';
  }

  /* formes pleines découpées */
  function rosace(n, r1, r2) {
    var p = '', i, a, rr, pts = n * 2;
    for (i = 0; i <= pts * 6; i++) {
      a = i / (pts * 6) * Math.PI * 2;
      rr = r2 + (r1 - r2) * (0.5 + 0.5 * Math.cos(a * n));
      p += (i ? 'L' : 'M') + (100 + rr * Math.cos(a)).toFixed(1) + ' ' + (100 + rr * Math.sin(a)).toFixed(1);
    }
    return p + 'Z';
  }
  var FORMES = {
    disque: '<circle cx="100" cy="100" r="100"/>',
    demi: '<path d="M0 100a100 100 0 0 1 200 0z"/>',
    rosace: '<path d="' + rosace(14, 100, 90) + '"/>',
    fleur: '<path d="' + rosace(8, 100, 74) + '"/>',
    arche: '<path d="M0 200V100a100 100 0 0 1 200 0v100z"/>',
    quart: '<path d="M0 0h200a0 0 0 0 1 0 0A200 200 0 0 1 0 200z"/>',
    pilule: '<rect x="0" y="40" width="200" height="120" rx="60"/>',
    goutte: '<path d="M100 0C150 60 190 100 190 140a90 60 0 0 1-180 0C10 100 50 60 100 0z"/>'
  };
  function forme(nom, encre, cls) {
    return '<svg class="forme f-' + nom + ' ' + (cls || '') + '" data-encre="' + encre + '" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><g>' + FORMES[nom] + '</g></svg>';
  }

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var JOURS_C = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  var JOURS_L = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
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
  var HOR = null;
  if (F.horaires) {
    HOR = JOURS.map(function (j) {
      var s = String(F.horaires[j] || '').toLowerCase().replace(/minuit/g, '24 h'), r = [], re = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/g, m;
      while ((m = re.exec(s))) { var d0 = (+m[1]) * 60 + (+(m[2] || 0)), f0 = (+m[3]) * 60 + (+(m[4] || 0)); if (f0 <= d0) f0 += 1440; r.push([d0, f0]); }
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
    for (k = 0; k < veille.length; k++) if (veille[k][1] > 1440 && m < veille[k][1] - 1440) return { ouvert: true, mot: 'Ouvert', txt: 'jusqu’à ' + hTxt(veille[k][1]) };
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (m >= r[0] && m < r[1]) return { ouvert: true, mot: 'Ouvert', txt: (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ', jusqu’à ' + hTxt(r[1]) }; }
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (r[0] > m) return { ouvert: false, mot: 'Fermé', txt: 'on ouvre ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' à ' + hTxt(r[0]) }; }
    for (var n = 1; n <= 7; n++) {
      var jj = (j + n) % 7;
      if (HOR[jj].length) { r = HOR[jj][0]; return { ouvert: false, mot: 'Fermé', txt: 'on rouvre ' + (n === 1 ? 'demain' : JOURS[jj]) + ' ' + (service(r) === 'midi' ? 'midi' : 'soir') + ', à ' + hTxt(r[0]) }; }
    }
    return null;
  }
  var ST = statut();
  function ouvertLe(j) { return !HOR || HOR[j].length > 0; }
  /* le tampon : encre vive si ouvert, encre sombre si fermé ; un emplacement honnête sans horaires */
  function tampon(cls) {
    var mot = ST ? ST.mot : 'Ouvert ?', sous = ST ? ST.txt : 'ici, d’après vos horaires';
    return '<div class="tampon ' + (ST ? (ST.ouvert ? 'ouvert' : 'ferme') : 'attente') + ' ' + (cls || '') + '" role="status"><span class="t-bord"><b>' + e(mot) + '</b><small>' + nbsp(sous) + '</small></span></div>';
  }
  function etatTexte() { return ST ? ST.mot + ', ' + ST.txt : 'Ouvert ou fermé : calculé d’après vos horaires'; }

  /* ---------------- les textes selon le type de maison ---------------- */
  var TEXTES = {
    bistrot: { court: 'Le bistrot', accroche: 'Une ardoise qui change avec le marché, des assiettes généreuses et un comptoir où l’on se sent vite chez soi.', salle: 'Des tables serrées comme il faut, le bruit joyeux des couverts, le plat du jour annoncé de vive voix.', pages: ['Le menu du midi', 'Les vins au verre', 'Privatiser la salle', 'Les soirées'] },
    brasserie: { court: 'La brasserie', accroche: 'Les grands classiques servis comme il faut, du midi au soir, et une salle qui ne dort jamais vraiment.', salle: 'Une grande salle, des banquettes, le ballet des plateaux et le café serré au comptoir.', pages: ['Les fruits de mer', 'Le menu du midi', 'Les groupes', 'Le brunch du dimanche'] },
    traditionnel: { court: 'La maison', accroche: 'Une cuisine de saison, faite ici, avec des produits qu’on va chercher près de chez nous.', salle: 'Une salle où l’on prend le temps : le pain tiède, la carafe d’eau, une assiette qui sent bon.', pages: ['Les menus', 'Les produits et les producteurs', 'Les repas de famille', 'Les bons cadeaux'] },
    monde: { court: 'La cuisine', accroche: 'Des recettes de famille, des épices qui voyagent et des plats faits pour être partagés.', salle: 'Une salle chaleureuse, des plats qui arrivent fumants au milieu de la table, des parfums qui donnent faim dès la porte.', pages: ['Les plats à emporter', 'Les menus du midi', 'Les épices de la maison', 'Les soirées à thème'] },
    creperie: { court: 'La crêperie', accroche: 'Des galettes de sarrasin dorées au beurre, des crêpes qui sentent bon le sucre, et la bolée de cidre qui va avec.', salle: 'Le bruit du bilig, la pâte qui s’étale en un tour de main, la galette qui arrive croustillante sur les bords.', pages: ['Les galettes du moment', 'Les cidres', 'Les goûters', 'À emporter'] },
    cantine: { court: 'La cantine', accroche: 'Des assiettes à partager, une cuisine de quartier franche et joyeuse, et la table qu’on rallonge pour les copains.', salle: 'On s’assoit au coude à coude, on commande trois assiettes pour deux, on goûte tout et on recommence.', pages: ['Les assiettes du soir', 'Le brunch', 'Les vins nature', 'Les événements'] }
  };
  var T = TEXTES[TYPE] || TEXTES.bistrot;
  var DESC = F.description || T.accroche;
  var PREST = F.prestations || [];
  function a(p) { return PREST.indexOf(p) >= 0; }

  /* ---------------- la carte d'exemple (chaque plat avec la photo qui lui ressemble) ---------------- */
  var TOUS = [0, 1, 2, 3];
  var CARTES = {
    classique: {
      r: ['Entrées', 'Plats', 'Desserts'],
      e: [{ n: 'Salade de saison, fromage grillé', p: 'plat-01' }, { n: 'Crevettes sautées, salade d’agrumes', p: 'plat-04' }, { n: 'Salade du marché, vinaigrette maison', p: 'plat-03' }, { n: 'Salade verte, oignons rouges, croûtons', p: 'plat-07' }, { n: 'Tomates anciennes, huile d’olive', p: 'marche-03', s: [2, 3] }, { n: 'Velouté du moment, croûtons', s: [0, 3] }],
      p: [{ n: 'Magret de canard, carottes glacées', p: 'plat-02' }, { n: 'Tartare de bœuf, jaune d’œuf, pain grillé', p: 'plat-12' }, { n: 'Saumon rôti, asperges vertes', p: 'plat-09', s: [1, 2] }, { n: 'Pavé de saumon, galettes de pommes de terre', p: 'plat-13' }, { n: 'Grillade du jour, salade croquante', p: 'plat-08' }, { n: 'Omelette aux herbes, salade verte', p: 'plat-05' }, { n: 'Ragoût de bœuf, pâtes fraîches', p: 'plat-06', s: [0, 3] }],
      d: [{ n: 'Crème brûlée, tuile au chocolat', p: 'plat-11' }, { n: 'Tarte aux fraises', p: 'dessert-06', s: [1, 2] }, { n: 'Tarte aux fruits rouges, chantilly', p: 'dessert-01' }, { n: 'Tarte grillagée aux fruits rouges', p: 'dessert-04' }, { n: 'Tartelettes aux fruits', p: 'dessert-07' }, { n: 'Coupe glacée, fruits frais', p: 'dessert-09', s: [1, 2] }, { n: 'Sorbet à la mangue', p: 'dessert-10' }]
    },
    creperie: {
      r: ['Galettes', 'Crêpes', 'Boissons'],
      e: [{ n: 'Galette chèvre, miel et salade', p: 'crepe-05' }, { n: 'Galette complète : jambon, œuf, emmental', p: 'crepe-01' }, { n: 'Galette garnie du moment', p: 'crepe-04' }, { n: 'Galette andouille, moutarde à l’ancienne', p: 'crepe-01' }],
      p: [{ n: 'Crêpe aux fraises, coulis maison', p: 'crepe-06' }, { n: 'Crêpe Suzette, beurre à l’orange', p: 'crepe-03' }, { n: 'Crêpe coco, caramel au beurre salé', p: 'crepe-02' }, { n: 'Crêpe beurre et sucre', p: 'crepe-07' }, { n: 'Crêpes roulées, fraises fraîches', p: 'crepe-08' }],
      d: [{ n: 'Bolée de cidre brut' }, { n: 'Cidre doux à la pression' }, { n: 'Lait ribot' }, { n: 'Jus de pomme de la ferme' }]
    },
    cantine: {
      r: ['À grignoter', 'À partager', 'Pour finir'],
      e: [{ n: 'Tartines du moment', p: 'partage-08' }, { n: 'Figues, burrata et huile d’olive', p: 'partage-07', s: [2, 3] }, { n: 'Planche fromage et pain grillé', p: 'partage-06' }, { n: 'Petits légumes croquants, sauce aux herbes', p: 'monde-08' }],
      p: [{ n: 'Les assiettes du soir, au milieu de la table', p: 'partage-09' }, { n: 'Poisson frit, frites maison', p: 'partage-01' }, { n: 'Frites, sardines et petites assiettes', p: 'partage-03' }, { n: 'Bol de riz, poulet grillé, herbes', p: 'monde-10' }, { n: 'Grand bol végétarien', p: 'monde-11' }],
      d: [{ n: 'Tartelettes aux fruits', p: 'dessert-07' }, { n: 'Sorbet à la mangue', p: 'dessert-10' }, { n: 'Part de tarte du jour', p: 'dessert-02' }]
    },
    indienne: {
      r: ['Entrées', 'Currys', 'Douceurs'],
      e: [{ n: 'Samoussas aux légumes, chutney' }, { n: 'Pakoras d’oignon' }, { n: 'Dal de lentilles corail', p: 'monde-01' }],
      p: [{ n: 'Poulet tikka massala, riz basmati', p: 'monde-03' }, { n: 'Curry de légumes au lait de coco', p: 'monde-01' }, { n: 'Agneau korma aux amandes', p: 'monde-03' }, { n: 'Palak paneer, naan au fromage' }],
      d: [{ n: 'Lassi à la mangue', p: 'dessert-10' }, { n: 'Gulab jamun' }, { n: 'Kulfi à la pistache' }]
    },
    libanaise: {
      r: ['Mezzés', 'Plats', 'Douceurs'],
      e: [{ n: 'Houmous, labné, muhammara', p: 'monde-08' }, { n: 'Trio de mezzés froids', p: 'monde-06' }, { n: 'Taboulé au persil' }],
      p: [{ n: 'Assiette de mezzés à partager', p: 'monde-07' }, { n: 'Falafels, houmous et crudités', p: 'monde-09' }, { n: 'Chich taouk, riz aux vermicelles', p: 'monde-10' }, { n: 'Kebbé au four' }],
      d: [{ n: 'Baklawas' }, { n: 'Mouhalabié à la fleur d’oranger' }, { n: 'Knafeh' }]
    },
    vietnamienne: {
      r: ['Entrées', 'Bols et soupes', 'Douceurs'],
      e: [{ n: 'Rouleaux de printemps' }, { n: 'Nems, salade et menthe' }, { n: 'Salade de papaye verte' }],
      p: [{ n: 'Phở bò, bouillon de bœuf aux herbes', p: 'monde-05' }, { n: 'Phở aux crevettes', p: 'monde-04' }, { n: 'Soupe de raviolis au lait de coco', p: 'monde-02' }, { n: 'Bún, bœuf sauté et vermicelles', p: 'monde-10' }],
      d: [{ n: 'Perles de coco' }, { n: 'Banane au lait de coco' }, { n: 'Sorbet à la mangue', p: 'dessert-10' }]
    },
    japonaise: {
      r: ['Entrées', 'Bols', 'Douceurs'],
      e: [{ n: 'Gyozas grillés' }, { n: 'Edamame au sel' }, { n: 'Salade de chou, sésame' }],
      p: [{ n: 'Ramen au bouillon, œuf mariné', p: 'monde-12' }, { n: 'Donburi au poulet grillé', p: 'monde-10' }, { n: 'Soupe de raviolis', p: 'monde-02' }, { n: 'Bol de riz et légumes', p: 'monde-11' }],
      d: [{ n: 'Mochis glacés' }, { n: 'Sorbet au yuzu' }, { n: 'Sorbet à la mangue', p: 'dessert-10' }]
    },
    marocaine: {
      r: ['Entrées', 'Tajines et couscous', 'Douceurs'],
      e: [{ n: 'Harira, dattes' }, { n: 'Zaalouk, pain chaud' }, { n: 'Briouates au fromage' }],
      p: [{ n: 'Tajine de poulet, citron confit et olives', p: 'marche-07' }, { n: 'Couscous du jour, légumes et bouillon', p: 'marche-01' }, { n: 'Tajine d’agneau aux pruneaux' }, { n: 'Pastilla au poulet' }],
      d: [{ n: 'Cornes de gazelle, thé à la menthe' }, { n: 'Oranges à la cannelle' }, { n: 'Msemen au miel' }]
    }
  };
  var CLE_CARTE = TYPE === 'creperie' ? 'creperie' : TYPE === 'cantine' ? 'cantine' : TYPE === 'monde' ? (CARTES[F.cuisine] ? F.cuisine : 'libanaise') : 'classique';
  var CA = CARTES[CLE_CARTE];
  function saison(l) { var r = l.filter(function (x) { return !x.s || x.s.indexOf(SAISON) >= 0; }); return r.length >= 2 ? r : l; }
  var RUB = CA.r.slice(), LE = saison(CA.e), LP = saison(CA.p), LD = saison(CA.d);
  if (TYPE === 'brasserie') RUB = ['Entrées', 'Grands classiques', 'Desserts'];
  var CARTE = F.carte || null;
  if (CARTE) {
    var conv = function (l) { return (l || []).map(function (x) { return { n: x.nom || x.n, prix: x.prix || '' }; }); };
    if (CARTE.entrees && CARTE.entrees.length) LE = conv(CARTE.entrees);
    if (CARTE.plats && CARTE.plats.length) LP = conv(CARTE.plats);
    if (CARTE.desserts && CARTE.desserts.length) LD = conv(CARTE.desserts);
  }
  var SEM = semaine(NOW.date);
  function menuDu(j) {
    var g = SEMENCE + SEM * 7 + j;
    return { e: LE[(g * 5 + 1) % LE.length], p: LP[g % LP.length], d: LD[(g * 3 + 2) % LD.length] };
  }
  function prix(p) { return p ? '<span class="prix">' + nbsp(p) + '&nbsp;€</span>' : '<span class="prix vide" aria-label="votre prix">__&nbsp;€</span>'; }
  var PHOTO_DEF = { e: ph('carte-e'), p: ph('carte-p'), d: ph('carte-d') };

  /* ================================================================ LES PAGES ================================================================ */
  var PAGES = [['accueil', 'Accueil'], ['carte', 'La carte'], ['maison', 'La maison'], ['reserver', 'Réserver'], ['venir', 'Venir']];
  var ENCRES_NOMS = { fluo: 'bleu fédéral, rose fluo et jaune', tomate: 'bleu moyen, rouge vif et tournesol', jardin: 'vert chasseur, rose fluo et jaune', prune: 'bordeaux, orange et jaune', menthe: 'sarcelle, orange et tournesol' };

  /* la taille du nom : le plus long mot tient toujours dans sa colonne, et le nom ne dépasse pas quatre lignes */
  function tailleNom(col, cap) {
    var mots = NOM.split(/\s+/), L = 0;
    mots.forEach(function (m) { L = Math.max(L, m.length); });
    var t = Math.min(cap, col * 1.72 / Math.max(L, 5), col * 1.72 * 3.4 / Math.max(NOM.length, 8));
    return t.toFixed(2);
  }
  var DISP = F.disposition || 'a';
  function nomH1() {
    var d = DISP === 'b' ? tailleNom(62, 11) : DISP === 'c' ? tailleNom(92, 13.5) : tailleNom(50, 10.5);
    var m = tailleNom(88, 21);
    return imp(NOM, 'h1', 'nom', ' style="--fs-d:' + d + 'vw;--fs-m:' + m + 'vw"');
  }
  var lienResa = '<a class="bt vif" href="#reserver">Réserver une table</a>';
  var lienTel = TEL ? '<a class="bt trait" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '';

  /* ---- ACCUEIL ---- */
  function heros() {
    var auj = menuDu(NOW.j), pdj = ouvertLe(NOW.j) ? auj.p : null;
    var etiquette = '<div class="pastille" data-encre="m">' + forme('rosace', 'm', 'passe-m') + '<p><small>' + (pdj ? 'Aujourd’hui' : 'Cette semaine') + '</small><b>' + e(pdj ? pdj.n : LP[0].n) + '</b>' + (CARTE ? '' : '<em>exemple</em>') + '</p></div>';
    var txt = '<p class="surtitre">' + e(lieu) + '</p>' + nomH1() + '<p class="chapo">' + e(DESC) + '</p><div class="actions">' + lienResa + '<a class="bt trait" href="#carte">Voir la carte</a></div>';
    if (DISP === 'b') {
      return '<section class="heros h-b"><div class="h-photo">' + riso(ph('heros'), 'La salle', 'plein', true) + '</div>' +
        forme('demi', 'j', 'h-forme passe-j') + '<div class="h-bande"><div class="h-txt">' + txt + '</div></div>' + tampon('h-tampon') + '</section>';
    }
    if (DISP === 'c') {
      return '<section class="heros h-c"><div class="h-txt">' + '<p class="surtitre">' + e(lieu) + '</p>' + nomH1() + '</div>' +
        '<div class="h-rang"><div class="h-g">' + forme('arche', 'j', 'h-forme passe-j') + riso(ph('heros'), 'Une assiette', 'arche', true) + '</div>' +
        '<div class="h-m"><p class="chapo">' + e(DESC) + '</p><div class="actions">' + lienResa + '<a class="bt trait" href="#carte">Voir la carte</a></div></div>' +
        '<div class="h-d">' + riso(ph('heros2'), 'La salle', 'disque', true) + etiquette + '</div></div>' + tampon('h-tampon') + '</section>';
    }
    return '<section class="heros h-a"><div class="h-txt">' + txt + '</div><div class="h-visuel">' + forme('disque', 'j', 'h-forme passe-j') +
      riso(ph('heros'), 'Une assiette de la maison', 'disque assiette', true) + etiquette + tampon('h-tampon') + '</div></section>';
  }

  function jourHtml(j) {
    var d = j === NOW.j ? 'Aujourd’hui, ' + JOURS[j] : maj(JOURS[j]);
    if (!ouvertLe(j)) {
      var n = 1; while (n < 7 && !ouvertLe((j + n) % 7)) n++;
      return '<p class="dj-jour">' + e(d) + '</p><p class="dj-plat">Fermé le ' + JOURS[j] + '.</p><p class="dj-suite">On se retrouve ' + JOURS[(j + n) % 7] + ', la carte vous attend.</p>';
    }
    var m = menuDu(j);
    return '<p class="dj-jour">' + e(d) + '</p><p class="dj-plat">' + e(m.p.n) + (CARTE ? ' ' + prix(m.p.prix) : '') + '</p>' +
      '<ul class="dj-autour"><li><span>' + e(RUB[0]) + '</span>' + e(m.e.n) + '</li><li><span>' + e(RUB[2]) + '</span>' + e(m.d.n) + '</li></ul>';
  }
  function photoDuJour(j) {
    if (!ouvertLe(j)) return ph('salle');
    var m = menuDu(j);
    return m.p.p || PHOTO_DEF.p;
  }
  function sectionJour() {
    var jours = JOURS.map(function (x, i) {
      return '<button type="button" class="j-bt' + (i === NOW.j ? ' auj actif' : '') + (ouvertLe(i) ? '' : ' ferme') + '" data-j="' + i + '" aria-pressed="' + (i === NOW.j) + '" aria-label="' + maj(x) + '"><b>' + JOURS_L[i] + '</b><span>' + x.slice(0, 3) + '</span></button>';
    }).join('');
    return '<section class="s-jour" data-rv><div class="dj-g"><p class="etiq">Le plat du jour</p>' + imp('Qu’est-ce qu’on mange ?', 'h2', 'gros') +
      '<div class="dj-carte" id="dj" data-j="' + NOW.j + '" aria-live="polite">' + jourHtml(NOW.j) + '</div>' +
      '<div class="jours" role="group" aria-label="Le menu des autres jours">' + jours + '</div>' +
      '<p class="note">' + (CARTE ? 'Touchez un jour : la machine réimprime son menu.' : 'Touchez un jour : la machine réimprime son menu. Menus donnés en exemple, à remplacer par les vôtres.') + '</p></div>' +
      '<div class="dj-d">' + forme('fleur', 'j', 'dj-forme') + '<div class="dj-ph" id="dj-ph">' + riso(photoDuJour(NOW.j), 'Le plat du jour', 'disque') + '</div></div></section>';
  }
  function sectionTrois() {
    var l = [[RUB[0], LE, 'e', 'pilule'], [RUB[1], LP, 'p', 'arche'], [RUB[2], LD, 'd', 'disque']];
    return '<section class="s-trois"><p class="etiq centre">La carte, en trois temps</p>' + l.map(function (x, i) {
      var k = (x[1].filter(function (y) { return y.p; })[(SEMENCE + i) % Math.max(1, x[1].filter(function (y) { return y.p; }).length)] || {}).p || PHOTO_DEF[x[2]];
      return '<a class="trois t' + i + '" href="#carte" data-rv><span class="t-mot">' + imp(x[0], 'span', 'xl') + '</span>' +
        '<span class="t-ph">' + riso(k, x[0], x[3]) + '</span><span class="t-liste">' + x[1].slice(0, 3).map(function (y) { return '<span>' + e(y.n) + '</span>'; }).join('') + '</span></a>';
    }).join('') + '<p class="centre"><a class="bt sombre" href="#carte">Feuilleter toute la carte</a></p></section>';
  }
  function prestHtml() {
    var L = { terrasse: 'Une terrasse', emporter: 'À emporter', groupes: 'Les groupes', privatisation: 'On privatise', 'fait-maison': 'Fait ici' };
    var l = PREST.filter(function (p) { return L[p]; });
    if (!l.length) return '';
    return '<div class="prest">' + l.map(function (p, i) { return '<span class="sticker s' + (i % 3) + '">' + forme(i % 2 ? 'fleur' : 'rosace', ['j', 'a', 'm'][i % 3]) + '<b>' + L[p] + '</b></span>'; }).join('') + '</div>';
  }
  function sectionSalle() {
    return '<section class="s-salle"><div class="sl-ph" data-rv>' + riso(ph('salle'), 'La salle', 'large') + '</div>' +
      '<div class="sl-txt" data-rv><p class="etiq">' + e(T.court) + '</p>' + imp('Venez comme vous êtes.', 'h2', 'gros') + '<p>' + e(T.salle) + '</p>' + prestHtml() +
      '<a class="bt sombre" href="#maison">Entrer dans la maison</a></div>' + forme('quart', 'a', 'sl-forme') + '</section>';
  }
  function heures(sv) { if (!HOR) return null; var r = null; HOR.forEach(function (l) { l.forEach(function (x) { if (!r && service(x) === sv) r = x; }); }); return r ? plage(r) : null; }
  function joursDe(sv) {
    if (!HOR) return null;
    var l = []; HOR.forEach(function (r, j) { if (r.some(function (x) { return service(x) === sv; })) l.push(j); });
    if (!l.length) return null;
    if (l.length === 7) return 'tous les jours';
    var suite = l.every(function (x, i) { return i === 0 || x === l[i - 1] + 1; });
    return suite && l.length > 2 ? 'du ' + JOURS[l[0]] + ' au ' + JOURS[l[l.length - 1]] : l.map(function (x) { return JOURS[x]; }).join(', ');
  }
  function sectionServices() {
    function bloc(sv, titre, txt, k) {
      var h = heures(sv), j = joursDe(sv);
      if (HOR && !h) return '';
      return '<div class="sv sv-' + sv + '" data-rv>' + riso(k, titre, 'sv-ph') + '<div class="sv-txt">' + imp(titre, 'h3', 'moyen') + '<p>' + e(txt) + '</p>' +
        '<p class="sv-h">' + (h ? nbsp(maj(j)) + '<br><b>' + nbsp(h) + '</b>' : '<span class="vide">Ici, vos horaires du ' + sv + '</span>') + '</p></div></div>';
    }
    var midi = bloc('midi', 'Le midi', TYPE === 'creperie' ? 'Une galette, une crêpe, une bolée : la pause qui fait du bien.' : 'Le plat du jour, rapide et fait ici, pour ceux qui n’ont qu’une heure.', ph('midi'));
    var soir = bloc('soir', 'Le soir', 'On allume les lampes, on prend le temps, on recommande un dessert.', ph('soir'));
    return '<section class="s-services"><div class="sv-tete"><p class="etiq">Les heures</p>' + imp('Midi, soir, on vous attend.', 'h2', 'gros') + tampon('grand') + '</div><div class="sv-duo">' + midi + soir + '</div></section>';
  }
  function sectionResaCta() {
    return '<section class="s-cta" data-rv>' + forme('fleur', 'j', 'cta-forme') + '<div class="cta-txt">' + imp('On vous garde une table ?', 'h2', 'geant') +
      '<p>Le jour, l’heure, combien vous serez : la demande part de votre téléphone, en deux touches.</p><div class="actions">' + lienResa + lienTel + '</div></div></section>';
  }
  function murPro() {
    if (PRO.length < 3) return '';
    return '<section class="s-mur"><p class="etiq">Chez ' + e(NOM) + '</p>' + imp('En vrai, ça ressemble à ça.', 'h2', 'gros') +
      '<div class="mur" data-mur>' + PRO.map(function (p, i) { return '<figure data-r="' + (p.l / p.h).toFixed(3) + '">' + riso(p, 'Photo de ' + NOM + ' ' + (i + 1)) + '</figure>'; }).join('') + '</div></section>';
  }
  function pageAccueil() { return heros() + sectionJour() + murPro() + sectionTrois() + sectionSalle() + sectionServices() + sectionResaCta(); }

  /* ---- LA CARTE : le menu imprimé qu'on feuillette ---- */
  function rubrique(titre, l, k) {
    return '<div class="rub"><h3 class="r-titre">' + e(titre) + '</h3><ul>' + l.map(function (x, i) {
      return '<li data-p="' + e(x.p || '') + '"><span class="pl">' + e(x.n) + '</span>' + prix(x.prix) + '</li>';
    }).join('') + '</ul></div>';
  }
  function pageCarte() {
    var pdj = menuDu(NOW.j);
    var vins = TYPE === 'creperie' ? null : [{ n: 'Le vin du moment, au verre' }, { n: 'Une bouteille à partager' }, { n: 'Les softs, les jus, l’eau pétillante' }, { n: 'Le café, le thé, l’infusion' }];
    var feuilles = [
      { r: '<div class="pg couv">' + riso(ph('carte-p') || ph('heros2'), '', 'disque couv-ph') + '<p class="etiq">' + e(lieu) + '</p>' + imp(NOM, 'p', 'couv-nom') + '<p class="couv-sous">La carte de ' + MOIS[NOW.mois] + '</p>' + forme('rosace', 'm', 'couv-forme') + '<p class="couv-aide">Touchez le coin de la page pour la tourner.</p></div>', v: ph('heros') },
      { r: '<div class="pg">' + rubrique(RUB[0], LE, 'e') + '</div>', v: (LE.filter(function (x) { return x.p; })[0] || {}).p || PHOTO_DEF.e },
      { r: '<div class="pg">' + rubrique(RUB[1], LP, 'p') + '</div>', v: (LP.filter(function (x) { return x.p; })[1] || LP.filter(function (x) { return x.p; })[0] || {}).p || PHOTO_DEF.p },
      { r: '<div class="pg">' + rubrique(RUB[2], LD, 'd') + '</div>', v: (LD.filter(function (x) { return x.p; })[0] || {}).p || PHOTO_DEF.d }
    ];
    if (vins) feuilles.push({ r: '<div class="pg">' + rubrique('À boire', vins, 'b') + '<p class="pg-note">L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</p></div>', v: ph('soir') });
    var dos = '<div class="pg dos"><p class="etiq">Et maintenant ?</p>' + imp('Bon appétit !', 'p', 'couv-nom') + '<p>Les plats changent avec le marché et la saison. Une allergie, un régime : dites-le en réservant, on s’adapte.</p><a class="bt vif" href="#reserver">Réserver une table</a></div>';
    var livret = '<div class="livret" id="livret" data-f="0" style="--nf:' + feuilles.length + '"><div class="lv-gauche" aria-hidden="true">' + riso(ph('marche'), 'Le marché', 'plein') + '</div><div class="lv-droite">' + dos +
      feuilles.map(function (f, i) {
        return '<div class="feuille" data-i="' + i + '" style="--i:' + i + '"><div class="recto">' + f.r + '<button type="button" class="coin" aria-label="Tourner la page"></button></div><div class="verso" aria-hidden="true">' + riso(f.v, 'Photo de la carte', 'plein') + '</div></div>';
      }).join('') + '</div></div>';
    var semaineL = JOURS.map(function (j, i) {
      var m = menuDu(i), ok = ouvertLe(i);
      return '<li class="' + (i === NOW.j ? 'auj' : '') + (ok ? '' : ' ferme') + '"><b>' + maj(j) + '</b><span>' + (ok ? e(m.p.n) : 'fermé') + '</span></li>';
    }).join('');
    return '<section class="p-tete"><p class="etiq">La carte</p>' + imp('À table, et feuilletez.', 'h1', 'titre-page') + '<p class="chapo">' + (CARTE ? 'Voici la carte du moment.' : 'Une carte d’exemple, pour voir à quoi ressemblera la vôtre : vos plats, vos prix, vos photos.') + '</p></section>' +
      '<section class="s-livret">' + livret + '<div class="lv-nav"><button type="button" class="bt trait" id="lv-prec" aria-label="Page précédente">Page précédente</button><output id="lv-num" aria-live="polite">Couverture</output><button type="button" class="bt sombre" id="lv-suiv" aria-label="Page suivante">Tourner la page</button></div></section>' +
      '<section class="s-semaine" data-rv><div class="sm-g"><p class="etiq">Le plat du jour, cette semaine</p>' + imp('Un jour, un plat.', 'h2', 'gros') + '<p>' + (CARTE ? '' : 'Exemple de semaine. ') + 'Aujourd’hui, c’est ' + e(pdj.p.n.toLowerCase()) + '.</p></div><ol class="semaine">' + semaineL + '</ol></section>' +
      '<section class="s-allerg"><p>Tous nos plats peuvent contenir des allergènes : la liste complète est à votre disposition, demandez-la en salle.</p></section>';
  }

  /* ---- LA MAISON ---- */
  function pageMaison() {
    var mur = PRO.length ? PRO.map(function (p) { return { k: p, r: p.l / p.h }; }) : (F.mur || []).map(function (k) { return { k: k, r: ratio(k) }; });
    var blocs = [
      ['La salle', T.salle, ph('salle'), 'arche'],
      ['La cuisine', 'Tout part d’ici : les produits arrivent le matin, les assiettes partent à midi, et on goûte, toujours.', ph('cuisine'), 'disque'],
      ['Le marché', 'Les légumes de saison, les fruits mûrs, ce que les producteurs du coin ont de meilleur cette semaine.', ph('marche2'), 'pilule']
    ];
    if (a('terrasse')) blocs.push(['La terrasse', 'Aux beaux jours, on sort les tables : le soleil, la rue, et le plat du jour dehors.', ph('terrasse'), 'arche']);
    if (a('groupes') || a('privatisation')) blocs.push(['Les grandes tablées', 'Un anniversaire, une équipe, une famille : on rallonge les tables' + (a('privatisation') ? ', et la salle peut être privatisée.' : '.'), ph('groupes'), 'disque']);
    if (a('emporter')) blocs.push(['À emporter', 'Les plats de la carte, emballés avec soin, à récupérer sur place.', ph('emporter'), 'pilule']);
    return '<section class="p-tete"><p class="etiq">La maison</p>' + imp(NOM, 'h1', 'titre-page') + '<p class="chapo">' + e(DESC) + '</p>' + (F.prenom ? '<p class="signe">' + e(F.prenom) + ', et toute la maison</p>' : '') + '</section>' +
      '<section class="s-blocs">' + blocs.map(function (b, i) {
        return '<article class="bloc b' + (i % 2) + '" data-rv>' + forme(['disque', 'fleur', 'demi'][i % 3], ['j', 'a', 'm'][i % 3], 'b-forme') + '<div class="b-ph">' + riso(b[2], b[0], b[3]) + '</div><div class="b-txt">' + imp(b[0], 'h2', 'gros') + '<p>' + e(b[1]) + '</p></div></article>';
      }).join('') + '</section>' + prestHtml() +
      (mur.length ? '<section class="s-mur"><p class="etiq">' + (PRO.length ? 'Chez ' + e(NOM) : 'En images') + '</p>' + imp(PRO.length ? 'La maison en photos.' : 'Ça sort de la cuisine.', 'h2', 'gros') + '<div class="mur" data-mur>' +
        mur.map(function (x, i) { return '<figure data-r="' + x.r.toFixed(3) + '">' + riso(x.k, 'Photo ' + (i + 1)) + '</figure>'; }).join('') + '</div>' + (PRO.length ? '' : '<p class="note">Photos d’illustration, à remplacer par les vôtres.</p>') + '</section>' : '');
  }

  /* ---- RÉSERVER : le ticket qui s'imprime ---- */
  function pageReserver() {
    var jours = '';
    for (var n = 0, vus = 0; n < 14 && vus < 8; n++) {
      var d = jourPlus(n), ok = ouvertLe(d.j);
      jours += '<button type="button" class="rj' + (ok ? '' : ' ferme') + '" data-n="' + n + '"' + (ok ? '' : ' disabled') + ' aria-pressed="false"><b>' + (n === 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : JOURS_C[d.j]) + '</b><span>' + d.jour + ' ' + MOIS_C[d.mois] + '</span>' + (ok ? '' : '<em>fermé</em>') + '</button>';
      vus++;
    }
    return '<section class="p-tete"><p class="etiq">Réserver</p>' + imp('Votre table.', 'h1', 'titre-page') + '<p class="chapo">Choisissez le jour, l’heure et le nombre de couverts, puis envoyez la demande ' + (MOBILE ? 'par SMS ou par un appel.' : (TEL ? 'par un appel' + (F.mail ? ' ou par mail.' : '.') : 'par mail.')) + '</p></section>' +
      '<section class="resa"><form class="compo" id="compo" onsubmit="return false">' +
      '<fieldset><legend><span>1</span>Quel jour ?</legend><div class="rjours">' + jours + '</div></fieldset>' +
      '<fieldset><legend><span>2</span>Midi ou soir ?</legend><div class="rserv"><button type="button" class="rs" data-s="midi" aria-pressed="false">Le midi</button><button type="button" class="rs" data-s="soir" aria-pressed="false">Le soir</button></div><div class="rheures" id="rheures"></div></fieldset>' +
      '<fieldset><legend><span>3</span>Combien de couverts ?</legend><div class="couverts"><button type="button" class="moins" aria-label="Un couvert de moins">−</button><output id="nb" aria-live="polite">2</output><button type="button" class="plus" aria-label="Un couvert de plus">+</button></div><p class="info" id="info-groupe" hidden>Au-delà de huit, un coup de fil, c’est plus sûr.</p></fieldset>' +
      '<fieldset><legend><span>4</span>À quel nom ?</legend><input type="text" id="r-nom" autocomplete="name" placeholder="Votre nom"><textarea id="r-mot" rows="2" placeholder="Un mot ? Une chaise haute, une allergie, un anniversaire…"></textarea></fieldset></form>' +
      '<div class="ticket-z"><div class="fente" aria-hidden="true"></div><div class="ticket" id="ticket" aria-live="polite"><p class="tk-tete">' + e(NOM) + '<br>' + e(VILLE) + '</p><p class="tk-l">Demande de table</p><p class="tk-gros" id="tk-gros">Table pour 2</p><p class="tk-quand" id="tk-quand">Choisissez un jour</p><p class="tk-nom" id="tk-nom"></p><p class="tk-mot" id="tk-mot"></p><p class="tk-pied">Merci, à tout à l’heure</p></div>' +
      '<div class="envoi">' + (MOBILE ? '<a class="bt vif" id="r-sms" href="#">Envoyer par SMS</a>' : '') + (TEL ? '<a class="bt trait" id="r-tel" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '') +
      (!MOBILE && F.mail ? '<a class="bt vif" id="r-mail" href="#">Envoyer par mail</a>' : '') + (!TEL && !F.mail ? '<span class="vide">Ici, votre numéro : la demande partira par SMS ou par un appel.</span>' : '') + '</div>' +
      '<p class="note">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous l’envoyez vous-même.</p></div></section>';
  }

  /* ---- VENIR ---- */
  function pageVenir() {
    var lignes = JOURS.map(function (j, i) {
      return '<li class="' + (i === NOW.j ? 'auj' : '') + (HOR && !HOR[i].length ? ' ferme' : '') + '"><b>' + maj(j) + '</b><span>' + (HOR ? (HOR[i].length ? HOR[i].map(function (x) { return nbsp(plage(x)); }).join('<br>') : 'fermé') : '<span class="vide">vos horaires</span>') + '</span></li>';
    }).join('');
    var adr = F.adresse || '';
    var carte = adr ? '<a class="bt trait" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(adr) + '" target="_blank" rel="noopener">Voir le plan</a>' : '';
    return '<section class="p-tete v-tete"><p class="etiq">Venir</p>' + imp(adr ? adr.split(',')[0] : (VILLE || 'Votre adresse'), 'h1', 'titre-page') +
      '<p class="chapo">' + (adr ? e(adr.split(',').slice(1).join(',').trim() || VILLE) : 'Ici, votre adresse' + (VILLE ? ', à ' + e(VILLE) : '')) + (F.dans ? ', ' + e(F.dans) : '') + '</p><div class="actions">' + carte + lienTel + '</div>' + tampon('grand v-tampon') + '</section>' +
      '<section class="s-venir"><div class="v-hor" data-rv><p class="etiq">Les horaires</p><ol class="horaires">' + lignes + '</ol></div>' +
      '<div class="v-ph" data-rv>' + riso(ph('venir'), 'La devanture', 'arche') + forme('disque', 'j', 'v-forme') + '</div>' +
      '<div class="v-contact" data-rv>' + imp('Une question ?', 'h2', 'gros') + '<ul>' + (F.mobile ? '<li><span>Portable</span><a href="tel:' + telLien(F.mobile) + '">' + nbsp(F.mobile) + '</a></li>' : '') + (F.fixe ? '<li><span>Téléphone</span><a href="tel:' + telLien(F.fixe) + '">' + nbsp(F.fixe) + '</a></li>' : '') +
      (F.mail ? '<li><span>Mail</span><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') + (F.instagram ? '<li><span>Instagram</span><b>@' + e(F.instagram) + '</b></li>' : '') + (F.facebook ? '<li><span>Facebook</span><b>' + e(F.facebook) + '</b></li>' : '') +
      (!TEL && !F.mail ? '<li><span class="vide">Ici, votre téléphone et votre mail</span></li>' : '') + '</ul>' + (F.communes && F.communes.length > 1 ? '<p>On vient aussi de ' + e(F.communes.filter(function (c) { return c !== VILLE; }).join(', ')) + '.</p>' : '') + '</div></section>';
  }

  /* ---- PIED ---- */
  function pied() {
    var sugg = (T.pages || []).map(function (p) { return '<li>' + e(p) + '</li>'; }).join('');
    var pal = H.getAttribute('data-palette');
    return '<footer class="pied"><div class="pd-haut">' + imp('À tout à l’heure, à table !', 'p', 'geant') + forme('rosace', 'm', 'pd-forme') + '</div>' +
      '<div class="pd-col"><div><p class="pd-nom">' + e(NOM) + '</p><p>' + e(lieu) + '</p>' + (F.adresse ? '<p>' + e(F.adresse) + '</p>' : '') + (TEL ? '<p><a href="tel:' + telLien(TEL) + '">' + nbsp(TEL) + '</a></p>' : '') + '<p class="pd-etat">' + e(etatTexte()) + '</p></div>' +
      '<nav aria-label="Pages du site"><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></nav>' +
      '<div class="pd-pages"><p>Le site peut avoir autant de pages qu’on veut. Par exemple :</p><ul>' + sugg + '</ul></div></div>' +
      '<p class="colophon">Ce site est imprimé en trois encres : ' + (ENCRES_NOMS[pal] || 'trois couleurs') + ', sur papier crème.</p>' +
      '<div class="hors-site"><p class="apercu">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<p class="credits">' + (PRO.length ? 'Photos de ' + e(NOM) + ', et photos d’illustration ' : 'Photos d’illustration, à remplacer par les vôtres, ') + 'de Pexels : ' + e((F.credits || []).join(', ')) + '. Menus donnés en exemple.</p>' +
      '<a class="kz-bas" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ================================================================ L'OSSATURE ================================================================ */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var contenus = { accueil: pageAccueil(), carte: pageCarte(), maison: pageMaison(), reserver: pageReserver(), venir: pageVenir() };
  D.body.insertAdjacentHTML('beforeend',
    '<div class="bandeau"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete" id="tete"><a class="logo" href="#accueil"><b>' + e(NOM) + '</b><small>' + e(lieu) + '</small></a><nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><span class="mini-etat ' + (ST ? (ST.ouvert ? 'ouvert' : 'ferme') : '') + '">' + (ST ? e(ST.mot) : 'Horaires') + '</span><a class="bt vif petit" href="#reserver">Réserver</a><button type="button" class="bt-menu" id="bt-menu" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-f">' + forme('fleur', 'j', 'menu-forme') + '<nav aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '">' + imp(p[1], 'span', 'menu-mot') + '</a>'; }).join('') + '</nav>' +
    '<div class="menu-bas">' + (TEL ? '<a class="bt vif" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '') + '<p>' + e(etatTexte()) + '</p></div><button type="button" class="fermer" id="menu-fermer">Fermer</button></div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '" hidden>' + contenus[p[0]] + '</div>'; }).join('') + '</main>' + pied() +
    '<div class="machine" id="machine" aria-hidden="true"><div class="mb mb-j"></div><div class="mb mb-m"></div><div class="mb mb-p"><p class="mb-titre"></p></div></div>');

  /* 10/12 : espaces insécables devant ? : ! ; et après « (aucun signe seul en début de ligne au téléphone) */
  function insecables(r) {
    var w = D.createTreeWalker(r || D.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var t = n.nodeValue; if (/ [?:!;»]|« /.test(t)) n.nodeValue = t.replace(/ ([?:!;»])/g, ' $1').replace(/« /g, '« '); }
  }
  insecables();

  /* ================================================================ LE MOUVEMENT ================================================================ */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* le calage qui glisse : les couches vive et claire des images visibles se décalent avec la vitesse, puis se recalent */
  var visibles = new Set();
  var ioCal = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) visibles.add(x.target); else { visibles.delete(x.target); } });
  }, { rootMargin: '80px 0px' }) : null;
  function calerTout(r) {
    if (!ioCal) return;
    $$('.riso, .imp, .forme', r).forEach(function (el) {
      if (el.__cal) return;
      el.__cal = { m: $('.enc.m', el) || $('.imp-b', el), j: $('.enc.j', el) };
      if (el.classList.contains('forme')) el.__cal = { m: el.firstChild };
      ioCal.observe(el);
    });
  }
  var dernierY = window.scrollY, vit = 0, cal = 0;
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = window.scrollY, dv = y - dernierY; dernierY = y;
    vit += (dv - vit) * 0.25;
    var cible = Math.max(-1, Math.min(1, vit / 40));
    var avant = cal; cal += (cible - cal) * 0.12;
    if (!CALME && !H.classList.contains('chargement') && (Math.abs(cal) > 0.002 || Math.abs(avant) > 0.002)) {
      var c = Math.abs(cal) < 0.002 ? 0 : cal;
      visibles.forEach(function (el) {
        var k = el.__cal; if (!k) return;
        if (k.m) k.m.style.transform = c ? 'translate3d(' + (c * 7).toFixed(2) + 'px,' + (c * -9).toFixed(2) + 'px,0)' : '';
        if (k.j) k.j.style.transform = c ? 'translate3d(' + (c * -6).toFixed(2) + 'px,' + (c * 8).toFixed(2) + 'px,0)' : '';
      });
    }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);

  /* apparitions au défilement : chaque bloc s'imprime (encre par encre) quand il arrive */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); x.target.classList.add('vu'); });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 }) : null;
  function surveiller(r) { $$('[data-rv], .tampon, .riso, .imp', r).forEach(function (el) { if (io) io.observe(el); else el.classList.add('vu'); }); calerTout(r); }

  /* murs de photos justifiés */
  function murs() {
    /* mur justifié en CSS : chaque photo pousse selon son rapport largeur sur hauteur (voir .mur figure) */
    $$('[data-mur] > figure[data-r]').forEach(function (f) { f.style.setProperty('--r', f.getAttribute('data-r')); });
  }
  window.addEventListener('resize', function () { requestAnimationFrame(murs); });

  /* ---------------- les pages et la machine ---------------- */
  var mach = $('#machine'), courant = null, enCours = false, cible = null;
  function montrer(nom) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== nom; });
    $$('.nav a, .pied nav a').forEach(function (x) { var ici = x.getAttribute('href') === '#' + nom; x.classList.toggle('ici', ici); if (ici) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    courant = nom;
    var pg = $('.page[data-page="' + nom + '"]');
    surveiller(pg); surveiller($('.pied'));
    requestAnimationFrame(murs);
    if (nom === 'reserver') majResa();
    insecables(pg);
    if (nom === 'accueil' && typeof ajusterNom === 'function') ajusterNom();
    if (lenis) lenis.resize();
  }
  function aller(nom, sans) {
    if (!PAGES.some(function (p) { return p[0] === nom; })) nom = 'accueil';
    fermerMenu();
    if (nom === courant) { if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo(0, 0); return; }
    if (enCours) { cible = nom; return; }
    if (sans || CALME) { montrer(nom); enHaut(); return; }
    enCours = true; cible = nom;
    /* 10/12 : la feuille imprime le nom de la maison, pas le mot de l'onglet qu'on vient de toucher (il ne se répète plus) */
    $('.mb-titre', mach).innerHTML = imp(NOM, 'span', 'mb-imp');
    mach.classList.remove('sort'); void mach.offsetWidth; mach.classList.add('entre');
    setTimeout(function () {
      montrer(cible); enHaut();
      setTimeout(function () { mach.classList.remove('entre'); mach.classList.add('sort'); enCours = false; setTimeout(function () { mach.classList.remove('sort'); }, 800); }, 260);
    }, 640);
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

  /* l'en-tête se range quand on descend, revient quand on remonte */
  var tete = $('#tete'), yT = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    tete.classList.toggle('range', y > 240 && y > yT && !H.classList.contains('menu-ouvert'));
    tete.classList.toggle('pose', y > 20);
    yT = y;
  }, { passive: true });

  /* le menu du téléphone : une feuille imprimée qui descend */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function ouvrirMenu() { menu.classList.add('ouvert'); H.classList.add('menu-ouvert'); menu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a0 = $('nav a', menu); if (a0) a0.focus(); }, 80); }
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); H.classList.remove('menu-ouvert'); menu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () { if (menu.classList.contains('ouvert')) fermerMenu(); else ouvrirMenu(); });
  $('#menu-fermer').addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- jeu 1 : le plat du jour, jour par jour ---------------- */
  var dj = $('#dj');
  function changerJour(j) {
    if (!dj || +dj.getAttribute('data-j') === j) return;
    dj.setAttribute('data-j', j);
    $$('.j-bt').forEach(function (b) { var s = +b.getAttribute('data-j') === j; b.classList.toggle('actif', s); b.setAttribute('aria-pressed', s); });
    var zone = dj.parentNode.parentNode;
    zone.classList.remove('reimprime'); void zone.offsetWidth; zone.classList.add('reimprime');
    setTimeout(function () {
      dj.innerHTML = jourHtml(j);
      insecables(dj);
      var p = $('#dj-ph'); p.innerHTML = riso(photoDuJour(j), 'Le plat du jour', 'disque');
      $$('img', p).forEach(function (i) { i.loading = 'eager'; });
      calerTout(p);
    }, CALME ? 0 : 260);
  }

  /* ---------------- jeu 2 : le livret de la carte ---------------- */
  var livret = $('#livret');
  var NF = livret ? $$('.feuille', livret).length : 0;
  function feuilleter(n) {
    if (!livret) return;
    n = Math.max(0, Math.min(NF, n));
    livret.setAttribute('data-f', n);
    $$('.feuille', livret).forEach(function (f, i) { f.classList.toggle('tournee', i < n); f.style.zIndex = i < n ? 10 + i : 100 - i; });
    var noms = ['Couverture'].concat($$('.feuille .r-titre', livret).map(function (h) { return h.textContent; }));
    $('#lv-num').textContent = n >= NF ? 'Dernière page' : noms[n] || '';
    $('#lv-prec').disabled = n === 0; $('#lv-suiv').disabled = n >= NF;
    $('#lv-suiv').textContent = n >= NF ? 'Fin de la carte' : 'Tourner la page';
  }
  if (livret) {
    feuilleter(0);
    $('#lv-suiv').addEventListener('click', function () { feuilleter(+livret.getAttribute('data-f') + 1); });
    $('#lv-prec').addEventListener('click', function () { feuilleter(+livret.getAttribute('data-f') - 1); });
    livret.addEventListener('click', function (ev) {
      if (ev.target.closest('a')) return;
      var f = ev.target.closest('.feuille');
      if (f) { var i = +f.getAttribute('data-i'); feuilleter(f.classList.contains('tournee') ? i : i + 1); }
    });
    var x0 = null;
    livret.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; }, { passive: true });
    livret.addEventListener('touchend', function (ev) {
      if (x0 == null) return; var dx = ev.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) feuilleter(+livret.getAttribute('data-f') + (dx < 0 ? 1 : -1));
    });
    livret.setAttribute('tabindex', '0');
    livret.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') feuilleter(+livret.getAttribute('data-f') + 1);
      if (ev.key === 'ArrowLeft') feuilleter(+livret.getAttribute('data-f') - 1);
    });
  }

  /* ---------------- jeu 3 : On réserve ? ---------------- */
  var R = { n: null, s: null, h: null, nb: 2 };
  function creneaux(n, s) {
    var d = jourPlus(n), l = [];
    var plages = HOR ? HOR[d.j].filter(function (x) { return service(x) === s; }) : [s === 'midi' ? [720, 840] : [1170, 1320]];
    plages.forEach(function (r) { for (var m = r[0]; m <= r[1] - 60; m += 30) l.push(m); });
    if (n === 0) l = l.filter(function (m) { return m > NOW.min + 30; });
    return l;
  }
  function majResa() {
    var z = $('#compo'); if (!z) return;
    if (R.n == null) { var b0 = $('.rj:not([disabled])', z); if (b0) R.n = +b0.getAttribute('data-n'); }
    $$('.rj', z).forEach(function (b) { var s = +b.getAttribute('data-n') === R.n; b.classList.toggle('actif', s); b.setAttribute('aria-pressed', s); });
    $$('.rs', z).forEach(function (b) {
      var s = b.getAttribute('data-s'), ok = R.n != null && creneaux(R.n, s).length > 0;
      b.disabled = !ok; if (!ok && R.s === s) R.s = null;
    });
    if (!R.s) { var b1 = $('.rs:not([disabled])', z); if (b1) R.s = b1.getAttribute('data-s'); }
    $$('.rs', z).forEach(function (b) { var s = b.getAttribute('data-s') === R.s; b.classList.toggle('actif', s); b.setAttribute('aria-pressed', s); });
    var cr = R.n != null && R.s ? creneaux(R.n, R.s) : [];
    if (cr.indexOf(R.h) < 0) R.h = cr.length ? cr[Math.min(cr.length - 1, R.s === 'soir' ? 1 : 0)] : null;
    $('#rheures').innerHTML = cr.map(function (m) { return '<button type="button" class="rh' + (m === R.h ? ' actif' : '') + '" data-h="' + m + '" aria-pressed="' + (m === R.h) + '">' + hTxt(m) + '</button>'; }).join('') || '<p class="info">Plus de service ce jour-là : choisissez un autre jour.</p>';
    $('#nb').textContent = R.nb;
    $('#info-groupe').hidden = R.nb <= 8;
    var d = R.n != null ? jourPlus(R.n) : null;
    var quand = d ? (R.n === 0 ? 'aujourd’hui, ' : R.n === 1 ? 'demain, ' : '') + JOURS[d.j] + ' ' + d.jour + ' ' + MOIS[d.mois] + (R.h != null ? ', à ' + hTxt(R.h) : R.s ? ', le ' + R.s : '') : '';
    var nom = ($('#r-nom').value || '').trim(), mot = ($('#r-mot').value || '').trim();
    $('#tk-gros').innerHTML = nbsp('Table pour ' + R.nb);
    $('#tk-quand').textContent = quand ? maj(quand) : 'Choisissez un jour';
    $('#tk-nom').textContent = nom ? 'Au nom de ' + nom : '';
    $('#tk-mot').textContent = mot ? '« ' + mot + ' »' : '';
    var msg = 'Bonjour, je souhaiterais réserver une table pour ' + R.nb + ' personne' + (R.nb > 1 ? 's' : '') + (quand ? ' ' + quand : '') + (nom ? ', au nom de ' + nom : '') + '.' + (mot ? ' ' + mot : '') + ' Merci !';
    var sms = $('#r-sms'); if (sms) sms.href = 'sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(msg);
    var ml = $('#r-mail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Réservation, ' + NOM) + '&body=' + encodeURIComponent(msg);
    var tk = $('#ticket'); tk.classList.remove('imprime'); void tk.offsetWidth; tk.classList.add('imprime');
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('.j-bt'); if (b) { changerJour(+b.getAttribute('data-j')); return; }
    b = ev.target.closest('.rj'); if (b && !b.disabled) { R.n = +b.getAttribute('data-n'); majResa(); return; }
    b = ev.target.closest('.rs'); if (b && !b.disabled) { R.s = b.getAttribute('data-s'); R.h = null; majResa(); return; }
    b = ev.target.closest('.rh'); if (b) { R.h = +b.getAttribute('data-h'); majResa(); return; }
    if (ev.target.closest('.couverts .plus')) { R.nb = Math.min(30, R.nb + 1); majResa(); return; }
    if (ev.target.closest('.couverts .moins')) { R.nb = Math.max(1, R.nb - 1); majResa(); return; }
  });
  var tmo = null;
  D.addEventListener('input', function (ev) { if (ev.target.closest('#compo')) { clearTimeout(tmo); tmo = setTimeout(majResa, 250); } });

  /* ---------------- l'ouverture : l'accueil s'imprime en trois passages ---------------- */
  var debut = (location.hash || '#accueil').slice(1);
  if (!PAGES.some(function (p) { return p[0] === debut; })) debut = 'accueil';
  if (H.classList.contains('chargement') && debut !== 'accueil') H.classList.remove('chargement');
  montrer(debut);
  if (H.classList.contains('chargement')) {
    var t0 = performance.now();
    var hImgs = $$('.heros img');
    hImgs.forEach(function (i) { i.loading = 'eager'; });
    var pret = Promise.all([D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()].concat(hImgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); })));
    var lance = false;
    var go = function () {
      if (lance) return; lance = true;
      H.classList.add('imprime');
      if (GEL != null) {
        requestAnimationFrame(function () { (D.getAnimations ? D.getAnimations() : []).forEach(function (an) { an.pause(); an.currentTime = GEL * 1000; }); });
        return;
      }
      setTimeout(function () { H.classList.remove('chargement', 'imprime'); }, 2300);
    };
    if (GEL != null) pret.then(go);
    else {
      pret.then(function () { setTimeout(go, Math.max(0, 150 - (performance.now() - t0))); });
      setTimeout(go, 900);
    }
  }
  /* le nom, composé comme un logotype : la plus grande taille qui tient dans sa colonne et dans l'écran */
  function ajusterNom() {
    var h1 = $('.heros .nom'); if (!h1 || !h1.offsetParent) return;
    var a = $('.imp-a', h1) || h1;
    var bureau = window.innerWidth > 960;
    var maxH = window.innerHeight * (bureau ? (DISP === 'c' ? 0.34 : 0.44) : 0.42);
    var lo = 22, hi = window.innerWidth * (bureau ? (DISP === 'c' ? 0.12 : 0.095) : 0.22);
    for (var i = 0; i < 14; i++) {
      var mi = (lo + hi) / 2; h1.style.fontSize = mi + 'px';
      if (a.offsetHeight <= maxH && a.scrollWidth <= a.clientWidth + 1) lo = mi; else hi = mi;
    }
    h1.style.fontSize = Math.floor(lo) + 'px';
  }
  ajusterNom();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajusterNom);
  var tRz = null;
  window.addEventListener('resize', function () { clearTimeout(tRz); tRz = setTimeout(ajusterNom, 120); });
  requestAnimationFrame(murs);
})();
