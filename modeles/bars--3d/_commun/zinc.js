/* Bars, DA « Le zinc au soleil » (bars--3d, 05/12/2026). Archétype : 3D temps réel.
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py) ; la scène (le comptoir en zinc,
   la vitrine, le soleil) est dans zinc-scene.js. Le site suit une fin de journée au comptoir : l'ouverture, la carte,
   le soir qui tombe, la terrasse (ou la salle), réserver, venir. Chaque page est un moment de la scène : au défilement,
   la caméra glisse le long du zinc et le soleil descend ; entre deux pages, elle file jusqu'au moment suivant pendant
   que l'heure et le nom de la page passent en grand.
   Moments à toucher : « Votre verre » (le verre change et se remplit en 3D) et la réservation, qui s'écrit en direct
   sur le carton « Réservé » posé sur le zinc, envoyée par SMS ou mail depuis le téléphone du visiteur.
   Le texte n'est jamais posé sur la scène : il est sur des feuillets de papier opaques, à côté ou en dessous.
   Script classique, sans module : la page s'ouvre aussi depuis le disque.
   Paramètres : ?calme=1 (aucun mouvement), ?sansbonjour, ?fixe=1 (captures), ?sans3d (image de repli), ?date=AAAA-MM-JJTHH:MM. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme'), FIXE = H.classList.contains('fixe');
  var PH = F.ph || {};
  var PRO = F.photos || [];

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nb(s) { return e(s).replace(/(\d) (h|cl|€|personnes|personne|min|invités)\b/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  /* un titre découpé en mots insécables : jamais un mot coupé en deux */
  function mots(s) { return String(s).split(' ').map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' '); }

  /* une photo : clé de la banque (_commun/photos) ou photo du bar ({f, l, h}) */
  function img(k, alt, tailles) {
    if (!k) return '';
    var pro = typeof k === 'object';
    var s = pro ? ' src="' + e(k.f) + '"' : ' src="../_commun/photos/' + k + '-800.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '"';
    var cad = (!pro && F.cad && F.cad[k]) ? ' style="object-position:' + F.cad[k] + '"' : '';
    return '<img' + s + cad + ' alt="' + e(alt || '') + '" loading="lazy" decoding="async">';
  }
  /* les photos du bar passent avant les photos d'illustration, partout */
  var ORDRE_PRO = ['esprit-1', 'esprit-2', 'galerie-1', 'dehors-1', 'galerie-2', 'venir', 'soir-1', 'galerie-3', 'dehors-2', 'galerie-4', 'soir-2', 'dehors-3'];
  var LARGES = { 'esprit-2': true, 'soir-1': true, 'dehors-2': true, 'galerie-1': true };
  var reste = PRO.slice();
  function prendre(large) {
    for (var i = 0; i < reste.length; i++) if ((reste[i].l >= reste[i].h * 1.1) === large) return reste.splice(i, 1)[0];
    return reste.shift();
  }
  ORDRE_PRO.forEach(function (k) { if (reste.length) PH[k] = prendre(!!LARGES[k]); });
  var VOS_PHOTOS = reste;
  function estPro(k) { return typeof PH[k] === 'object'; }
  function figure(k, alt, tailles, cls) {
    if (!PH[k]) return '';
    return '<figure class="photo ' + (cls || '') + (estPro(k) ? ' pro' : '') + '">' + img(PH[k], alt, tailles) + '</figure>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- le type de bar ---------------- */
  var TYPE = F.type || 'quartier';
  var TYPES = {
    cocktails: {
      ligne: 'Bar à cocktails', scene: 'cocktails',
      accroche: 'Des classiques bien faits et des créations de saison, préparés sous vos yeux sur le zinc, de la fin d’après-midi jusqu’au soir.',
      esprit: ['Quand le soleil passe la vitrine, le zinc s’allume. Le verre à mélange tinte, on presse un zeste au-dessus du verre, on prend le temps de bien faire.',
        'Au comptoir, on regarde le geste ; en salle, on regarde passer la rue. Et pour ceux qui ne boivent pas d’alcool, de vrais verres aussi, préparés avec le même soin.'],
      verres: ['cocktail', 'spritz', 'sans', 'vin', 'cafe'],
      carte: ['cocktails', 'sansalcool', 'bulles', 'vins', 'grignoter'],
      soirees: { mercredi: 'Les classiques revisités', jeudi: 'Afterwork au comptoir', vendredi: 'Platines en fin de journée', samedi: 'La création de la semaine' },
      pages: ['Les créations de saison', 'Les ateliers cocktails', 'Événements d’entreprise', 'Bons cadeaux', 'La terrasse l’été']
    },
    hotel: {
      ligne: 'Bar d’hôtel', scene: 'cocktails',
      accroche: 'Un fauteuil près de la vitrine, un classique bien dosé, et la lumière de fin de journée sur le zinc.',
      esprit: ['Avant le dîner ou après une journée de rendez-vous, on descend prendre un verre. Le service est attentif, la musique ne couvre jamais la conversation.',
        'Les grands classiques sont là, servis comme il se doit, à côté de créations plus libres et d’une belle carte sans alcool.'],
      verres: ['cocktail', 'vin', 'spritz', 'sans', 'cafe'],
      carte: ['cocktails', 'bulles', 'vins', 'sansalcool', 'grignoter'],
      soirees: { jeudi: 'Piano au bar', vendredi: 'Les classiques du barman', samedi: 'Soirée jazz' },
      pages: ['Les cocktails signature', 'L’hôtel et les chambres', 'Le salon privatisable', 'Les soirées jazz', 'Bons cadeaux']
    },
    vins: {
      ligne: 'Bar à vins', scene: 'vins',
      accroche: 'Des vins de vignerons au verre ou à la bouteille, une planche sur le zinc, et la fin de journée qui s’étire.',
      esprit: ['On débouche les premières bouteilles pendant que le soleil entre encore par la vitrine. On goûte, on hésite entre deux verres, le conseil vient tout seul.',
        'Rouge léger, blanc minéral, bulles de vigneron : on choisit selon l’humeur et selon ce qui arrive sur la planche.'],
      verres: ['vin', 'spritz', 'sans', 'cafe'],
      carte: ['vins', 'bulles', 'grignoter', 'sansalcool', 'cocktails'],
      soirees: { mercredi: 'Le vigneron invité', jeudi: 'Dégustation à l’aveugle', vendredi: 'Apéro planches', samedi: 'Les bulles du samedi' },
      pages: ['La carte des vins', 'Les vignerons', 'La cave à emporter', 'Les dégustations du mois', 'Bons cadeaux']
    },
    quartier: {
      ligne: 'Bar', scene: 'quartier',
      accroche: 'Un comptoir en zinc, la porte ouverte sur la rue, et le quartier qui se retrouve autour d’un verre.',
      esprit: ['À la sortie du travail, on passe dire bonjour. Un verre au comptoir, une table près de la vitrine, et la fin de journée dure un peu plus que prévu.',
        'Les habitués ont leur place, les nouveaux trouvent vite la leur. On parle, on rit, on trinque, avec ou sans alcool.'],
      verres: ['biere', 'vin', 'spritz', 'sans', 'cafe'],
      carte: ['pression', 'vins', 'cocktails', 'sansalcool', 'cafe', 'grignoter'],
      soirees: { mardi: 'Le quiz du mardi', jeudi: 'Afterwork', vendredi: 'Apéro en musique', samedi: 'Soirée concert' },
      pages: ['Les soirées du mois', 'La terrasse', 'Les matchs à l’écran', 'Le quiz', 'Bons cadeaux']
    },
    bieres: {
      ligne: 'Bar à bières', scene: 'bieres',
      accroche: 'Des pressions qui tournent, des bières de brasseurs, et le soleil qui traverse les verres sur le zinc.',
      esprit: ['Les fûts changent au fil des semaines. On goûte avant de choisir, on compare, on se laisse guider vers la bière du coin.',
        'Une blonde légère quand il fait encore jour, une ambrée quand le soleil descend : chacun sa pente, et de quoi faire pour ceux qui ne boivent pas d’alcool.'],
      verres: ['biere', 'sans', 'vin', 'cafe'],
      carte: ['pression', 'bouteilles', 'sansalcool', 'grignoter', 'vins'],
      soirees: { mardi: 'Le quiz de la mousse', jeudi: 'Un nouveau fût', vendredi: 'Un brasseur au comptoir', samedi: 'Soirée concert' },
      pages: ['Les pressions du moment', 'La cave à bières', 'Les brasseurs invités', 'Le quiz', 'Bons cadeaux']
    }
  };
  if (!TYPES[TYPE]) TYPE = 'quartier';
  var T = TYPES[TYPE];
  var VERRES = {
    cocktail: ['Un cocktail', 'Au verre à mélange, sur un gros glaçon, un zeste d’orange pressé au-dessus.'],
    spritz: ['Un spritz', 'Dans un grand verre, sur beaucoup de glace, des bulles et une rondelle d’orange.'],
    vin: ['Un verre de vin', 'Au verre ou à la bouteille, de petits vignerons, servi à la bonne température.'],
    biere: ['Une pression', 'Tirée doucement, deux doigts de mousse, et la lumière qui passe à travers.'],
    sans: ['Sans alcool', 'Une citronnade pressée minute, de la glace et de la menthe : un vrai verre, sans un degré.'],
    cafe: ['Un café', 'Pour ceux qui passent tôt, ou qui finissent leur journée doucement.']
  };

  var NOM = F.nom || 'Votre bar';
  var METIER = F.metier || T.ligne;
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var PREST = F.prestations || [];
  var MOBILE = F.mobile || '', FIXE_TEL = F.fixe || '';
  var TEL = MOBILE || FIXE_TEL;
  function a(p) { return PREST.indexOf(p) >= 0; }
  var DEHORS = a('terrasse') ? 'terrasse' : 'salle';

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function maintenant() {
    var m = Q.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/);
    var an, mo, jo, hh, mi;
    if (m) { an = +m[1]; mo = +m[2]; jo = +m[3]; hh = +(m[4] || 18); mi = +(m[5] || 0); }
    else {
      try {
        var p = {}; new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        an = +p.year; mo = +p.month; jo = +p.day; hh = +p.hour; mi = +p.minute;
      } catch (x) { var d0 = new Date(); an = d0.getFullYear(); mo = d0.getMonth() + 1; jo = d0.getDate(); hh = d0.getHours(); mi = d0.getMinutes(); }
    }
    var d = new Date(Date.UTC(an, mo - 1, jo));
    return { date: d, j: (d.getUTCDay() + 6) % 7, min: hh * 60 + mi, jour: jo, mois: mo - 1, an: an };
  }
  var NOW = maintenant();
  function jourPlus(n) { var d = new Date(NOW.date.getTime() + n * 864e5); return { date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth(), an: d.getUTCFullYear() }; }
  function iso(x) { return x.an + '-' + ('0' + (x.mois + 1)).slice(-2) + '-' + ('0' + x.jour).slice(-2); }
  function quantieme(n) { return n === 1 ? '1er' : String(n); }

  /* les horaires : « 17 h à 1 h », « 11 h à 15 h, 18 h à minuit » ; vide = fermé. Une fin avant le début passe minuit. */
  function plages(txt) {
    var s = String(txt || '').toLowerCase().replace(/minuit/g, '24 h'), r = [], re = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/g, m;
    while ((m = re.exec(s))) {
      var d = (+m[1]) * 60 + (+(m[2] || 0)), f = (+m[3]) * 60 + (+(m[4] || 0));
      if (f <= d) f += 1440;
      r.push([d, f]);
    }
    return r;
  }
  var HOR = F.horaires ? JOURS.map(function (j) { return plages(F.horaires[j]); }) : null;
  if (HOR && !HOR.some(function (r) { return r.length; })) HOR = null;
  var HAP = null;
  if (F.happyhour) {
    HAP = typeof F.happyhour === 'object' ? JOURS.map(function (j) { return plages(F.happyhour[j]); })
      : JOURS.map(function (j, i) { return (!HOR || HOR[i].length) ? plages(F.happyhour) : []; });
  }
  var SOI = F.soirees ? JOURS.map(function (j) { return F.soirees[j] || ''; }) : null;
  function hh(m) { m = ((m % 1440) + 1440) % 1440; if (m === 0) return 'minuit'; var h = Math.floor(m / 60), mi = m % 60; return h + ' h' + (mi ? ' ' + ('0' + mi).slice(-2) : ''); }
  function plageTxt(p) { return hh(p[0]) + ' à ' + hh(p[1]); }
  function joursTxt(r) { return r.map(plageTxt).join(', '); }
  function duree(m) { var h = Math.floor(m / 60), mi = m % 60; return h ? h + ' h' + (mi ? ' ' + ('0' + mi).slice(-2) : '') : mi + ' min'; }
  function etatMaintenant() {
    if (!HOR) return null;
    var j = NOW.j, m = NOW.min, k;
    var hier = HOR[(j + 6) % 7];
    for (k = 0; k < hier.length; k++) if (hier[k][1] > 1440 && m + 1440 < hier[k][1]) return { ouvert: true, finAbs: hier[k][1] - 1440, reste: hier[k][1] - 1440 - m };
    for (k = 0; k < HOR[j].length; k++) if (m >= HOR[j][k][0] && m < HOR[j][k][1]) return { ouvert: true, finAbs: HOR[j][k][1], reste: HOR[j][k][1] - m };
    for (k = 0; k < HOR[j].length; k++) if (m < HOR[j][k][0]) return { ouvert: false, plusTard: HOR[j][k], dans: HOR[j][k][0] - m };
    for (var n = 1; n <= 7; n++) { var jj = (j + n) % 7; if (HOR[jj].length) return { ouvert: false, prochain: jj, jours: n, debut: HOR[jj][0][0] }; }
    return { ouvert: false };
  }
  function happyMaintenant() {
    if (!HAP) return null;
    var r = HAP[NOW.j], m = NOW.min;
    for (var k = 0; k < r.length; k++) {
      if (m >= r[k][0] && m < r[k][1]) return { encours: true, reste: r[k][1] - m, p: r[k] };
      if (m < r[k][0]) return { avenir: true, p: r[k] };
    }
    return r.length ? { fini: true, p: r[0] } : null;
  }
  var etat = etatMaintenant();
  function plusFrequent(l) { var c = {}, best = null; l.forEach(function (v) { c[v] = (c[v] || 0) + 1; if (best === null || c[v] > c[best]) best = v; }); return best === null ? null : +best; }
  var OUV = HOR ? plusFrequent(HOR.filter(function (r) { return r.length; }).map(function (r) { return r[r.length - 1][0]; })) : null;
  var FER = HOR ? plusFrequent(HOR.filter(function (r) { return r.length; }).map(function (r) { return r[r.length - 1][1]; })) : null;
  /* l'heure de la scène : l'horloge du bar marque l'ouverture au début, puis 3 h 30 de fin de journée */
  var BASE = OUV != null && OUV >= 11 * 60 && OUV <= 20 * 60 ? OUV : 17 * 60;
  function heureDe(h) { return Math.round((BASE + h * 210) / 5) * 5; }

  /* ---------------- la carte ---------------- */
  var CARTE = {
    cocktails: { titre: 'Les cocktails', texte: 'Les grands classiques bien dosés, et des créations qui changent avec la saison.', ex: [['Negroni', 'gin, vermouth rouge, bitter'], ['Old fashioned', 'whisky, sucre, amers, zeste d’orange'], ['Daiquiri', 'rhum, citron vert, sucre'], ['Spritz', 'apéritif amer, prosecco, eau gazeuse'], ['La création du moment', 'selon la saison']] },
    sansalcool: { titre: 'Sans alcool', texte: 'De vrais verres pour ceux qui conduisent, ceux qui récupèrent, ceux qui n’ont pas envie.', ex: [['Le cocktail sans alcool', 'préparé comme les autres'], ['La citronnade maison', 'citron pressé, eau pétillante, menthe'], ['Le spritz sans alcool', 'amer sans alcool, raisin pétillant'], ['Les jus pressés', 'selon la saison']] },
    bulles: { titre: 'Les bulles', texte: 'Crémants, champagnes de vignerons et pétillants naturels, à la coupe ou à la bouteille.', ex: [['Le crémant', 'à la coupe'], ['Le champagne de vigneron', 'à la coupe ou à la bouteille'], ['Le pétillant naturel', 'pour changer']] },
    vins: { titre: 'Les vins', texte: 'Au verre ou à la bouteille, souvent chez de petits vignerons, avec un conseil quand on hésite.', ex: [['Le rouge du moment', 'souple, à boire frais'], ['Le blanc minéral', 'sec et tendu'], ['L’orange', 'macéré, pour les curieux'], ['Le rosé de la terrasse', 'quand il fait beau'], ['La bouteille à partager', 'à choisir avec nous']] },
    pression: { titre: 'À la pression', texte: 'Des fûts qui tournent avec les saisons : blonde, blanche, ambrée, et la bière du coin.', ex: [['La blonde', 'légère, pour commencer'], ['La blanche', 'fraîche, un zeste'], ['L’ambrée', 'ronde, un peu caramel'], ['La bière du coin', 'd’un brasseur voisin']] },
    bouteilles: { titre: 'En bouteille', texte: 'Une cave de bières de brasseurs, des plus légères aux plus noires.', ex: [['Les blondes et les blanches', 'légères'], ['Les houblonnées', 'amères, parfumées'], ['Les brunes', 'torréfiées'], ['Les sans alcool', 'de brasseurs aussi']] },
    grignoter: { titre: 'À grignoter', texte: 'De quoi accompagner le verre sans passer à table.', ex: [['La planche de charcuterie', 'à partager'], ['La planche de fromages', 'affinés'], ['La planche mixte', 'pour deux ou pour six'], ['Les olives et les amandes', 'pour patienter']] },
    cafe: { titre: 'Au comptoir, le jour', texte: 'Le café serré, le chocolat, le thé : le zinc sert aussi avant l’heure de l’apéritif.', ex: [['L’expresso', 'serré'], ['Le café crème', 'en tasse'], ['Le thé, l’infusion', 'en théière'], ['Le chocolat chaud', 'l’hiver']] }
  };
  var CATS = T.carte.slice();
  if (F.carte) Object.keys(F.carte).forEach(function (k) { if (CARTE[k] && CATS.indexOf(k) < 0) CATS.push(k); });

  /* ---------------- les pages : chacune est un moment de la scène ---------------- */
  // une pose : position de la caméra (px, py, pz), point visé (tx, ty, tz), focale (fov), décalage de cadre (ox, ordinateur
  // seulement, positif : le sujet glisse à droite), heure du jour (0 l'ouverture, 1 le coucher), mise au point, ouverture
  var POSES = {
    zinc: { px: -3.75, py: 1.3, pz: 0.95, tx: 0.6, ty: 1.12, tz: -0.15, fov: 38, ox: 0, heure: 0.02, focus: 2.4, ouv: 0.5 },
    zinc2: { px: -2.55, py: 1.36, pz: 1.0, tx: 1.4, ty: 1.12, tz: -0.25, fov: 38, ox: 0, heure: 0.1, focus: 2.6, ouv: 0.5 },
    verre: { px: 0.22, py: 1.21, pz: 0.5, tx: -0.62, ty: 1.15, tz: 0.04, fov: 28, ox: 0.16, heure: 0.14, focus: 0.96, ouv: 1.6 },
    verre2: { px: 0.05, py: 1.26, pz: 0.7, tx: -0.62, ty: 1.15, tz: 0.04, fov: 28, ox: 0.16, heure: 0.2, focus: 1.0, ouv: 1.5 },
    carte: { px: -0.42, py: 1.22, pz: -0.4, tx: -0.62, ty: 1.165, tz: 0.06, fov: 28, ox: -0.16, heure: 0.25, focus: 0.5, ouv: 1.4 },
    carte2: { px: -0.86, py: 1.26, pz: -0.38, tx: -0.6, ty: 1.16, tz: 0.06, fov: 28, ox: -0.16, heure: 0.32, focus: 0.52, ouv: 1.3 },
    soir: { px: 1.0, py: 1.45, pz: 1.35, tx: 1.6, ty: 1.5, tz: -1.4, fov: 40, ox: 0.12, heure: 0.52, focus: 2.9, ouv: 0.8 },
    soir2: { px: -0.4, py: 1.52, pz: 1.3, tx: 0.2, ty: 1.55, tz: -1.4, fov: 40, ox: 0.12, heure: 0.64, focus: 2.9, ouv: 0.8 },
    dehors: { px: 2.95, py: 1.42, pz: -0.15, tx: -0.3, ty: 1.25, tz: 2.6, fov: 46, ox: -0.1, heure: 0.7, focus: 2.8, ouv: 0.6 },
    dehors2: { px: 2.3, py: 1.4, pz: 0.05, tx: -1.6, ty: 1.3, tz: 2.6, fov: 46, ox: -0.1, heure: 0.78, focus: 2.8, ouv: 0.6 },
    reserver: { px: 2.62, py: 1.27, pz: 0.46, tx: 2.45, ty: 1.15, tz: 0.0, fov: 28, ox: 0.16, heure: 0.84, focus: 0.5, ouv: 1.8 },
    reserver2: { px: 2.75, py: 1.3, pz: 0.52, tx: 2.45, ty: 1.15, tz: 0.0, fov: 30, ox: 0.16, heure: 0.88, focus: 0.58, ouv: 1.6 },
    venir: { px: 3.95, py: 1.36, pz: 1.15, tx: -1.0, ty: 1.02, tz: -0.1, fov: 38, ox: 0, heure: 0.94, focus: 3.0, ouv: 0.6 },
    venir2: { px: 3.5, py: 1.4, pz: 1.25, tx: -1.6, ty: 1.05, tz: -0.2, fov: 40, ox: 0, heure: 1, focus: 3.2, ouv: 0.6 }
  };
  // le développement de chaque vue : exposition (clair), lumière qui bave (halo), contraste
  var DEV = { carte: [0.62, 0.12, 0.1], carte2: [0.62, 0.12, 0.1], dehors: [0.8, 0.45, 0.3], dehors2: [0.8, 0.45, 0.3] };
  Object.keys(POSES).forEach(function (k) { var d = DEV[k] || [1, 1, 0]; POSES[k].clair = d[0]; POSES[k].halo = d[1]; POSES[k].contraste = d[2]; });
  var NOM_DEHORS = DEHORS === 'terrasse' ? 'La terrasse' : 'La salle';
  var PAGES = [
    { id: 'zinc', nom: 'Le zinc', moment: 'l’ouverture', pose: 'zinc' },
    { id: 'carte', nom: 'La carte', moment: 'le premier verre', pose: 'carte' },
    { id: 'soir', nom: 'Le soir', moment: 'le soleil descend', pose: 'soir' },
    { id: DEHORS, nom: NOM_DEHORS, moment: DEHORS === 'terrasse' ? 'dehors, encore au soleil' : 'près de la vitrine', pose: 'dehors' },
    { id: 'reserver', nom: 'Réserver', moment: 'une table, ou tout le bar', pose: 'reserver' },
    { id: 'venir', nom: 'Venir', moment: 'avant la nuit', pose: 'venir' }
  ];
  PAGES.forEach(function (p) { p.heure = hh(heureDe(POSES[p.pose].heure)); });

  /* l'état de ce soir, en une phrase */
  function ceSoir() {
    if (!HOR) return { on: false, t: '<span class="vide">Ici, vos horaires : le site dira tout seul si le bar est ouvert.</span>' };
    if (etat.ouvert) return { on: true, t: '<span><b>Ouvert en ce moment</b>, jusqu’à ' + nb(hh(etat.finAbs)) + '.</span>' };
    if (etat.plusTard) return { on: false, t: '<span><b>Ouvre aujourd’hui à ' + nb(hh(etat.plusTard[0])) + '</b>, dans ' + nb(duree(etat.dans)) + '.</span>' };
    if (etat.prochain != null) return { on: false, t: '<span><b>Fermé aujourd’hui.</b> On rouvre ' + (etat.jours === 1 ? 'demain' : JOURS[etat.prochain]) + ' à ' + nb(hh(etat.debut)) + '.</span>' };
    return { on: false, t: '<b>Fermé pour le moment.</b>' };
  }
  var CS = ceSoir();
  var adr = F.adresse || '';
  var boutonsContact = (MOBILE ? '<a class="bt bt-fort" href="#reserver">Réserver une table</a>' : '<a class="bt bt-fort" href="#reserver">Réserver</a>') +
    (TEL ? '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler, ' + nb(TEL) + '</a>' : '');

  /* une fenêtre sur la scène : le feuillet de papier est à côté (ordinateur) ou en dessous (téléphone) */
  function fenetre(pa, pb, cote, contenu, cls) {
    return '<section class="fenetre f-' + cote + ' ' + (cls || '') + '" data-a="' + pa + '" data-b="' + pb + '"><div class="vue" aria-hidden="true"></div><div class="feuillet"><div class="fe-dedans">' + contenu + '</div></div></section>';
  }
  function cap(t) { return '<p class="cap">' + e(t) + '</p>'; }
  function titre(t, niv) { return '<h' + (niv || 2) + ' class="titre">' + mots(t) + '</h' + (niv || 2) + '>'; }

  /* ---- page 1 : le zinc ---- */
  var prestTxt = { terrasse: 'une terrasse', concerts: 'des concerts', privatisation: 'le bar à privatiser', planches: 'des planches à partager', jeux: 'des jeux de société', matchs: 'les matchs à l’écran', degustations: 'des dégustations' };
  var prestListe = PREST.map(function (p) { return prestTxt[p]; }).filter(Boolean);
  var pZinc =
    '<section class="enseigne fenetre f-bas" data-a="zinc" data-b="zinc2"><div class="vue" aria-hidden="true"></div>' +
    '<div class="en-bande"><div class="en-store" aria-hidden="true"></div><div class="en-dedans">' +
    '<div class="en-gauche"><p class="cap">' + e(METIER) + ' à ' + e(VILLE) + '</p><h1 class="titre en-nom">' + mots(NOM) + '</h1></div>' +
    '<div class="en-droite"><p class="en-accroche">' + nb(F.description || T.accroche) + '</p>' +
    '<p class="en-soir' + (CS.on ? ' ouvert' : '') + '"><i aria-hidden="true"></i>' + CS.t + '</p>' +
    '<div class="boutons">' + boutonsContact + '</div></div></div></div>' +
    '<p class="defiler" aria-hidden="true">Faites défiler : la caméra glisse le long du zinc</p></section>' +
    '<section class="bande esprit"><div class="store-bord" aria-hidden="true"></div><div class="es-grille">' +
    '<div class="es-texte">' + cap('L’esprit du lieu') + titre(TYPE === 'vins' ? 'Le verre et la planche.' : TYPE === 'bieres' ? 'La mousse et le zinc.' : TYPE === 'quartier' ? 'Le zinc du quartier.' : 'Le geste, sous vos yeux.') +
    T.esprit.map(function (p) { return '<p>' + nb(p) + '</p>'; }).join('') +
    (prestListe.length ? '<p class="es-aussi">Ici aussi : ' + e(prestListe.join(', ')) + '.</p>' : '') +
    (F.creation ? '<p class="es-depuis"><span class="chiffre">' + e(F.creation) + '</span> <span>Le zinc sert depuis ' + e(F.creation) + '.</span></p>' : '') + '</div>' +
    figure('esprit-1', 'Un verre sur le comptoir, au soleil', '(min-width: 900px) 30vw, 70vw', 'es-p1') +
    figure('esprit-2', 'Le comptoir, en plein jour', '(min-width: 900px) 40vw, 100vw', 'es-p2') + '</div></section>' +
    fenetre('verre', 'verre2', 'g', cap('Le premier verre') + titre('Il est ' + hh(heureDe(POSES.verre.heure)) + ', le soleil est sur le zinc.') +
      '<p>Le premier verre arrive pendant que la lumière entre encore par la vitrine. Sur le zinc, le dessous de verre au nom du bar, et l’ombre colorée du verre qui s’allonge.</p>' +
      '<a class="lien" href="#carte">Voir la carte et choisir votre verre</a>') +
    '<section class="bande journee"><div class="store-bord" aria-hidden="true"></div>' + cap('La fin de journée, au comptoir') + titre('Une page, un moment.') +
    '<ul class="jo-liste">' + PAGES.slice(1).map(function (p) { return '<li><a href="#' + p.id + '"><span class="jo-h">' + nb(p.heure) + '</span><span class="titre jo-nom">' + mots(p.nom) + '</span><span class="jo-m">' + e(maj(p.moment)) + '</span><span class="jo-fl" aria-hidden="true">&rarr;</span></a></li>'; }).join('') + '</ul></section>' +
    '<section class="bande galerie">' + cap(PRO.length ? 'Le bar en photos' : 'En images') +
    '<div class="ga-grille">' + [1, 2, 3, 4].map(function (i) { return figure('galerie-' + i, 'Au bar', '(min-width: 900px) 30vw, 50vw', 'ga-' + i); }).join('') + '</div></section>';

  /* ---- page 2 : la carte ---- */
  var verresBt = T.verres.map(function (v, i) { return '<button type="button" class="pastille' + (i ? '' : ' on') + '" data-v="' + v + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + e(VERRES[v][0]) + '</button>'; }).join('');
  var noteVue = 0; /* 10/12 : la note « exemples » une seule fois, pas sous chaque rubrique */
  function carteCat(k) {
    var c = CARTE[k], vraie = F.carte && F.carte[k] && F.carte[k].length;
    var l = vraie ? F.carte[k].map(function (x) { return [x.nom || '', x.desc || '', x.prix || '']; }) : c.ex.map(function (x) { return [x[0], x[1], '']; });
    return '<article class="ca-cat" id="carte-' + k + '">' + figure('carte-' + k, c.titre, '(min-width: 900px) 22vw, 40vw', 'ca-photo') +
      '<div class="ca-texte"><h3 class="titre">' + mots(c.titre) + '</h3><p>' + nb(c.texte) + '</p>' + (vraie || noteVue++ ? '' : '<p class="vide-note">Exemples : votre carte et vos prix ici.</p>') +
      '<ul class="ca-liste">' + l.map(function (x) { return '<li><span class="ca-nom">' + e(x[0]) + '</span><span class="ca-points" aria-hidden="true"></span><span class="ca-prix' + (x[2] ? '' : ' vide') + '">' + (x[2] ? nb(x[2]) : 'ici, vos prix') + '</span>' + (x[1] ? '<span class="ca-desc">' + e(x[1]) + '</span>' : '') + '</li>'; }).join('') + '</ul></div></article>';
  }
  var pCarte =
    fenetre('carte', 'carte2', 'd', cap('Votre verre') + titre('Choisissez, on vous sert.') +
      '<p>Touchez un verre : sur le zinc, il change et se remplit, à contre-jour.</p><div class="pastilles" id="verres" role="group" aria-label="Votre verre">' + verresBt + '</div>' +
      '<p class="ve-desc" id="ve-desc" aria-live="polite">' + nb(VERRES[T.verres[0]][1]) + '</p><a class="lien" href="#la-carte">Lire la carte</a>', 'premiere') +
    '<section class="bande carte-liste" id="la-carte"><div class="store-bord" aria-hidden="true"></div>' + cap('La carte') + titre(F.carte ? 'Ce qu’on sert au comptoir.' : 'Ce qu’on sert, à votre façon.') +
    '<nav class="ca-nav" aria-label="Rubriques de la carte">' + CATS.map(function (k) { return '<a href="#carte-' + k + '">' + e(CARTE[k].titre) + '</a>'; }).join('') + '</nav>' +
    '<div class="ca-grille">' + CATS.map(carteCat).join('') + '</div></section>';

  /* ---- page 3 : le soir ---- */
  var semaine = JOURS.map(function (j, i) {
    var ferme = HOR && !HOR[i].length, auj = i === NOW.j;
    var soiree = SOI ? SOI[i] : (T.soirees[j] || '');
    return '<li class="' + (auj ? 'auj' : '') + (ferme ? ' ferme' : '') + '"><span class="se-j">' + e(maj(j)) + (auj ? ' <small>aujourd’hui</small>' : '') + '</span>' +
      '<span class="se-h">' + (HOR ? (ferme ? 'Fermé' : nb(joursTxt(HOR[i]))) : '<span class="vide">vos horaires</span>') + '</span>' +
      '<span class="se-s">' + (ferme ? '' : soiree ? e(soiree) + (SOI ? '' : ' <small>(exemple)</small>') : '') + '</span></li>';
  }).join('');
  var hm = happyMaintenant();
  var happy = HAP ? '<div class="happy"><p class="cap">Happy hour</p><p class="titre happy-h">' + nb(joursTxt(HAP.filter(function (r) { return r.length; })[0] || [])) + '</p><p>' +
    (hm && hm.encours ? 'En ce moment, encore ' + nb(duree(hm.reste)) + '.' : hm && hm.avenir ? 'Aujourd’hui, à partir de ' + nb(hh(hm.p[0])) + '.' : 'Les jours d’ouverture.') + '</p></div>'
    : '<div class="happy vide-bloc"><p class="cap">Happy hour</p><p class="vide">Ici, votre happy hour, si vous en faites une.</p></div>';
  var pSoir =
    fenetre('soir', 'soir2', 'g', cap('Le soir') + titre('Le soleil monte sur les bouteilles.') +
      '<p>Vers ' + nb(hh(heureDe(POSES.soir.heure))) + ', la lumière quitte le zinc et grimpe sur les étagères. Le bar se remplit, la rue rentre, la soirée commence.</p>' +
      (FER != null ? '<p class="fe-fort">Ouvert jusqu’à ' + nb(hh(FER)) + ' la plupart des soirs.</p>' : '') + '<a class="lien" href="#la-semaine">La semaine au bar</a>', 'premiere') +
    '<section class="bande semaine" id="la-semaine"><div class="store-bord" aria-hidden="true"></div><div class="se-grille"><div>' + cap('La semaine') + titre(SOI ? 'Chaque soir, son rendez-vous.' : 'Les soirées, à votre idée.') +
    (SOI ? '' : '<p class="vide-note">Exemples de soirées : les vôtres ici.</p>') + '<ul class="se-liste">' + semaine + '</ul></div>' +
    '<div class="se-cote">' + happy + figure('soir-1', 'Entre amis, en fin de journée', '(min-width: 900px) 34vw, 100vw', 'se-photo') + '</div></div></section>' +
    '<section class="bande privat"><div class="pr-grille">' + figure('soir-2', 'Le bar, plein', '(min-width: 900px) 40vw, 100vw', 'pr-photo') +
    '<div class="pr-texte">' + cap('Privatiser') + titre('Tout le bar, pour vous.') +
    '<p>Un anniversaire, un pot de départ, une fin de journée d’équipe : le zinc, la salle' + (a('terrasse') ? ', la terrasse' : '') + ' et le service rien que pour vous. Dites-nous le jour et le nombre, on vous répond vite.</p>' +
    '<a class="bt bt-fort" href="#reserver" data-mode="privat">Demander une privatisation</a></div></div></section>';

  /* ---- page 4 : la terrasse ou la salle ---- */
  var pDehors =
    fenetre('dehors', 'dehors2', 'd', cap(NOM_DEHORS) + titre(DEHORS === 'terrasse' ? 'Dehors, la lumière dure plus longtemps.' : 'Une table près de la vitrine.') +
      '<p>' + (DEHORS === 'terrasse' ? 'Quand il fait beau, les tables sortent sur le trottoir. On s’assoit face à la rue, le verre attrape les derniers rayons, et personne n’est pressé de rentrer.'
        : 'Derrière la grande vitrine, des tables pour deux ou pour huit. La rue passe de l’autre côté de la vitre, la lumière tourne avec l’heure, le bruit du comptoir arrive juste assez.') + '</p>', 'premiere') +
    '<section class="bande dehors-photos"><div class="store-bord" aria-hidden="true"></div><div class="de-grille">' +
    figure('dehors-1', NOM_DEHORS, '(min-width: 900px) 30vw, 60vw', 'de-1') + figure('dehors-2', NOM_DEHORS, '(min-width: 900px) 46vw, 100vw', 'de-2') +
    '<div class="de-texte">' + cap(DEHORS === 'terrasse' ? 'Au soleil' : 'À l’abri') + titre(DEHORS === 'terrasse' ? 'Des tables au soleil, des parasols à l’ombre.' : 'Au comptoir, en salle, ou à deux près de la fenêtre.') +
    '<p>' + (DEHORS === 'terrasse' ? 'La terrasse ouvre aux beaux jours, aux heures du bar. Pas de réservation pour un verre en passant ; pour une grande tablée, prévenez-nous.' : 'Pour un verre en passant, pas besoin de réserver. Pour une tablée, une date à fêter ou une soirée entière, un message suffit.') + '</p>' +
    '<a class="bt bt-fort" href="#reserver">Réserver une table</a></div>' + figure('dehors-3', NOM_DEHORS, '(min-width: 900px) 24vw, 60vw', 'de-3') + '</div></section>' +
    (VOS_PHOTOS.length ? '<section class="bande vos-photos">' + cap('Et encore') + '<div class="vp-grille">' + VOS_PHOTOS.map(function (p) { return '<figure class="photo pro">' + img(p, NOM, '(min-width: 900px) 24vw, 50vw') + '</figure>'; }).join('') + '</div></section>' : '');

  /* ---- page 5 : réserver ---- */
  var pReserver =
    fenetre('reserver', 'reserver2', 'g', cap('Réserver') + titre('Votre table, ce soir ou un autre jour.') +
      '<div class="rz" id="rz">' +
      '<div class="rz-mode pastilles" role="group" aria-label="Votre demande"><button type="button" class="pastille on" data-mode="table" aria-pressed="true">Une table</button><button type="button" class="pastille" data-mode="privat" aria-pressed="false">Tout le bar</button></div>' +
      '<fieldset><legend>Quel jour</legend><div class="pastilles" id="rz-jours"></div><label class="rz-autre">Une autre date <input type="date" id="rz-date"></label></fieldset>' +
      '<fieldset><legend>Vers quelle heure</legend><div class="pastilles" id="rz-heures"></div></fieldset>' +
      '<fieldset><legend>Combien</legend><div class="rz-n"><button type="button" id="rz-moins" aria-label="Une personne de moins">&minus;</button><output id="rz-n" aria-live="polite">4</output><button type="button" id="rz-plus" aria-label="Une personne de plus">+</button><span class="rz-mot-n"></span></div></fieldset>' +
      '<label class="rz-champ">Votre prénom <input type="text" id="rz-prenom" maxlength="24" autocomplete="given-name" placeholder="Julie"></label>' +
      '<label class="rz-champ">Un mot <input type="text" id="rz-mot" maxlength="90" placeholder="Une table en terrasse, si possible"></label>' +
      '<p class="rz-msg" id="rz-msg"></p><div class="boutons" id="rz-actions"></div>' +
      '<p class="rz-note">Le bar vous répond pour confirmer.</p></div>', 'premiere') +
    '<section class="bande resa-infos"><div class="store-bord" aria-hidden="true"></div><div class="ri-grille">' +
    '<div>' + cap('Bon à savoir') + titre('Pour un verre, la porte est ouverte.') + '<p>On réserve pour une tablée, une date à fêter, ou pour être sûr d’avoir sa place un soir de concert. Pour un verre en passant, venez simplement.</p></div>' +
    '<div>' + cap('Grand groupe') + '<p>À partir de quinze, on parle plutôt de privatiser : le bar, la salle' + (a('terrasse') ? ', la terrasse' : '') + ', un service rien que pour vous.</p><a class="lien" href="#reserver" data-mode="privat">Demander tout le bar</a></div>' +
    '<div>' + cap('Par téléphone') + (TEL ? '<p><a class="tel" href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a></p>' : '<p class="vide">Ici, votre numéro.</p>') + '</div></div></section>';

  /* ---- page 6 : venir ---- */
  var horairesListe = JOURS.map(function (j, i) {
    var auj = i === NOW.j;
    return '<li class="' + (auj ? 'auj' : '') + '"><span>' + e(maj(j)) + '</span><span>' + (HOR ? (HOR[i].length ? nb(joursTxt(HOR[i])) : 'Fermé') : '<span class="vide">vos horaires</span>') + '</span></li>';
  }).join('');
  var reseaux = (F.instagram ? '<li>Instagram : ' + e(F.instagram) + '</li>' : '') + (F.facebook ? '<li>Facebook : ' + e(F.facebook) + '</li>' : '');
  var pVenir =
    fenetre('venir', 'venir2', 'd', cap('Venir') + titre(adr ? 'La porte est au ' + adr.split(',')[0] + '.' : 'Au cœur de ' + VILLE + '.') +
      '<p class="fe-fort">' + (adr ? nb(adr) : '<span class="vide">Ici, votre adresse</span> à ' + e(VILLE)) + '</p>' +
      '<p class="en-soir' + (CS.on ? ' ouvert' : '') + '"><i aria-hidden="true"></i>' + CS.t + '</p>' +
      '<div class="boutons">' + (TEL ? '<a class="bt bt-fort" href="tel:' + telLien(TEL) + '">Appeler, ' + nb(TEL) + '</a>' : '') + (F.mail ? '<a class="bt" href="mailto:' + e(F.mail) + '">Écrire un mail</a>' : '') + '</div>', 'premiere') +
    '<section class="bande venir-infos"><div class="store-bord" aria-hidden="true"></div><div class="vi-grille">' +
    '<div>' + cap('Les horaires') + '<ul class="vi-horaires">' + horairesListe + '</ul>' + (HAP ? '<p>Happy hour ' + nb(joursTxt(HAP.filter(function (r) { return r.length; })[0] || [])) + '.</p>' : '') + '</div>' +
    '<div>' + cap('Nous joindre') + '<ul class="vi-contact">' + (TEL ? '<li><a href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a></li>' : '<li class="vide">Ici, votre numéro</li>') +
    (F.mail ? '<li><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') + reseaux + '</ul>' +
    ((F.communes || []).length ? cap('On vient aussi de') + '<p>' + e(F.communes.join(', ')) + (F.dans ? ', ' + e(F.dans) : '') + '.</p>' : (F.dans ? '<p>' + e(maj(VILLE + ', ' + F.dans)) + '.</p>' : '')) + '</div>' +
    figure('venir', 'Devant le bar', '(min-width: 900px) 30vw, 100vw', 'vi-photo') + '</div></section>';

  var CONTENUS = { zinc: pZinc, carte: pCarte, soir: pSoir, reserver: pReserver, venir: pVenir };
  CONTENUS[DEHORS] = pDehors;

  /* ---------------- le cadre ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var credits = (F.credits || []).join(', ');
  var corps =
    '<canvas class="scene" id="scene" aria-hidden="true"></canvas><div class="repli" aria-hidden="true">' + img(PH.repli, '', '100vw') + '</div>' +
    '<div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete"><a class="marque" href="#zinc" data-page="zinc"><span class="titre">' + mots(NOM) + '</span><small>' + e(METIER) + ' à ' + e(VILLE) + '</small></a><nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<a class="bt bt-fort bt-resa" href="#reserver">Réserver</a><button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-liens">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '"><small>' + nb(p.heure) + ', ' + e(p.moment) + '</small><span class="titre">' + mots(p.nom) + '</span></a>'; }).join('') + '</div>' +
    '<div class="menu-bas">' + (TEL ? '<a class="bt bt-fort" href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a>' : '') + '<button class="bt" id="fermer-menu" type="button">Fermer</button></div></nav>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" id="' + p.id + '" data-page="' + p.id + '" hidden>' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' +
    '<div class="passage" aria-hidden="true"><p class="pa-heure"></p><p class="titre pa-titre"></p><p class="pa-moment"></p></div>' +
    '<footer class="pied"><div class="store-bord" aria-hidden="true"></div><div class="pi-haut"><p class="titre pi-grand">Votre site peut avoir autant de pages que vous voulez.</p><ul class="pi-pages">' +
    PAGES.map(function (p) { return '<li><a href="#' + p.id + '" data-page="' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') +
    T.pages.map(function (t) { return '<li class="plus">' + e(t) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pi-milieu"><p class="titre pi-nom">' + mots(NOM) + '</p><p>' + e(METIER) + (adr ? ', ' + e(adr) : ', ' + e(VILLE)) + (TEL ? ', <a href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a>' : '') + '</p>' +
    (F.siret ? '<p>SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
    '<p class="pi-alcool">L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</p>' +
    (credits ? '<p class="pi-credits">Photos d’illustration (Pexels) : ' + e(credits) + '. À remplacer par les vôtres. Le comptoir en 3D est calculé en direct dans votre navigateur.</p>' : '') +
    '<div class="pi-bas"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><p>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</p></div></footer>';
  D.body.insertAdjacentHTML('afterbegin', corps);
  /* 10/12 : espaces insécables avant ? : ! ; et après « (jamais de ponctuation seule en début de ligne) */
  (function () {
    var tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = tw.nextNode())) if (/ [?:!;»]|« /.test(n.nodeValue) && !/SCRIPT|STYLE/.test(n.parentNode.nodeName)) l.push(n);
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/ ([?:!;»])/g, ' $1').replace(/« /g, '« '); });
  })();

  /* ================= la scène ================= */
  var Z = window.Zinc3D, troisD = false;
  var POL = {
    gloock: { titre: 'Gloock, Georgia, serif', texte: 'Inter, Arial, sans-serif' },
    plaque: { titre: '"Big Shoulders", Impact, sans-serif', texte: '"Instrument Sans", Arial, sans-serif' },
    zilla: { titre: '"Zilla Slab", Georgia, serif', texte: 'Inter, Arial, sans-serif' }
  };
  var petit = Math.min(window.innerWidth, window.innerHeight) < 700 || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  if (Z && !/[?&]sans3d/.test(Q)) {
    try { troisD = Z.init($('#scene'), { palette: F.palette || 'citron', type: T.scene, mobile: petit, nom: NOM, ville: VILLE, police: POL[F.polices] || POL.gloock }); } catch (x) { troisD = false; }
  }
  if (!troisD) H.classList.add('sans3d');
  else {
    Z.base(BASE);
    Z.verre(T.verres[0], true);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { Z.retexte(); });
  }
  function poser(p, immediat) { if (troisD) Z.pose(p, immediat || CALME || FIXE); }
  var calmeArret = null;
  function reveiller() {
    if (!troisD) return;
    Z.pause(false);
    if (CALME) { clearTimeout(calmeArret); calmeArret = setTimeout(function () { Z.pause(true); }, 700); }
  }

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function aller(cible) {
    var el = typeof cible === 'string' ? $(cible) : cible;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -90 }); else el.scrollIntoView({ behavior: CALME ? 'auto' : 'smooth' });
  }
  var vus = 'IntersectionObserver' in window && !FIXE ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vus.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }) : null; /* 10/12 : un peu plus haut dans l'écran, qu'on voie l'arrivée */
  function observer(page) {
    $$('.photo, .bande .titre, .bande .cap, .bande p, .jo-liste li, .ca-cat, .se-liste li, .feuillet, .vi-horaires li', page).forEach(function (el) {
      if (vus && !el.classList.contains('vu')) vus.observe(el); else el.classList.add('vu');
    });
  }

  /* ---- la caméra suit le défilement : chaque fenêtre a une pose d'entrée et une pose de sortie ---- */
  var CLES = ['px', 'py', 'pz', 'tx', 'ty', 'tz', 'fov', 'ox', 'heure', 'focus', 'ouv', 'clair', 'halo', 'contraste'];
  var reperes = [], actuelle = null, enCours = false, vh = window.innerHeight;
  function mesurerReperes() {
    vh = window.innerHeight;
    reperes = [];
    if (!actuelle) return;
    var y0 = window.pageYOffset || 0, sc = lenis ? lenis.scroll : y0;
    $$('.fenetre', $('#' + actuelle)).forEach(function (f) {
      var r = f.getBoundingClientRect(), haut = r.top + sc, vue = $('.vue', f), hv = vue ? vue.offsetHeight : r.height;
      var debut = Math.max(0, haut - vh * 0.5), fin = Math.max(debut + 1, haut + Math.max(hv, r.height * 0.6) - vh * 0.6);
      if (haut < 10) { debut = 0; fin = Math.max(1, hv * 0.9); }
      reperes.push({ el: f, a: POSES[f.getAttribute('data-a')], b: POSES[f.getAttribute('data-b')], debut: debut, fin: fin });
    });
  }
  function melange(p, q, t) { var o = {}; CLES.forEach(function (k) { o[k] = p[k] + (q[k] - p[k]) * t; }); return o; }
  function poseDuDefilement(y) {
    if (!reperes.length) return null;
    var r0 = reperes[0];
    if (y <= r0.debut) return r0.a;
    for (var i = 0; i < reperes.length; i++) {
      var r = reperes[i];
      if (y <= r.fin) return melange(r.a, r.b, Math.max(0, Math.min(1, (y - r.debut) / (r.fin - r.debut))));
      var s = reperes[i + 1];
      if (s && y < s.debut) return melange(r.b, s.a, (y - r.fin) / Math.max(1, s.debut - r.fin));
    }
    return reperes[reperes.length - 1].b;
  }
  /* rendu coupé quand aucune fenêtre n'est à l'écran (les bandes de papier sont opaques) */
  function surDefile(y) {
    tete.classList.toggle('posee', y > 30);
    if (!troisD || enCours) return;
    var voit = false;
    for (var i = 0; i < reperes.length; i++) { var b = reperes[i].el.getBoundingClientRect(); if (b.bottom > 0 && b.top < vh) { voit = true; break; } }
    if (voit) { reveiller(); var p = poseDuDefilement(y); if (p) poser(p); }
    else Z.pause(true);
  }

  /* ---------------- les pages : la caméra file jusqu'au moment suivant ---------------- */
  var passage = $('.passage'), paH = $('.pa-heure'), paT = $('.pa-titre'), paM = $('.pa-moment');
  function montrer(id) {
    $$('.page').forEach(function (p) { var on = p.id === id; p.hidden = !on; p.classList.toggle('active', on); });
    $$('a[data-page]').forEach(function (l) { l.classList.toggle('ici', l.getAttribute('data-page') === id); });
    actuelle = id;
    observer($('#' + id));
    if (lenis) lenis.resize();
    mesurerReperes();
  }
  function pageDe(id) { return PAGES.filter(function (p) { return p.id === id; })[0]; }
  function changer(id, ancre) {
    if (!$('#' + id) || enCours) return;
    fermerMenu();
    if (id === actuelle) { if (ancre) aller(ancre); else if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var pg = pageDe(id);
    if (CALME) { montrer(id); enHaut(); poser(POSES[pg.pose], true); reveiller(); if (ancre) aller(ancre); return; }
    enCours = true;
    paH.innerHTML = nb(pg.heure); paT.innerHTML = mots(pg.nom); paM.textContent = maj(pg.moment);
    H.classList.add('en-passage');
    passage.classList.remove('sort'); passage.classList.add('on');
    if (troisD) { Z.pause(false); }
    setTimeout(function () { montrer(id); enHaut(); poser(POSES[pg.pose]); }, 420);
    setTimeout(function () { passage.classList.add('sort'); H.classList.remove('en-passage'); }, 1500);
    setTimeout(function () { passage.classList.remove('on', 'sort'); enCours = false; mesurerReperes(); surDefile(0); if (ancre) aller(ancre); }, 2300);
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href').slice(1).replace(/[^\w-]/g, '');
    ev.preventDefault();
    if (!h) return;
    if (l.getAttribute('data-mode') === 'privat') modeResa('privat');
    var cible = $('#' + h);
    if (cible && cible.classList.contains('page')) { changer(h); history.replaceState(null, '', '#' + h); }
    else if (cible) {
      var page = cible.closest('.page');
      if (page && page.id !== actuelle) changer(page.id, '#' + h); else aller(cible);
    }
  });

  /* le menu du téléphone */
  var menu = $('#menu'), btMenu = $('#bt-menu'), tete = $('.tete');
  function fermerMenu() { if (!menu.hidden) { menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 380); if (lenis) lenis.start(); } }
  btMenu.addEventListener('click', function () { menu.hidden = false; void menu.offsetWidth; menu.classList.add('ouvert'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var p = $('.menu-liens a', menu); if (p) p.focus(); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  if (lenis) lenis.on('scroll', function (x) { surDefile(x.scroll); }); else window.addEventListener('scroll', function () { surDefile(window.pageYOffset); }, { passive: true });
  var tRedim = null;
  window.addEventListener('resize', function () { clearTimeout(tRedim); tRedim = setTimeout(function () { mesurerReperes(); surDefile(lenis ? lenis.scroll : window.pageYOffset); }, 120); });
  window.addEventListener('load', function () { mesurerReperes(); });

  /* ---------------- votre verre ---------------- */
  $$('#verres .pastille').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-v');
      $$('#verres .pastille').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      $('#ve-desc').innerHTML = nb(VERRES[v][1]);
      if (troisD) { reveiller(); Z.verre(v, CALME || FIXE); }
    });
  });

  /* ---------------- réserver : le carton « Réservé » sur le zinc ---------------- */
  var R = { mode: 'table', jour: null, heure: '', n: 4, prenom: '', mot: '' };
  var jEl = $('#rz-jours'), hEl = $('#rz-heures');
  var prochains = [];
  (function () {
    var ferme0 = HOR && !HOR[NOW.j].length;
    prochains.push({ x: jourPlus(0), t: ferme0 ? 'Aujourd’hui' : 'Ce soir' });
    prochains.push({ x: jourPlus(1), t: 'Demain' });
    for (var n = 2; n < 14 && prochains.length < 5; n++) {
      var x = jourPlus(n);
      if (HOR && !HOR[x.j].length) continue;
      prochains.push({ x: x, t: maj(JOURS[x.j]) + ' ' + quantieme(x.jour) });
    }
  })();
  jEl.innerHTML = prochains.map(function (p, i) { return '<button type="button" class="pastille" data-i="' + i + '" aria-pressed="false">' + e(p.t) + '</button>'; }).join('');
  var dateIn = $('#rz-date');
  dateIn.min = iso(jourPlus(0));
  function heuresPour(x) {
    var base = [18, 19, 20, 21].map(function (h) { return h * 60; });
    if (HOR && HOR[x.j].length) {
      var l = [];
      HOR[x.j].forEach(function (p) { for (var m = Math.ceil(p[0] / 60) * 60; m <= Math.min(p[1] - 60, 23 * 60); m += 60) l.push(m); });
      l = l.filter(function (m) { return m >= 11 * 60; });
      if (l.length > 5) l = l.slice(0, 5);
      if (l.length) base = l;
    }
    return base;
  }
  function presse(conteneur, bouton) { $$('button', conteneur).forEach(function (b) { var on = b === bouton; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function choisirJour(x, bouton) {
    R.jour = x;
    presse(jEl, bouton);
    var hs = heuresPour(x), ferme = HOR && !HOR[x.j].length;
    hEl.innerHTML = hs.map(function (m) { return '<button type="button" class="pastille" data-v="' + hh(m) + '" aria-pressed="false">' + nb(hh(m)) + '</button>'; }).join('') + (ferme ? '<span class="rz-ferme">D’habitude fermé ce jour-là : la demande part quand même.</span>' : '');
    if (hs.map(hh).indexOf(R.heure) < 0) R.heure = '';
    $$('button', hEl).forEach(function (b) {
      if (b.getAttribute('data-v') === R.heure) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
      b.addEventListener('click', function () { R.heure = b.getAttribute('data-v'); presse(hEl, b); majCarton(); });
    });
    majCarton();
  }
  $$('button', jEl).forEach(function (b) { b.addEventListener('click', function () { dateIn.value = ''; choisirJour(prochains[+b.getAttribute('data-i')].x, b); }); });
  dateIn.addEventListener('change', function () {
    var m = dateIn.value.match(/(\d{4})-(\d\d)-(\d\d)/); if (!m) return;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    choisirJour({ date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth(), an: d.getUTCFullYear() }, null);
  });
  function modeResa(m) {
    R.mode = m;
    $$('.rz-mode button').forEach(function (c) { var on = c.getAttribute('data-mode') === m; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    if (m === 'privat' && R.n < 15) R.n = 25;
    if (m === 'table' && R.n > 14) R.n = 4;
    nombre();
  }
  $$('.rz-mode button').forEach(function (b) { b.addEventListener('click', function () { modeResa(b.getAttribute('data-mode')); }); });
  var nEl = $('#rz-n');
  function nombre() {
    nEl.value = R.n; nEl.textContent = R.n;
    $('.rz-mot-n').textContent = R.n > 1 ? 'personnes' : 'personne';
    majCarton();
  }
  $('#rz-plus').addEventListener('click', function () { if (R.n < 150) { R.n += R.n >= 20 ? 5 : 1; nombre(); } });
  $('#rz-moins').addEventListener('click', function () { if (R.n > 1) { R.n -= R.n > 20 ? 5 : 1; nombre(); } });
  $('#rz-prenom').addEventListener('input', function () { R.prenom = this.value.trim(); majCarton(); });
  $('#rz-mot').addEventListener('input', function () { R.mot = this.value.trim(); majCarton(); });
  function jourTxt(x) { return JOURS[x.j] + ' ' + quantieme(x.jour) + ' ' + MOIS[x.mois]; }
  function jourCourt(x) { var dj = Math.round((x.date - NOW.date) / 864e5); return dj === 0 ? 'ce soir' : dj === 1 ? 'demain' : JOURS[x.j] + ' ' + quantieme(x.jour); }
  function message() {
    var quandT = R.jour ? 'le ' + jourTxt(R.jour) + (R.heure ? ' vers ' + R.heure : '') : (R.heure ? 'vers ' + R.heure : 'bientôt');
    var m = R.mode === 'privat'
      ? 'Bonjour, je voudrais privatiser le bar ' + quandT + ' pour environ ' + R.n + ' personnes. Pouvez-vous me dire si c’est possible ?'
      : 'Bonjour, je voudrais réserver une table pour ' + R.n + (R.n > 1 ? ' personnes ' : ' personne ') + quandT + '.';
    if (R.mot) m += ' ' + R.mot.charAt(0).toUpperCase() + R.mot.slice(1) + (/[.!?]$/.test(R.mot) ? '' : '.');
    m += R.prenom ? ' Merci, ' + R.prenom + '.' : ' Merci !';
    return m.replace(/ ([!?;:])/g, ' $1');
  }
  var tCarton = null;
  function majCarton() {
    var l1 = R.mode === 'privat' ? 'Privatisé' : 'Réservé';
    var l2 = (R.prenom || 'Votre prénom') + ', ' + R.n + (R.mode === 'privat' ? ' invités' : R.n > 1 ? ' personnes' : ' personne');
    var l3 = R.jour ? maj(jourCourt(R.jour)) + (R.heure ? ', vers ' + R.heure : '') : (R.heure ? 'Vers ' + R.heure : '');
    clearTimeout(tCarton);
    tCarton = setTimeout(function () { if (troisD) { reveiller(); Z.carton([l1, l2, l3]); } }, 60);
    var m = message();
    $('#rz-msg').textContent = m;
    var b = '';
    if (MOBILE) b += '<a class="bt bt-fort" href="sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(m) + '">Envoyer par SMS</a>';
    if (F.mail) b += '<a class="bt" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent((R.mode === 'privat' ? 'Privatisation' : 'Réservation') + ', ' + NOM) + '&body=' + encodeURIComponent(m) + '">Par mail</a>';
    if (TEL) b += '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler</a>';
    if (!b) b = '<p class="vide">Ici, votre numéro : la demande partira par SMS.</p>';
    $('#rz-actions').innerHTML = b;
  }
  choisirJour(prochains[0].x, $('button', jEl));
  nombre();

  /* ---------------- le départ ---------------- */
  var depart = (location.hash || '').slice(1).replace(/[^\w-]/g, '');
  var pDepart = depart ? $('#' + depart) : null;
  var idDepart = pDepart && pDepart.classList.contains('page') ? depart : 'zinc';
  montrer(idDepart);
  poser(POSES[pageDe(idDepart).pose], true);
  // une page ouverte par son adresse (#carte...) commence en haut, l'avertissement d'aperçu visible
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  enHaut(); setTimeout(enHaut, 0); window.addEventListener('load', function () { enHaut(); [150, 500].forEach(function (t) { setTimeout(function () { if (window.pageYOffset < 200) enHaut(); }, t); }); });
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1).replace(/[^\w-]/g, ''); if (h && $('#' + h) && $('#' + h).classList.contains('page')) changer(h); });
  setTimeout(function () { mesurerReperes(); surDefile(lenis ? lenis.scroll : window.pageYOffset); }, 60);

  /* ---------------- l'ouverture : le bar s'éclaire pendant le chargement. La caméra part du verre posé sur le zinc, dans la
     pénombre ; le soleil monte dans la salle à mesure que tout se charge et la caméra recule le long du comptoir jusqu'au
     plan de l'accueil ; puis la bande de papier au nom du bar monte se poser sous la scène, avec son store ---------------- */
  /* p (0 à 1) : le chargement, qui attend vraiment les polices et la première image de la scène (0,9 s au moins, 2,5 s au plus) ;
     q (0 à 1) : la transition vers l'accueil. ?gel=0.4 fige une image (1.5 : la transition à moitié), pour les captures. */
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(Q), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
    Promise.all(o.attendre.map(function (x) { return Promise.resolve(x).catch(function () {}); })).then(function () { pret = true; });
    setTimeout(function () { pret = true; }, 2050);
    if (gel) { var g = Math.min(2, +gel[1]); (function fige() { o.rendu(Math.min(g, 1), Math.max(0, g - 1)); requestAnimationFrame(fige); })(); return; }
    (function image(t) {
      var dt = Math.min(64, t - avant); avant = t;
      if (!t1) { p = Math.min(pret ? 1 : 0.86, p + dt / (pret && t - t0 > o.duree ? 260 : o.duree)); if (p >= 1 && t - t0 >= 900) t1 = t; }
      else q = Math.min(1, (t - t1) / o.tr);
      o.rendu(p, q);
      if (q < 1) requestAnimationFrame(image); else o.fin();
    })(t0);
  }
  function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return borne((x - a) / (b - a)); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }

  var heroO = H.classList.contains('chargement') && troisD && idDepart === 'zinc' ? $('#zinc .enseigne') : null;
  if (heroO) {
    if (lenis) lenis.stop();
    var bandeO = $('.en-bande', heroO), dedansO = $$('.en-gauche > *, .en-droite > *, .defiler', heroO), teteO = $('.tete'), apercuO = $('.apercu');
    var A = { px: 0.12, py: 1.24, pz: 0.56, tx: -0.62, ty: 1.15, tz: 0.04, fov: 22, ox: 0, heure: 0, focus: 0.9, ouv: 1.9, clair: 0.3, halo: 0.4 };
    var voileO = D.createElement('div'); voileO.className = 'ouv-voile'; voileO.setAttribute('aria-hidden', 'true'); D.body.insertBefore(voileO, D.body.firstChild.nextSibling);
    var B = POSES.zinc, premiere = new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(ok); }); });
    ouvrir({
      duree: 1050, tr: 1000,
      attendre: [D.fonts ? D.fonts.ready : 0, premiere],
      rendu: function (p, q) {
        var c = doux(.58 * p + .42 * q), pose = {};
        /* le regard reste sur le verre pendant que la caméra recule, puis glisse vers le comptoir entier */
        var ct = Math.pow(c, 2.4);
        Object.keys(A).forEach(function (k) { var b = k in B ? B[k] : 1; pose[k] = A[k] + (b - A[k]) * (k.charAt(0) === 't' ? ct : c); });
        pose.py += .32 * Math.sin(Math.PI * c); pose.fov += 8 * Math.sin(Math.PI * c);
        pose.clair = .3 + .7 * sortie(seg(.75 * p + .25 * q, 0, 1)); pose.halo = .4 + .6 * seg(q, 0, 1);
        /* la pénombre du bar pas encore ouvert, que le soleil chasse */
        voileO.style.opacity = (1 - sortie(seg(.8 * p + .2 * q, .05, 1))) * .82;
        Z.pose(pose, true);
        /* la bande de papier monte se poser sous la scène, son store en tête */
        var m = sortie(seg(q, .1, .85));
        bandeO.style.transform = 'translate3d(0,' + ((1 - m) * 110).toFixed(2) + '%,0)';
        dedansO.forEach(function (x, i) { var b = sortie(seg(q, .32 + i * .06, .82 + i * .04)); x.style.opacity = b; x.style.transform = 'translateY(' + ((1 - b) * 16).toFixed(1) + 'px)'; });
        var h = sortie(seg(q, .45, 1));
        teteO.style.transform = 'translateY(' + ((1 - h) * -100).toFixed(1) + '%)'; teteO.style.opacity = h; apercuO.style.opacity = h;
      },
      fin: function () {
        voileO.remove();
        [bandeO, teteO, apercuO].concat(dedansO).forEach(function (x) { x.style.transform = ''; x.style.opacity = ''; });
        H.classList.remove('chargement');
        var fin = {}; for (var k in B) fin[k] = B[k]; fin.clair = 1; fin.halo = 1; Z.pose(fin, true);
        if (lenis) { lenis.start(); lenis.resize(); }
        mesurerReperes(); surDefile(lenis ? lenis.scroll : window.pageYOffset);
      }
    });
  } else H.classList.remove('chargement');
  window.ZINC = { changer: changer, poses: POSES, reperes: function () { return reperes; } };
})();
