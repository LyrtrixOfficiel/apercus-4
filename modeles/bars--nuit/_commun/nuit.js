/* Bars, DA « La nuit » (bars--nuit, 04/12/2026). Archétype : luxe sombre.
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le site suit une soirée, de l'ouverture au dernier verre. Fond profond, lumière rare et chaude, un seul néon discret
   (le mot « ouvert »), typographie fine. Entre deux pages, la salle s'éteint jusqu'à un point de lumière, puis se rallume.
   Moments à toucher : « Ce soir » (à l'heure de Paris, selon les horaires de la fiche), le verre de votre humeur
   (une recette d'exemple qui se verse couche par couche), et la demande de table ou de privatisation écrite sur un
   carton noir et or, envoyée par SMS, appel ou mail depuis le téléphone du visiteur.
   Script classique, sans module : la page s'ouvre aussi depuis le disque. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var PH = F.ph || {};
  var PRO = F.photos || [];

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nb(s) { return e(s).replace(/(\d) (h|cl|€|personnes|min)\b/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  /* un titre découpé en mots insécables : jamais « Ede / n » */
  function mots(s) { return String(s).split(' ').map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' '); }
  function lettres(s, k0) {
    var k = k0 || 0;
    return String(s).split(' ').map(function (m) {
      return '<span class="mot">' + m.split('').map(function (c) { return '<span class="l" style="--k:' + (k++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ');
  }

  /* une photo : clé de la banque (_commun/photos) ou photo du bar ({f, l, h}) */
  function img(k, alt, tailles, cls) {
    if (!k) return '';
    var pro = typeof k === 'object';
    var s = pro ? ' src="' + e(k.f) + '"' : ' src="../_commun/photos/' + k + '-800.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '"';
    var cad = (!pro && F.cad && F.cad[k]) ? ' style="object-position:' + F.cad[k] + '"' : '';
    return '<img' + s + cad + ' alt="' + e(alt || '') + '" loading="lazy" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + '>';
  }
  /* les photos du bar passent avant les photos d'illustration, dans les emplacements neutres */
  var ORDRE_PRO = ['heros', 'apero-1', 'dernier', 'venir', 'apero-2', 'soirees', 'carte-tete', 'resa-fond', 'soirees-tete', 'soirees-privat'];
  var LARGES = { heros: F.disposition !== 'b', dernier: true, venir: true, 'apero-2': true, 'carte-tete': true, 'resa-fond': true, 'soirees-tete': true, 'soirees-privat': true, soirees: true };
  var reste = PRO.slice();
  function prendre(large) {
    for (var i = 0; i < reste.length; i++) if ((reste[i].l >= reste[i].h * 1.1) === large) return reste.splice(i, 1)[0];
    return reste.shift();
  }
  ORDRE_PRO.forEach(function (k) { if (reste.length) PH[k] = prendre(!!LARGES[k]); });
  var GALERIE = reste;
  function ph(k) { return PH[k]; }
  function estPro(k) { return typeof PH[k] === 'object'; }
  /* une figure : la lumière monte sur la photo quand elle arrive */
  function figure(k, alt, tailles, cls) {
    return '<figure class="photo ' + (cls || '') + (estPro(k) ? ' pro' : '') + '">' + img(ph(k), alt, tailles) + '</figure>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- le type de bar ---------------- */
  var TYPE = F.type || 'quartier';
  var TYPES = {
    cocktails: {
      ligne: 'Bar à cocktails', recettes: 'cocktails',
      accroche: 'Des classiques bien faits et des créations de saison, préparés sous vos yeux, à la lumière basse.',
      apero: ['Les premières lumières s’allument, la glace tinte dans le verre à mélange. C’est l’heure des amers, des spritz et des conversations qui commencent.',
        'Au comptoir, on regarde le geste : la mesure, la glace, le zeste pressé au-dessus du verre. Rien n’est préparé à l’avance.'],
      grignoter: 'De quoi accompagner un deuxième verre sans passer à table : une planche à partager, quelques assiettes à picorer.',
      soirees: { mercredi: 'Les classiques revisités', jeudi: 'Afterwork au comptoir', vendredi: 'Platines à la lumière basse', samedi: 'La création de la semaine' },
      degust: ['Les ateliers cocktails', 'Apprendre trois classiques avec le barman : la mesure, la glace, le bon verre. On repart avec les gestes et les recettes.'],
      carte: ['cocktails', 'sansalcool', 'bulles', 'vins', 'grignoter'],
      pages: ['La carte des cocktails', 'Les ateliers cocktails', 'Événements d’entreprise', 'Bons cadeaux', 'Les créations de saison']
    },
    hotel: {
      ligne: 'Bar d’hôtel', recettes: 'hotel',
      accroche: 'Un fauteuil profond, un classique bien dosé, et la ville qui s’allume derrière la vitre.',
      apero: ['Avant le dîner ou après une journée de rendez-vous, on descend prendre un verre. La lumière est basse, le service attentif, la musique ne couvre jamais la conversation.',
        'Les grands classiques sont là, servis comme il se doit, à côté de créations plus libres et d’une belle carte sans alcool.'],
      grignoter: 'Quelques assiettes à partager pour accompagner le verre : on picore, on parle, on reste.',
      soirees: { jeudi: 'Piano au bar', vendredi: 'Les classiques du barman', samedi: 'Soirée jazz' },
      degust: ['Les soirées du barman', 'Un soir par mois, le barman raconte trois grands classiques, leur histoire et leur bonne mesure, verre en main.'],
      carte: ['cocktails', 'bulles', 'vins', 'sansalcool', 'grignoter'],
      pages: ['Les cocktails signature', 'L’hôtel et les chambres', 'Le salon privatisable', 'Les soirées jazz', 'Bons cadeaux']
    },
    vins: {
      ligne: 'Bar à vins', recettes: 'vins',
      accroche: 'Des vins de vignerons au verre ou à la bouteille, une planche au milieu de la table, et la soirée qui s’étire.',
      apero: ['On débouche les premières bouteilles, on goûte, on hésite entre deux verres. Le conseil vient tout seul, sans grands mots.',
        'Rouge léger, blanc minéral, bulles de vigneron : on choisit selon l’humeur et selon ce qui arrive sur la planche.'],
      grignoter: 'Fromages affinés, charcuterie tranchée au moment, petites assiettes de saison : de quoi faire de l’apéritif un dîner sans y penser.',
      soirees: { mercredi: 'Le vigneron invité', jeudi: 'Dégustation à l’aveugle', vendredi: 'Apéro planches', samedi: 'Les bulles du samedi' },
      degust: ['Les dégustations', 'Un vigneron invité, une région, ou trois verres à l’aveugle : on goûte, on compare, on apprend à mettre des mots sur ce qu’on aime.'],
      carte: ['vins', 'bulles', 'grignoter', 'sansalcool', 'cocktails'],
      pages: ['La carte des vins', 'Les vignerons', 'La cave à emporter', 'Les dégustations du mois', 'Bons cadeaux']
    },
    quartier: {
      ligne: 'Bar', recettes: 'quartier',
      accroche: 'Le soir, les lumières baissent, le comptoir se remplit et le quartier se retrouve autour d’un verre.',
      apero: ['À la sortie du travail, on passe dire bonsoir. Un verre au comptoir, une table près de la fenêtre, et l’apéritif dure un peu plus que prévu.',
        'Les habitués ont leur place, les nouveaux trouvent vite la leur. On parle, on rit, on trinque.'],
      grignoter: 'Une planche à partager, des olives, quelques assiettes : de quoi tenir jusqu’au bout de la soirée.',
      soirees: { mardi: 'Le quiz du mardi', jeudi: 'Afterwork', vendredi: 'Apéro en musique', samedi: 'Soirée concert' },
      degust: ['Les soirées à thème', 'Un quiz, une dégustation, un invité au comptoir : chaque semaine, une bonne raison de passer.'],
      carte: ['pression', 'vins', 'cocktails', 'sansalcool', 'grignoter'],
      pages: ['Les soirées du mois', 'La terrasse', 'Les matchs à l’écran', 'Bons cadeaux', 'Le quiz']
    },
    bieres: {
      ligne: 'Bar à bières', recettes: 'quartier',
      accroche: 'Des pressions qui tournent, des bières de brasseurs et la lumière ambrée d’une fin de soirée.',
      apero: ['Les fûts changent au fil des semaines. On goûte avant de choisir, on compare, on se laisse guider vers la bière du coin.',
        'Une blonde légère pour commencer, une ambrée ou une brune quand la nuit avance : chacun sa pente.'],
      grignoter: 'Une planche, des bretzels, du fromage du coin : ce qui va avec une bonne pression.',
      soirees: { mardi: 'Le quiz de la mousse', jeudi: 'Un nouveau fût', vendredi: 'Un brasseur au comptoir', samedi: 'Soirée concert' },
      degust: ['Les brasseurs invités', 'Un brasseur vient avec ses fûts et raconte ses bières : on goûte en petits verres, on compare, on choisit sa préférée.'],
      carte: ['pression', 'bouteilles', 'sansalcool', 'grignoter', 'vins'],
      pages: ['Les pressions du moment', 'La cave à bières', 'Les brasseurs invités', 'Le quiz', 'Bons cadeaux']
    }
  };
  if (!TYPES[TYPE]) TYPE = 'quartier';
  var T = TYPES[TYPE];

  var NOM = F.nom || 'Votre bar';
  var METIER = F.metier || T.ligne;
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var PREST = F.prestations || [];
  var MOBILE = F.mobile || '', FIXE = F.fixe || '';
  var TEL = MOBILE || FIXE;
  function a(p) { return PREST.indexOf(p) >= 0; }
  var CONCERTS = a('concerts');

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function maintenant() {
    var m = Q.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/);
    var an, mo, jo, hh, mi;
    if (m) { an = +m[1]; mo = +m[2]; jo = +m[3]; hh = +(m[4] || 21); mi = +(m[5] || 0); }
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
  /* ouvert maintenant ? on regarde aujourd'hui et la nuit d'hier qui déborde après minuit */
  function etatMaintenant() {
    if (!HOR) return null;
    var j = NOW.j, m = NOW.min, k;
    var hier = HOR[(j + 6) % 7];
    for (k = 0; k < hier.length; k++) if (hier[k][1] > 1440 && m + 1440 < hier[k][1]) return { ouvert: true, fin: hier[k][1] - 1440 + 1440, finAbs: hier[k][1] - 1440, depuisHier: true, reste: hier[k][1] - 1440 - m };
    for (k = 0; k < HOR[j].length; k++) if (m >= HOR[j][k][0] && m < HOR[j][k][1]) return { ouvert: true, fin: HOR[j][k][1], finAbs: HOR[j][k][1], reste: HOR[j][k][1] - m };
    for (k = 0; k < HOR[j].length; k++) if (m < HOR[j][k][0]) return { ouvert: false, plusTard: HOR[j][k], dans: HOR[j][k][0] - m };
    for (var n = 1; n <= 7; n++) { var jj = (j + n) % 7; if (HOR[jj].length) return { ouvert: false, prochain: jj, jours: n, debut: HOR[jj][0][0] }; }
    return { ouvert: false };
  }
  function happyMaintenant() {
    if (!HAP) return null;
    var r = HAP[NOW.j], m = NOW.min;
    for (var k = 0; k < r.length; k++) {
      if (m >= r[k][0] && m < r[k][1]) return { encours: true, fin: r[k][1], reste: r[k][1] - m, p: r[k] };
      if (m < r[k][0]) return { avenir: true, p: r[k] };
    }
    return r.length ? { fini: true, p: r[0] } : null;
  }
  function quand(n, jj) { return n === 1 ? 'demain' : JOURS[jj]; }
  var etat = etatMaintenant();

  /* l'heure type d'ouverture et de fermeture (la plus fréquente) : elle date les chapitres de la soirée */
  function plusFrequent(l) { var c = {}, best = null; l.forEach(function (v) { c[v] = (c[v] || 0) + 1; if (best === null || c[v] > c[best]) best = v; }); return best === null ? null : +best; }
  var OUV = HOR ? plusFrequent(HOR.filter(function (r) { return r.length; }).map(function (r) { return r[r.length - 1][0]; })) : null;
  var FER = HOR ? plusFrequent(HOR.filter(function (r) { return r.length; }).map(function (r) { return r[r.length - 1][1]; })) : null;
  function demiHeure(m) { return Math.round(m / 30) * 30; }
  var CHAP = (function () {
    var noms = ['À la tombée du jour', 'Plus tard', 'Entre deux verres', 'Au cœur de la nuit', 'Avant la fermeture'];
    if (OUV == null || FER == null || FER - OUV < 150) return noms;
    var t = [OUV, demiHeure(OUV + (FER - OUV) * 0.28), demiHeure(OUV + (FER - OUV) * 0.45), demiHeure(OUV + (FER - OUV) * 0.66), FER - 30];
    return noms.map(function (n, i) { return hh(t[i]) + ', ' + n.charAt(0).toLowerCase() + n.slice(1); });
  })();

  /* ---------------- la carte ---------------- */
  var CARTE = {
    cocktails: { titre: 'Les cocktails', texte: 'Les grands classiques bien dosés, et des créations qui changent avec la saison.', ex: [['Negroni', 'gin, vermouth rouge, bitter'], ['Old fashioned', 'whisky, sucre, amers, zeste d’orange'], ['Daiquiri', 'rhum, citron vert, sucre'], ['Spritz', 'apéritif amer, prosecco, eau gazeuse'], ['La création du moment', 'selon la saison et l’humeur du barman']] },
    sansalcool: { titre: 'Sans alcool', texte: 'De vrais verres pour ceux qui conduisent, ceux qui récupèrent, ceux qui n’ont pas envie.', ex: [['Le cocktail sans alcool', 'préparé comme les autres'], ['La citronnade maison', 'citron pressé, eau pétillante'], ['Le spritz sans alcool', 'amer sans alcool, raisin pétillant'], ['Les jus pressés', 'selon la saison']] },
    bulles: { titre: 'Les bulles', texte: 'Crémants, champagnes de vignerons et pétillants naturels, à la coupe ou à la bouteille.', ex: [['Le crémant', 'à la coupe'], ['Le champagne de vigneron', 'à la coupe ou à la bouteille'], ['Le pétillant naturel', 'pour changer'], ['La bouteille à partager', 'pour fêter quelque chose']] },
    vins: { titre: 'Les vins', texte: 'Au verre ou à la bouteille, souvent chez de petits vignerons, avec un conseil quand on hésite.', ex: [['Le rouge du moment', 'souple, à boire frais'], ['Le blanc minéral', 'sec et tendu'], ['L’orange', 'macéré, pour les curieux'], ['Le vin du vigneron invité', 'au verre'], ['La bouteille à partager', 'à choisir à la cave']] },
    pression: { titre: 'À la pression', texte: 'Des fûts qui tournent avec les saisons : blonde, blanche, ambrée, et la bière du coin.', ex: [['La blonde', 'légère, pour commencer'], ['La blanche', 'fraîche, un zeste'], ['L’ambrée', 'ronde, un peu caramel'], ['La bière du coin', 'd’un brasseur voisin']] },
    bouteilles: { titre: 'En bouteille', texte: 'Une cave de bières de brasseurs, des plus légères aux plus noires.', ex: [['Les blondes et les blanches', ''], ['Les houblonnées', ''], ['Les brunes et les stouts', ''], ['Les sans gluten', '']] },
    grignoter: { titre: 'À grignoter', texte: 'De quoi accompagner le verre sans passer à table.', ex: [['La planche de charcuterie', 'à partager'], ['La planche de fromages', 'affinés'], ['La planche mixte', 'pour deux ou pour six'], ['Les petites assiettes', 'selon le marché'], ['Les olives et les amandes', 'pour patienter']] }
  };
  var CATS = T.carte.slice();
  if (F.carte) Object.keys(F.carte).forEach(function (k) { if (CARTE[k] && CATS.indexOf(k) < 0) CATS.push(k); });

  /* ---------------- les recettes de l'humeur (exemples, jamais présentés comme la carte du bar) ---------------- */
  var C = { gin: '#e9e5d6', vodka: '#ebe8df', citron: '#efe39a', cvert: '#d6e39a', sucre: '#f3ecdc', mure: '#5a1330', cassis: '#47102a', vermouth: '#6e1a18', bitter: '#c22f1d', amer: '#df5520', prosecco: '#f1dc97', champ: '#efd88a', eau: '#dbe7ea', gingembre: '#e2bd6c', bourbon: '#b06a24', cafe: '#3a2217', espresso: '#20120a', pomme: '#e5c86f', romarin: '#c9d4a0', blanc: '#ecdea0', raisin: '#ecca90', biere: '#e2a93b', grenadine: '#a8102a', limonade: '#edf0e2', amerb: '#5a2414' };
  var RECETTES = {
    cocktails: {
      doux: { nom: 'Le Bramble', verre: 'tumbler', glace: true, c: [['Gin', 5, C.gin], ['Jus de citron', 2.5, C.citron], ['Sirop de sucre', 1.5, C.sucre], ['Crème de mûre', 1.5, C.mure]], geste: 'Au shaker avec le gin, le citron et le sucre, servi sur glace pilée ; la crème de mûre coule en dernier.', garni: 'Une mûre et un quartier de citron.', note: 'Fruité, frais, une douceur de mûre.' },
      amer: { nom: 'Le Negroni', verre: 'tumbler', glace: true, c: [['Gin', 3, C.gin], ['Vermouth rouge', 3, C.vermouth], ['Bitter italien', 3, C.bitter]], geste: 'Au verre à mélange, trente secondes sur la glace, servi sur un gros glaçon.', garni: 'Un zeste d’orange pressé au-dessus du verre.', note: 'Amer, sec, une pointe d’orange.' },
      petillant: { nom: 'Le Spritz', verre: 'vin', glace: true, c: [['Apéritif amer', 6, C.amer], ['Prosecco', 9, C.prosecco], ['Eau gazeuse', 3, C.eau]], geste: 'Directement dans le verre, sur beaucoup de glace : l’apéritif, puis les bulles, puis un trait d’eau gazeuse.', garni: 'Une rondelle d’orange.', note: 'Léger, pétillant, doux-amer.' },
      sans: { nom: 'Le Mule sans alcool', verre: 'highball', glace: true, c: [['Jus de citron vert', 2, C.cvert], ['Sirop de gingembre', 2, C.gingembre], ['Eau pétillante', 12, C.eau]], geste: 'Sur glace, dans le verre : le citron vert, le gingembre, puis l’eau pétillante, d’un seul tour de cuillère.', garni: 'Concombre et menthe.', note: 'Vif, piquant, rafraîchissant.' }
    },
    hotel: {
      doux: { nom: 'L’Espresso martini', verre: 'coupe', c: [['Vodka', 4, C.vodka], ['Sirop de sucre', 1, C.sucre], ['Liqueur de café', 2, C.cafe], ['Espresso', 3, C.espresso]], geste: 'Au shaker, fort et longtemps, pour une mousse fine sur le dessus.', garni: 'Trois grains de café.', note: 'Doux, rond, réveillé par le café.' },
      amer: { nom: 'Le Boulevardier', verre: 'tumbler', glace: true, c: [['Bourbon', 3, C.bourbon], ['Vermouth rouge', 3, C.vermouth], ['Bitter italien', 3, C.bitter]], geste: 'Au verre à mélange, servi sur un gros glaçon.', garni: 'Un zeste d’orange.', note: 'Ample, boisé, amer.' },
      petillant: { nom: 'Le French 75', verre: 'flute', c: [['Gin', 3, C.gin], ['Jus de citron', 1.5, C.citron], ['Sirop de sucre', 1, C.sucre], ['Champagne', 6, C.champ]], geste: 'Le gin, le citron et le sucre au shaker, allongés de champagne bien froid.', garni: 'Un zeste de citron.', note: 'Vif, élégant, plein de bulles.' },
      sans: { nom: 'Le Fizz du jardin', verre: 'highball', glace: true, c: [['Jus de pomme pressée', 6, C.pomme], ['Jus de citron', 2, C.citron], ['Sirop de romarin', 1.5, C.romarin], ['Eau pétillante', 8, C.eau]], geste: 'Sur glace, dans le verre, allongé d’eau pétillante au dernier moment.', garni: 'Une branche de romarin.', note: 'Frais, végétal, à peine sucré.' }
    },
    vins: {
      doux: { nom: 'Le Kir', verre: 'vin', c: [['Crème de cassis', 1.5, C.cassis], ['Vin blanc sec', 10, C.blanc]], geste: 'La crème de cassis au fond du verre, le vin blanc bien froid par-dessus.', garni: 'Rien : il se suffit.', note: 'Fruité, doux, le grand classique de l’apéritif.' },
      amer: { nom: 'L’Americano', verre: 'tumbler', glace: true, c: [['Bitter italien', 3, C.bitter], ['Vermouth rouge', 3, C.vermouth], ['Eau gazeuse', 6, C.eau]], geste: 'Sur glace, directement dans le verre, allongé d’eau gazeuse.', garni: 'Une demi-rondelle d’orange.', note: 'Amer, léger, désaltérant.' },
      petillant: { nom: 'Le Kir pétillant', verre: 'flute', c: [['Crème de mûre', 1, C.mure], ['Crémant', 12, C.champ]], geste: 'La crème de mûre au fond de la flûte, le crémant versé doucement.', garni: 'Une mûre, si la saison le permet.', note: 'Bulles fines, une note de fruits noirs.' },
      sans: { nom: 'Le Spritz sans alcool', verre: 'vin', glace: true, c: [['Amer sans alcool', 6, C.amer], ['Jus de raisin pétillant', 9, C.raisin], ['Eau gazeuse', 3, C.eau]], geste: 'Sur glace, dans un grand verre à vin, comme son grand frère.', garni: 'Une rondelle d’orange.', note: 'Doux-amer, pétillant, sans un degré.' }
    },
    quartier: {
      doux: { nom: 'Le Monaco', verre: 'pinte', c: [['Sirop de grenadine', 2, C.grenadine], ['Limonade', 10, C.limonade], ['Bière blonde', 13, C.biere]], geste: 'La grenadine au fond, la limonade, puis la bière tirée doucement.', garni: 'Rien de plus.', note: 'Doux, frais, couleur rubis.' },
      amer: { nom: 'L’Amer bière', verre: 'pinte', c: [['Amer', 3, C.amerb], ['Bière blonde', 25, C.biere]], geste: 'L’amer au fond du verre, la bière tirée par-dessus.', garni: 'Un zeste de citron, pour qui aime.', note: 'Le classique du Nord et de l’Est : amer, orangé, désaltérant.' },
      petillant: { nom: 'Le Spritz', verre: 'vin', glace: true, c: [['Apéritif amer', 6, C.amer], ['Prosecco', 9, C.prosecco], ['Eau gazeuse', 3, C.eau]], geste: 'Directement dans le verre, sur beaucoup de glace : l’apéritif, les bulles, un trait d’eau gazeuse.', garni: 'Une rondelle d’orange.', note: 'Léger, pétillant, doux-amer.' },
      sans: { nom: 'La Citronnade maison', verre: 'highball', glace: true, c: [['Jus de citron', 4, C.citron], ['Sirop de sucre', 2, C.sucre], ['Eau pétillante', 14, C.eau]], geste: 'Le citron pressé minute, le sucre, l’eau pétillante, sur glace.', garni: 'Quelques feuilles de menthe.', note: 'Acidulée, fraîche, faite à la minute.' }
    }
  };
  var REC = RECETTES[T.recettes];
  var HUMEURS = [['doux', 'Doux'], ['amer', 'Amer'], ['petillant', 'Pétillant'], ['sans', 'Sans alcool']];

  /* les verres dessinés au trait (viewBox 0 0 120 200) : contour, zone du liquide, pied */
  var VERRES = {
    tumbler: { bord: 'M12 46h96l-6 134q-1 10-11 10H29q-10 0-11-10z', liq: [18, 72, 102, 182], pied: '', reflet: 'M24 58l4 112' },
    highball: { bord: 'M32 26h56l-3 156q0 8-8 8H43q-8 0-8-8z', liq: [37, 44, 83, 184], pied: '', reflet: 'M40 34l2 140' },
    coupe: { bord: 'M10 58h100q-2 44-50 50Q12 102 10 58z', liq: [12, 64, 108, 108], pied: 'M57 107h6v62h-6zM30 182q0-12 30-13 30 1 30 13z', reflet: 'M20 66q4 22 22 30' },
    flute: { bord: 'M42 14h36q4 70-12 96h-12Q38 84 42 14z', liq: [43, 30, 77, 108], pied: 'M57 108h6v60h-6zM34 182q0-12 26-13 26 1 26 13z', reflet: 'M48 22q-1 40 6 70' },
    vin: { bord: 'M24 22h72q10 72-36 86Q14 94 24 22z', liq: [24, 50, 96, 108], pied: 'M57 106h6v62h-6zM32 182q0-12 28-13 28 1 28 13z', reflet: 'M32 32q-2 40 12 60' },
    pinte: { bord: 'M26 16h68l-8 166q0 8-8 8H42q-8 0-8-8z', liq: [30, 40, 90, 186], pied: '', reflet: 'M36 26l6 150' }
  };
  var nVerre = 0;
  function verreSvg(r) {
    var v = VERRES[r.verre] || VERRES.tumbler, id = 'vr' + (nVerre++);
    var x0 = v.liq[0], y0 = v.liq[1], x1 = v.liq[2], y1 = v.liq[3];
    var total = r.c.reduce(function (s, x) { return s + x[1]; }, 0), y = y1, h = '';
    /* les couches, du fond vers le haut, dans l'ordre de la recette */
    r.c.forEach(function (x, i) {
      var hc = (y1 - y0) * x[1] / total;
      h += '<rect class="couche" style="--i:' + i + '" x="' + x0 + '" y="' + (y - hc).toFixed(1) + '" width="' + (x1 - x0) + '" height="' + (hc + 0.6).toFixed(1) + '" fill="' + x[2] + '"/>';
      y -= hc;
    });
    var glace = r.glace ? '<g class="glace" style="--i:' + r.c.length + '"><rect x="' + (x0 + 10) + '" y="' + (y0 + 8) + '" width="26" height="24" rx="4" transform="rotate(-12 ' + (x0 + 23) + ' ' + (y0 + 20) + ')"/><rect x="' + (x1 - 38) + '" y="' + (y0 + 30) + '" width="24" height="22" rx="4" transform="rotate(9 ' + (x1 - 26) + ' ' + (y0 + 41) + ')"/></g>' : '';
    return '<svg class="verre-svg" viewBox="0 0 120 200" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + v.bord + '"/></clipPath></defs>' +
      '<path class="v-fond" d="' + v.bord + '"/><g clip-path="url(#' + id + ')">' + h + glace + '<rect class="v-voile" x="0" y="0" width="120" height="200"/></g>' +
      '<path class="v-bord" d="' + v.bord + '"/>' + (v.pied ? '<path class="v-pied" d="' + v.pied + '"/>' : '') + '<path class="v-reflet" d="' + v.reflet + '"/></svg>';
  }

  /* ---------------- la bande de nuit : de 14 h à 4 h ---------------- */
  var B0 = 14 * 60, B1 = 28 * 60;
  function pos(m) { return Math.max(0, Math.min(100, (m - B0) * 100 / (B1 - B0))); }
  function bande(r, opts) {
    opts = opts || {};
    var h = '<div class="bande' + (opts.petite ? ' petite' : '') + (opts.ici ? ' ici' : '') + '"><div class="b-piste">';
    if (r && r.length) r.forEach(function (p) {
      var d = p[0] < B0 && p[1] > B0 ? B0 : p[0];
      h += '<span class="b-ouvert" style="left:' + pos(d).toFixed(2) + '%;width:' + (pos(p[1]) - pos(d)).toFixed(2) + '%"></span>';
    });
    else if (opts.vide) h += '<span class="b-ouvert attente" style="left:28.6%;width:57%"><em>' + e(opts.vide) + '</em></span>';
    if (opts.aiguille != null) h += '<span class="b-aiguille" style="left:' + pos(opts.aiguille).toFixed(2) + '%"><b>' + nb(hh(opts.aiguille)) + '</b></span>';
    h += '</div>';
    if (opts.reperes) {
      h += '<div class="b-reperes">';
      for (var m = B0; m <= B1; m += 120) h += '<span style="left:' + pos(m).toFixed(2) + '%"' + ((m - B0) % 240 ? ' class="mineur"' : '') + '>' + nb(hh(m)) + '</span>';
      h += '</div>';
    }
    return h + '</div>';
  }

  /* ================= les pages ================= */
  var appel = TEL ? '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler, ' + nb(TEL) + '</a>' : '';
  var kicker = '<p class="cap kicker"><span class="mot">' + e(METIER) + '</span> <span class="sep">à</span> <span class="mot">' + e(VILLE) + '</span></p>';
  var accroche = F.description || T.accroche;
  var disp = F.disposition || 'a';
  function etatCourt() {
    if (!etat) return '<span class="neon-mini">bonsoir</span><span>Ce soir, ' + e(JOURS[NOW.j]) + '</span>';
    if (etat.ouvert) return '<span class="neon-mini">ouvert</span><span>jusqu’à ' + nb(hh(etat.finAbs)) + '</span>';
    if (etat.plusTard) return '<span class="neon-mini eteint">ouvert</span><span>ce soir dès ' + nb(hh(etat.plusTard[0])) + '</span>';
    if (etat.prochain != null) return '<span class="neon-mini eteint">fermé</span><span>on rouvre ' + e(quand(etat.jours, etat.prochain)) + ' à ' + nb(hh(etat.debut)) + '</span>';
    return '<span class="neon-mini eteint">fermé</span>';
  }

  /* ---- 1. ce soir (accueil) ---- */
  var mention = function (k) { return estPro(k) ? '' : '<p class="mention">Photo d’illustration</p>'; };
  var titreNom = '<h1 class="titre h-nom">' + lettres(NOM) + '</h1>';
  var hActions = '<div class="h-actions"><a class="bt bt-or" href="#reserver">Réserver une table</a><a class="h-etat" href="#cesoir">' + etatCourt() + '</a></div>';
  var heros;
  if (disp === 'b') {
    heros = '<section class="heros h-b"><div class="h-texte">' + kicker + titreNom + '<p class="h-accroche">' + e(accroche) + '</p>' + hActions + '</div>' +
      '<div class="h-cadre"><span class="h-laiton"></span>' + figure('heros', 'Le bar le soir', '(min-width: 900px) 42vw, 100vw', 'h-photo') + mention('heros') + '</div></section>';
  } else if (disp === 'c') {
    heros = '<section class="heros h-c"><div class="h-haut">' + kicker + titreNom + '</div>' +
      '<div class="h-bandeau">' + figure('heros', 'Le bar le soir', '100vw', 'h-photo') + mention('heros') + '</div>' +
      '<div class="h-bas"><p class="h-accroche">' + e(accroche) + '</p>' + hActions + '</div></section>';
  } else {
    heros = '<section class="heros h-a">' + figure('heros', 'Le bar le soir', '100vw', 'h-photo') + '<div class="h-voile"></div>' +
      '<div class="h-texte">' + kicker + titreNom + '<p class="h-accroche">' + e(accroche) + '</p>' + hActions + '</div>' + mention('heros') + '</section>';
  }

  var cesoir = '<section class="cesoir" id="cesoir"><div class="cs-gauche">' +
    '<p class="cap"><span class="cs-date"></span></p><p class="neon" aria-hidden="true"><span class="tube"></span></p>' +
    '<h2 class="titre cs-phrase"></h2><p class="cs-sous"></p></div>' +
    '<div class="cs-droite"><div class="cs-bande"></div><div class="cs-prog"><div><p class="cap">Au programme ce soir</p><p class="cs-soiree"></p></div><div class="cs-hh"><p class="cap">Happy hour</p><p class="cs-happy"></p></div></div>' +
    '<a class="lien" href="#venir">Toutes les nuits de la semaine</a></div></section>';

  var apero = '<section class="chap apero"><div class="ap-photos">' + figure('apero-1', 'Un verre préparé au comptoir', '(min-width: 900px) 30vw, 70vw', 'p1') + figure('apero-2', 'La salle le soir', '(min-width: 900px) 26vw, 60vw', 'p2') + '</div>' +
    '<div class="ch-texte"><p class="cap moment">' + e(CHAP[0]) + '</p><h2 class="titre">' + mots('L’apéritif') + '</h2>' + T.apero.map(function (p) { return '<p>' + nb(p) + '</p>'; }).join('') + '</div></section>';

  var humeurBts = HUMEURS.map(function (x, i) { return '<button type="button" class="hu-bt' + (i === 0 ? ' on' : '') + '" data-h="' + x[0] + '" aria-pressed="' + (i === 0) + '"><span>' + e(x[1]) + '</span></button>'; }).join('');
  var humeurPhotos = HUMEURS.map(function (x, i) { return '<figure class="hu-ph' + (i === 0 ? ' on' : '') + '" data-h="' + x[0] + '">' + img(ph('humeur-' + x[0]), 'Un verre ' + x[1].toLowerCase(), '(min-width: 900px) 34vw, 90vw') + '</figure>'; }).join('');
  var humeur = '<section class="chap humeur" id="humeur"><div class="hu-gauche"><div class="hu-tete"><div><p class="cap moment">' + e(CHAP[1]) + '</p><h2 class="titre">' + mots('Le verre de votre humeur') + '</h2></div>' +
    '<p class="hu-ex">Choisissez une humeur : une recette d’exemple se verse. <em>Votre carte ici.</em></p></div>' +
    '<div class="hu-choix" role="group" aria-label="Votre humeur">' + humeurBts + '</div></div>' +
    '<div class="hu-scene"><div class="hu-verre"></div><div class="hu-recette" aria-live="polite"></div><div class="hu-photos">' + humeurPhotos + '<p class="mention">Photo d’illustration</p></div><div class="hu-baisse" aria-hidden="true"></div></div></section>';

  var gr = CARTE.grignoter;
  var grignoter = '<section class="chap grignoter"><div class="ch-texte"><p class="cap moment">' + e(CHAP[2]) + '</p><h2 class="titre">' + mots('À grignoter') + '</h2><p>' + nb(T.grignoter) + '</p>' +
    '<ul class="gr-liste">' + gr.ex.slice(0, 4).map(function (x) { return '<li><span>' + e(x[0]) + '</span></li>'; }).join('') + '</ul><p class="vide">Exemples, votre carte à grignoter ici.</p></div>' +
    '<div class="gr-photos">' + figure('grignoter-1', 'Une planche à partager', '(min-width: 900px) 24vw, 60vw', 'g1') + figure('grignoter-2', 'De quoi grignoter', '(min-width: 900px) 20vw, 50vw', 'g2') + figure('grignoter-3', 'Une petite assiette', '(min-width: 900px) 18vw, 50vw', 'g3') + '</div></section>';

  /* la semaine des soirées : celle de la fiche, sinon un exemple propre au type, annoncé comme tel */
  var EXEMPLE = !SOI;
  var SEM = SOI || JOURS.map(function (j) { return T.soirees[j] || ''; });
  function prochainesSoirees(n) {
    var l = [];
    for (var k = 0; k < 14 && l.length < n; k++) {
      var x = jourPlus(k);
      if (HOR && !HOR[x.j].length) continue;
      if (SEM[x.j]) l.push({ x: x, t: SEM[x.j], k: k });
    }
    return l;
  }
  function dateTxt(x, k) { return k === 0 ? 'Ce soir' : k === 1 ? 'Demain soir' : maj(JOURS[x.j]) + ' ' + quantieme(x.jour) + ' ' + MOIS[x.mois]; }
  var soireesAcc = '<section class="chap soirees-acc">' + figure('soirees', 'Une soirée au bar', '(min-width: 900px) 46vw, 100vw', 'sa-photo') +
    '<div class="ch-texte"><p class="cap moment">' + e(CHAP[3]) + '</p><h2 class="titre">' + mots('Les soirées') + '</h2>' +
    '<ol class="sa-liste">' + prochainesSoirees(3).map(function (s) { return '<li><span class="sa-date">' + e(dateTxt(s.x, s.k)) + '</span><span class="sa-nom">' + e(s.t) + '</span></li>'; }).join('') + '</ol>' +
    (EXEMPLE ? '<p class="vide">Une semaine d’exemple : ici, vos vraies soirées.</p>' : '') + '<a class="lien" href="#soirees">Tout le programme</a></div></section>';

  var galerie = GALERIE.length ? '<section class="galerie"><p class="cap">En images</p><div class="ga-rang">' + GALERIE.map(function (p) { return '<figure class="photo pro">' + img(p, 'Le bar', '30vw') + '</figure>'; }).join('') + '</div></section>' : '';

  function fermetureTxt() {
    if (!HOR) return '<span class="vide">Ici, votre heure de fermeture.</span>';
    if (etat && etat.ouvert) return 'Ce soir, on ferme à ' + nb(hh(etat.finAbs)) + '.';
    var r = HOR[NOW.j];
    if (r.length) return 'Ce soir, on ferme à ' + nb(hh(r[r.length - 1][1])) + '.';
    return 'Ce soir, relâche. On ferme d’habitude à ' + nb(hh(FER)) + '.';
  }
  var dernier = '<section class="dernier">' + figure('dernier', 'Le bar en fin de soirée', '100vw', 'de-photo') + '<div class="de-voile"></div>' +
    '<div class="de-texte"><p class="cap moment">' + e(CHAP[4]) + '</p><h2 class="titre">' + mots('Le dernier verre') + '</h2><p class="de-heure">' + fermetureTxt() + '</p>' +
    '<p>Une table pour ce soir, un anniversaire, un afterwork, ou tout le bar pour vous.</p>' +
    '<div class="actions"><a class="bt bt-or" href="#reserver">Réserver une table</a><a class="bt" href="#reserver" data-mode="privat">Privatiser le bar</a></div></div></section>';

  var pAccueil = heros + cesoir + apero + humeur + grignoter + soireesAcc + galerie + dernier;

  /* ---- les têtes de page ---- */
  function tete(k, moment, titre, texte) {
    return '<section class="tete-page">' + figure(k, titre, '(min-width: 900px) 60vw, 100vw', 'tp-photo') + '<div class="tp-voile"></div>' +
      '<div class="tp-texte"><p class="cap moment">' + e(moment) + '</p><h1 class="titre">' + mots(titre) + '</h1><p>' + nb(texte) + '</p></div>' + (estPro(k) ? '' : '<p class="mention">Photo d’illustration</p>') + '</section>';
  }

  /* ---- 2. la carte ---- */
  var noteVue = 0; /* 10/12 : la note « exemples » une seule fois */
  var rayons = CATS.map(function (k, i) {
    var c = CARTE[k], vraie = F.carte && F.carte[k] && F.carte[k].length;
    var l = vraie ? F.carte[k].map(function (x) { return [x.nom || '', x.desc || '', x.prix || '']; }) : c.ex.map(function (x) { return [x[0], x[1], '']; });
    return '<section class="rayon' + (i % 2 ? ' inverse' : '') + '" id="carte-' + k + '"><div class="ra-tete"><p class="cap">' + (i + 1 < 10 ? 'Chapitre ' : '') + ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'][i] + '</p><h2 class="titre">' + mots(maj(c.titre.replace(/^(Les|La|Le) /, ''))) + '</h2><p>' + nb(c.texte) + '</p>' +
      (vraie || noteVue++ ? '' : '<p class="vide">Exemples : votre carte et vos prix ici.</p>') + '</div>' +
      '<ul class="ra-liste">' + l.map(function (x) { return '<li><span class="ra-nom">' + e(x[0]) + '</span>' + (x[1] ? '<span class="ra-desc">' + e(x[1]) + '</span>' : '') + '<span class="ra-prix' + (x[2] ? '' : ' attente') + '">' + (x[2] ? nb(x[2]) : 'votre prix') + '</span></li>'; }).join('') + '</ul>' +
      figure('carte-' + k, c.titre, '(min-width: 900px) 30vw, 100vw', 'ra-photo') + '</section>';
  }).join('');
  var pCarte = tete('carte-tete', CHAP[1], TYPE === 'vins' ? 'Au verre, à la bouteille' : 'Derrière le comptoir', TYPE === 'vins' ? 'Ce qui s’ouvre ce soir, et de quoi grignoter autour.' : 'Ce qui se prépare ce soir, et de quoi grignoter autour.') +
    '<nav class="ca-sommaire" aria-label="Chapitres de la carte">' + CATS.map(function (k) { return '<a href="#carte-' + k + '">' + e(CARTE[k].titre) + '</a>'; }).join('') + '<a href="#humeur">Le verre de votre humeur</a></nav>' + rayons +
    '<section class="ca-fin"><p class="titre">' + mots('Vous hésitez ?') + '</p><p>Dites votre humeur au comptoir, ou essayez ici.</p><a class="bt bt-or" href="#humeur">Le verre de votre humeur</a></section>';

  /* ---- 3. les soirées ---- */
  var programme = '';
  for (var k = 0; k < 7; k++) {
    var x = jourPlus(k), ferme = HOR && !HOR[x.j].length, s = SEM[x.j];
    programme += '<li class="' + (k === 0 ? 'ce-soir' : '') + (ferme ? ' relache' : '') + '"><span class="pr-num">' + quantieme(x.jour) + '</span><span class="pr-jour">' + e(k === 0 ? 'Ce soir' : maj(JOURS[x.j])) + '<small>' + e(MOIS[x.mois]) + '</small></span>' +
      '<span class="pr-quoi">' + (ferme ? 'Relâche' : s ? e(s) : '<span class="vide">Ici, votre soirée</span>') + '</span><span class="pr-heure">' + (HOR && !ferme ? nb(joursTxt(HOR[x.j])) : '') + '</span></li>';
  }
  var formats = [
    ['soirees-concerts', CONCERTS || TYPE === 'hotel' ? 'Les concerts' : 'La musique', CONCERTS ? 'Un duo acoustique, un piano, une voix : la musique se joue près du comptoir, assez bas pour qu’on s’entende encore.' : 'Une playlist choisie, parfois un musicien invité : la musique accompagne la soirée sans jamais la couvrir.', CONCERTS ? 'Les dates sont au programme. Vous jouez et la salle vous plaît ? Écrivez-nous.' : 'Les soirs de musique sont annoncés au programme.'],
    ['soirees-degust', T.degust[0], T.degust[1], 'Les prochaines dates sont annoncées au programme, et l’on peut en organiser une pour votre groupe.'],
    ['soirees-privat', 'Privatiser le bar', 'Un anniversaire, un pot de départ, une soirée d’entreprise : le bar pour vous et vos invités, avec une carte pensée pour l’occasion.', 'Dites-nous la date, le nombre d’invités et l’envie : on vous répond avec une proposition.']
  ];
  var pSoirees = tete('soirees-tete', CHAP[3], 'Cette semaine au bar', 'Les prochains soirs, et ceux qu’on peut vous préparer.') +
    '<section class="programme"><div class="pg-tete"><p class="cap">Les sept prochains soirs</p><h2 class="titre">' + mots('Au programme') + '</h2>' + '<p class="pg-texte">Ce soir est souligné. Une soirée vous tente : réservez votre table, ou demandez le bar pour vous.</p>' + (EXEMPLE ? '<p class="vide">Une semaine d’exemple, propre aux bars comme le vôtre : ici, vos vraies soirées.</p>' : '') + '<div class="actions"><a class="bt bt-or" href="#reserver">Réserver une table</a></div></div><ol class="pg-liste">' + programme + '</ol></section>' +
    '<section class="formats">' + formats.map(function (f, i) {
      return '<article class="format' + (i % 2 ? ' inverse' : '') + '" id="' + (f[0] === 'soirees-privat' ? 'privatiser' : f[0]) + '">' + figure(f[0], f[1], '(min-width: 900px) 50vw, 100vw', 'fo-photo') +
        '<div class="fo-texte"><h2 class="titre">' + mots(f[1]) + '</h2><p>' + nb(f[2]) + '</p><p>' + nb(f[3]) + '</p>' + (f[0] === 'soirees-privat' ? '<a class="bt bt-or" href="#reserver" data-mode="privat">Demander une privatisation</a>' : '') + '</div></article>';
    }).join('') + '</section>';

  /* ---- 4. réserver ---- */
  var occasions = ['Juste un verre', 'Un anniversaire', 'Un afterwork', 'Un pot de départ', 'Un rendez-vous', 'Une soirée d’entreprise'];
  var pReserver = '<section class="resa">' + figure('resa-fond', 'Le bar le soir', '100vw', 'rs-fond') + '<div class="rs-voile"></div>' +
    '<div class="rs-tete"><p class="cap moment">Réserver ou privatiser</p><h1 class="titre">' + mots('Une table pour ce soir ?') + '</h1><p>Choisissez le soir, l’heure et le nombre : le bar vous répond pour confirmer.</p></div>' +
    '<div class="rs-corps"><form class="rz" onsubmit="return false">' +
    '<fieldset><legend class="cap">Vous voulez</legend><div class="choix rz-mode"><button type="button" data-mode="table" class="on" aria-pressed="true">Une table</button><button type="button" data-mode="privat" aria-pressed="false">Privatiser le bar</button></div></fieldset>' +
    '<fieldset><legend class="cap">Quel soir</legend><div class="choix" id="rz-jours"></div><label class="rz-date">Une autre date <input type="date" id="rz-date"></label></fieldset>' +
    '<fieldset><legend class="cap">Vers quelle heure</legend><div class="choix" id="rz-heures"></div></fieldset>' +
    '<fieldset><legend class="cap">Combien serez-vous</legend><div class="rz-nombre"><button type="button" id="rz-moins" aria-label="Une personne de moins">−</button><output id="rz-n" aria-live="polite">4</output><button type="button" id="rz-plus" aria-label="Une personne de plus">+</button><span class="rz-mot-n"></span></div><p class="rz-astuce" id="rz-astuce"></p></fieldset>' +
    '<fieldset><legend class="cap">L’occasion</legend><div class="choix" id="rz-occ">' + occasions.map(function (o, i) { return '<button type="button" data-v="' + e(o) + '"' + (i === 0 ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + e(o) + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="rz-libre"><label><span class="cap">Votre prénom</span><input id="rz-prenom" type="text" autocomplete="given-name" maxlength="40"></label><label><span class="cap">Un mot</span><input id="rz-mot" type="text" maxlength="140" placeholder="une table au calme, un gâteau…"></label></fieldset>' +
    '</form><aside class="carton-zone"><div class="carton"><p class="ct-nom">' + e(NOM) + '</p><p class="ct-titre" id="ct-titre"></p><p class="ct-msg" id="ct-msg"></p><div class="ct-actions" id="ct-actions"></div></div></aside></div></section>';

  /* ---- 5. venir ---- */
  var adr = F.adresse || '';
  var carteLien = adr ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(NOM + ' ' + adr) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(NOM + ' ' + VILLE);
  var semaineBandes = JOURS.map(function (j, i) {
    var r = HOR ? HOR[i] : null, auj = i === NOW.j;
    return '<li class="' + (auj ? 'auj' : '') + '"><span class="sb-jour">' + e(maj(j)) + '</span>' + bande(r, { petite: true, ici: auj, vide: HOR ? '' : 'vos horaires', aiguille: auj ? NOW.min + (NOW.min < 6 * 60 ? 1440 : 0) : null }) +
      '<span class="sb-txt">' + (HOR ? (r.length ? nb(joursTxt(r)) : 'fermé') : '<span class="vide">à remplir</span>') + '</span></li>';
  }).join('');
  var reseaux = [F.instagram ? '<a href="https://www.instagram.com/' + e(String(F.instagram).replace(/^@/, '')) + '" target="_blank" rel="noopener">Instagram</a>' : '', F.facebook ? '<a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : ''].filter(Boolean).join('');
  var pVenir = '<section class="venir">' + '<div class="ve-texte"><p class="cap moment">Venir</p><h1 class="titre ve-adr">' + (adr ? mots(adr.split(',')[0]) : mots(VILLE)) + '</h1>' +
    '<p class="ve-ville">' + e(adr ? adr.split(',').slice(1).join(',').trim() || VILLE : (F.dans ? maj(F.dans) : METIER + ' à ' + VILLE)) + '</p>' + (adr ? '' : '<p class="vide">Ici, votre adresse exacte.</p>') +
    '<div class="actions"><a class="bt bt-or" href="' + e(carteLien) + '" target="_blank" rel="noopener">L’itinéraire</a>' + appel + '</div>' + (reseaux ? '<p class="ve-reseaux">' + reseaux + '</p>' : '') +
    ((F.communes || []).length > 1 ? '<p class="ve-communes">On vient aussi de ' + e(F.communes.filter(function (c) { return c !== VILLE; }).join(', ')) + '.</p>' : '') + '</div>' +
    figure('venir', 'Le bar vu de la rue, le soir', '(min-width: 900px) 46vw, 100vw', 've-photo') + '</section>' +
    '<section class="semaine"><div class="se-tete"><p class="cap">Les nuits de la semaine</p><h2 class="titre">' + mots(HOR ? 'Ouvert ' + (FER != null ? 'jusqu’à ' + hh(FER) : '') : 'Vos horaires') + '</h2>' +
    '<p>' + (HOR ? 'La bande éclairée, ce sont les heures d’ouverture ; l’aiguille, c’est maintenant.' : 'Chaque bande s’éclairera aux heures où le bar est ouvert.') + (HAP ? ' Happy hour ' + nb(joursTxt(HAP.filter(function (r) { return r.length; })[0] || [])) + '.' : '') + '</p></div>' +
    '<ul class="se-liste">' + semaineBandes + '</ul><div class="se-reperes">' + bande(null, { reperes: true, petite: true }) + '</div></section>';

  var PAGES = [['accueil', 'Ce soir', pAccueil, 'Au début de la nuit'], ['carte', 'La carte', pCarte, CHAP[1]], ['soirees', 'Les soirées', pSoirees, CHAP[3]], ['reserver', 'Réserver', pReserver, 'Une table, ou tout le bar'], ['venir', 'Venir', pVenir, 'Avant la fermeture']];

  /* ---------------- le cadre ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('');
  var credits = (F.credits || []).join(', ');
  var corps =
    '<div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete"><a class="marque" href="#accueil" data-page="accueil">' + mots(NOM) + '</a><nav class="nav" aria-label="Pages">' + nav + '</nav><a class="bt bt-or bt-resa" href="#reserver">Réserver</a><button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-liens">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '"><small class="cap">' + e(p[3]) + '</small><span class="titre">' + mots(p[1]) + '</span></a>'; }).join('') + '</div>' +
    '<div class="menu-bas">' + (TEL ? '<a class="bt bt-or" href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a>' : '') + '<button class="bt" id="fermer-menu" type="button">Fermer</button></div></nav>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" id="' + p[0] + '" data-page="' + p[0] + '" hidden>' + p[2] + '</div>'; }).join('') + '</main>' +
    '<div class="extinction" aria-hidden="true"><div class="ex-iris"></div><div class="ex-noir"></div><div class="ex-lueur"></div><div class="ex-texte"><p class="cap ex-moment"></p><p class="titre ex-titre"></p></div></div>' +
    '<footer class="pied"><div class="pi-haut"><p class="titre pi-grand">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p><ul class="pi-pages">' +
    PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page="' + p[0] + '">' + e(p[1]) + '</a></li>'; }).join('') +
    T.pages.map(function (t) { return '<li class="plus">' + e(t) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pi-milieu"><p class="titre pi-nom">' + mots(NOM) + '</p><p>' + e(METIER) + (adr ? ', ' + e(adr) : ', ' + e(VILLE)) + (TEL ? ', <a href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a>' : '') + '</p>' +
    (F.siret ? '<p>SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
    '<p class="pi-alcool">L’abus d’alcool est dangereux pour la santé, à consommer avec modération. La vente d’alcool aux mineurs est interdite.</p>' +
    (credits ? '<p class="pi-credits">Photos d’illustration (Pexels) : ' + e(credits) + '. À remplacer par les vôtres.</p>' : '') +
    '<div class="pi-bas"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a><p>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</p></div></footer>';
  D.body.insertAdjacentHTML('afterbegin', corps);
  /* 10/12 : espaces insécables avant ? : ! ; et après « (jamais de ponctuation seule en début de ligne) */
  (function () {
    var tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = tw.nextNode())) if (/ [?:!;»]|« /.test(n.nodeValue) && !/SCRIPT|STYLE/.test(n.parentNode.nodeName)) l.push(n);
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/ ([?:!;»])/g, ' $1').replace(/« /g, '« '); });
  })();

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function aller(cible) {
    var el = typeof cible === 'string' ? $(cible) : cible;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -80 }); else el.scrollIntoView({ behavior: CALME ? 'auto' : 'smooth' });
  }

  /* apparitions au défilement : la lumière monte sur ce qui arrive */
  var vus = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vus.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }) : null; /* 10/12 : un peu plus haut dans l'écran */
  /* animations sans fin (néon, aiguille) : en pause hors de l'écran */
  var dehors = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }) : null;
  function observer(page) {
    $$('.photo, .titre, .cap, .ch-texte > p, .cs-droite, .hu-choix, .hu-scene, .ra-liste li, .pg-liste li, .se-liste li, .carton, .rz fieldset, .sa-liste li, .gr-liste li, .tp-texte > p, .fo-texte > p', page).forEach(function (el) {
      if (el.closest('.heros') && el.classList.contains('titre')) { el.classList.add('vu'); return; }
      if (vus && !el.classList.contains('vu')) vus.observe(el); else el.classList.add('vu');
    });
    $$('.neon, .bande.ici, .hu-scene', page).forEach(function (el) { if (dehors) dehors.observe(el); });
  }

  /* ---------------- les pages : la lumière baisse, puis remonte ---------------- */
  var ex = $('.extinction'), exM = $('.ex-moment'), exT = $('.ex-titre'), actuelle = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { var on = p.id === id; p.hidden = !on; p.classList.toggle('active', on); });
    $$('a[data-page]').forEach(function (l) { l.classList.toggle('ici', l.getAttribute('data-page') === id); });
    actuelle = id;
    var p = $('#' + id);
    observer(p);
    var hn = $('.h-nom', p);
    if (hn) { hn.classList.remove('allume'); void hn.offsetWidth; hn.classList.add('allume'); }
    if (lenis) lenis.resize();
    heroCache = null;
  }
  function changer(id, ancre) {
    if (!$('#' + id) || enCours) return;
    fermerMenu();
    if (id === actuelle) { if (ancre) aller(ancre); else if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (CALME) { montrer(id); enHaut(); if (ancre) aller(ancre); return; }
    enCours = true;
    var pg = PAGES.filter(function (p) { return p[0] === id; })[0] || [];
    exM.textContent = pg[3] || ''; exT.innerHTML = mots(pg[1] || '');
    ex.classList.remove('rouvre', 'noir'); ex.classList.add('on');
    void ex.offsetWidth;
    ex.classList.add('ferme');
    setTimeout(function () { ex.classList.add('noir'); }, 380);
    setTimeout(function () { montrer(id); enHaut(); }, 850);
    setTimeout(function () { ex.classList.add('rouvre'); ex.classList.remove('ferme'); }, 1500);
    setTimeout(function () { ex.classList.remove('on', 'rouvre', 'noir'); enCours = false; if (ancre) aller(ancre); }, 2400);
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
  var depart = (location.hash || '').slice(1).replace(/[^\w-]/g, '');
  var pDepart = depart ? $('#' + depart) : null;
  montrer(pDepart && pDepart.classList.contains('page') ? depart : 'accueil');
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1).replace(/[^\w-]/g, ''); if (h && $('#' + h) && $('#' + h).classList.contains('page')) changer(h); });

  /* le menu du téléphone */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (!menu.hidden) { menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 420); if (lenis) lenis.start(); } }
  btMenu.addEventListener('click', function () { menu.hidden = false; void menu.offsetWidth; menu.classList.add('ouvert'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var p = $('.menu-liens a', menu); if (p) p.focus(); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* l'en-tête se pose sur un fond quand on descend ; la photo d'accueil s'assombrit doucement (une seule écriture, sur elle) */
  var tete = $('.tete'), posee = false, heroCache = null, vh = window.innerHeight, apercu = $('.apercu');
  function mesurer() { vh = window.innerHeight; tete.style.setProperty('--apercu-h', apercu.offsetHeight + 'px'); }
  mesurer();
  window.addEventListener('resize', mesurer);
  function surDefile(y) {
    var p = y > 40; if (p !== posee) { posee = p; tete.classList.toggle('posee', p); }
    if (CALME || disp !== 'a' || actuelle !== 'accueil') return;
    if (!heroCache) heroCache = $('#accueil .heros .h-photo img');
    if (heroCache && y < vh * 1.2) heroCache.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0) scale(1.04)';
  }
  if (lenis) lenis.on('scroll', function (x) { surDefile(x.scroll); }); else window.addEventListener('scroll', function () { surDefile(window.pageYOffset); }, { passive: true });

  /* ---------------- Ce soir ---------------- */
  (function () {
    var neon = $('.neon .tube'), allume = false, mot = 'bonsoir', g = '', s = '';
    var aiguille = NOW.min < 6 * 60 ? NOW.min + 1440 : NOW.min;
    var r = HOR ? HOR[NOW.j].slice() : null;
    /* la nuit d'hier qui déborde après minuit fait partie de « ce soir » tant qu'elle dure */
    if (HOR && NOW.min < 6 * 60) { var hier = HOR[(NOW.j + 6) % 7]; r = hier.filter(function (p) { return p[1] > 1440; }); }
    $('.cs-date').textContent = 'Ce soir, ' + JOURS[NOW.min < 6 * 60 ? (NOW.j + 6) % 7 : NOW.j] + ' ' + quantieme(NOW.min < 6 * 60 ? jourPlus(-1).jour : NOW.jour) + ' ' + MOIS[NOW.min < 6 * 60 ? jourPlus(-1).mois : NOW.mois];
    if (!HOR) { g = 'Ce soir au bar'; s = 'Il est ' + hh(NOW.min) + '. Ici s’afficheront vos horaires, et si le bar est ouvert à cette minute.'; allume = true; }
    else if (etat.ouvert) { mot = 'ouvert'; allume = true; g = 'Jusqu’à ' + hh(etat.finAbs); s = 'Il est ' + hh(NOW.min) + '. Encore ' + duree(etat.reste) + ' de nuit devant vous.'; }
    else if (etat.plusTard) { mot = 'ouvert'; g = 'Dès ' + hh(etat.plusTard[0]); s = 'Il est ' + hh(NOW.min) + '. Encore ' + duree(etat.dans) + ' avant que la lumière ne s’allume.'; }
    else if (etat.prochain != null) { mot = 'fermé'; g = etat.jours === 1 ? 'Relâche, à demain' : 'Relâche ce soir'; s = 'On rouvre ' + quand(etat.jours, etat.prochain) + ' à ' + hh(etat.debut) + '.'; }
    neon.textContent = mot;
    neon.parentNode.classList.toggle('allume', allume);
    $('.cs-phrase').innerHTML = mots(g);
    $('.cs-sous').innerHTML = nb(s);
    $('.cs-bande').innerHTML = bande(r, { reperes: true, ici: true, vide: HOR ? '' : 'Ici, vos horaires', aiguille: aiguille });
    var sj = NOW.min < 6 * 60 ? (NOW.j + 6) % 7 : NOW.j, soir = SOI ? SOI[sj] : '';
    $('.cs-soiree').innerHTML = HOR && !HOR[sj].length ? 'Relâche' : soir ? e(soir) : '<span class="vide">Ici, la soirée du ' + e(JOURS[sj]) + '</span>';
    var hm = happyMaintenant();
    $('.cs-happy').innerHTML = !HAP ? '<span class="vide">Ici, votre happy hour</span>' : !hm ? 'Pas ce soir' :
      hm.encours ? nb(plageTxt(hm.p)) + ' <em>en cours, encore ' + nb(duree(hm.reste)) + '</em>' : nb(plageTxt(hm.p)) + (hm.fini ? ' <em>terminée</em>' : '');
  })();

  /* ---------------- le verre de votre humeur ---------------- */
  var huV = $('.hu-verre'), huR = $('.hu-recette'), huB = $('.hu-baisse'), huCourant = '';
  function remplirHumeur(h) {
    var r = REC[h];
    huV.innerHTML = verreSvg(r);
    var nomH = HUMEURS.filter(function (x) { return x[0] === h; })[0][1];
    huR.innerHTML = '<p class="cap vu">Exemple de recette, humeur ' + e(nomH.toLowerCase()) + '</p><h3 class="titre vu">' + mots(r.nom) + '</h3><p class="hu-note">' + nb(r.note) + '</p>' +
      '<ul class="hu-ingr">' + r.c.slice().reverse().map(function (x) { return '<li><i style="background:' + x[2] + '"></i><span>' + e(x[0]) + '</span><b>' + nb(String(x[1]).replace('.', ',') + ' cl') + '</b></li>'; }).join('') + '</ul>' +
      '<p class="hu-geste">' + nb(r.geste) + '</p><p class="hu-garni"><span class="cap vu">Pour finir</span> ' + nb(r.garni) + '</p>';
    $$('.hu-ph').forEach(function (f) { f.classList.toggle('on', f.getAttribute('data-h') === h); });
    var sc = $('.hu-scene'); sc.classList.remove('verse'); void sc.offsetWidth; sc.classList.add('verse');
  }
  function choisirHumeur(h, b) {
    if (h === huCourant) return;
    huCourant = h;
    $$('.hu-bt').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    if (CALME) { remplirHumeur(h); return; }
    huB.classList.add('on');
    setTimeout(function () { remplirHumeur(h); huB.classList.remove('on'); }, 380);
  }
  $$('.hu-bt').forEach(function (b) { b.addEventListener('click', function () { choisirHumeur(b.getAttribute('data-h'), b); }); });
  huCourant = 'doux'; remplirHumeur('doux');

  /* ---------------- réserver : le carton noir et or ---------------- */
  var UNITES = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  var DIZ = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
  function enLettres(n) {
    if (n <= 16) return UNITES[n];
    if (n < 20) return 'dix-' + UNITES[n - 10].replace('une', 'un');
    if (n >= 100) return n === 100 ? 'cent' : 'cent ' + enLettres(n - 100);
    var d = Math.floor(n / 10), u = n % 10;
    if (d === 7 || d === 9) { var base = d === 7 ? 'soixante' : 'quatre-vingt'; var r = n - (d === 7 ? 60 : 80); return base + (r === 11 && d === 7 ? ' et onze' : '-' + enLettres(r).replace(/^une$/, 'un')); }
    if (d === 8) return u ? 'quatre-vingt-' + enLettres(u).replace(/^une$/, 'un') : 'quatre-vingts';
    return DIZ[d] + (u === 1 ? ' et une' : u ? '-' + UNITES[u] : '');
  }
  var R = { mode: 'table', jour: null, heure: '', n: 4, occ: 'Juste un verre', prenom: '', mot: '' };
  var jEl = $('#rz-jours'), hEl = $('#rz-heures');
  var prochains = [];
  (function () {
    prochains.push({ x: jourPlus(0), t: 'Ce soir' });
    prochains.push({ x: jourPlus(1), t: 'Demain' });
    for (var n = 2; n < 14 && prochains.length < 6; n++) {
      var x = jourPlus(n);
      if (HOR && !HOR[x.j].length) continue;
      prochains.push({ x: x, t: maj(JOURS[x.j]) + ' ' + quantieme(x.jour) });
    }
  })();
  jEl.innerHTML = prochains.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-pressed="false">' + e(p.t) + '</button>'; }).join('');
  var dateIn = $('#rz-date');
  dateIn.min = iso(jourPlus(0));
  function heuresPour(x) {
    var base = [18, 19, 20, 21, 22].map(function (h) { return h * 60; });
    if (HOR && HOR[x.j].length) {
      var r = HOR[x.j], l = [];
      r.forEach(function (p) { for (var m = Math.ceil(p[0] / 60) * 60; m <= Math.min(p[1] - 60, 23 * 60); m += 60) l.push(m); });
      l = l.filter(function (m) { return m >= 11 * 60; });
      if (l.length > 6) l = l.slice(-6);
      if (l.length) base = l;
    }
    return base;
  }
  function presse(conteneur, bouton) { $$('button', conteneur).forEach(function (b) { var on = b === bouton; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function choisirJour(x, bouton) {
    R.jour = x;
    presse(jEl, bouton);
    var hs = heuresPour(x), ferme = HOR && !HOR[x.j].length;
    hEl.innerHTML = hs.map(function (m) { return '<button type="button" data-v="' + hh(m) + '" aria-pressed="false">' + nb(hh(m)) + '</button>'; }).join('') + (ferme ? '<span class="rz-ferme">D’habitude fermé ce soir-là : la demande part quand même.</span>' : '');
    if (hs.map(hh).indexOf(R.heure) < 0) R.heure = '';
    $$('button', hEl).forEach(function (b) {
      if (b.getAttribute('data-v') === R.heure) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
      b.addEventListener('click', function () { R.heure = b.getAttribute('data-v'); presse(hEl, b); carton(); });
    });
    carton();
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
    if (m === 'table' && R.n > 14) R.n = 6;
    nombre();
  }
  $$('.rz-mode button').forEach(function (b) { b.addEventListener('click', function () { modeResa(b.getAttribute('data-mode')); }); });
  $$('#rz-occ button').forEach(function (b) { b.addEventListener('click', function () { R.occ = b.getAttribute('data-v'); presse($('#rz-occ'), b); carton(); }); });
  var nEl = $('#rz-n');
  function nombre() {
    nEl.value = R.n; nEl.textContent = R.n;
    nEl.classList.remove('roule'); void nEl.offsetWidth; nEl.classList.add('roule');
    $('.rz-mot-n').textContent = enLettres(R.n) + (R.n > 1 ? ' personnes' : ' personne');
    $('#rz-astuce').textContent = R.mode === 'table' && R.n >= 15 ? 'À partir de quinze, pensez à privatiser le bar.' : R.n >= 40 ? 'Pour un grand groupe, on vous rappelle pour en parler.' : '';
    carton();
  }
  $('#rz-plus').addEventListener('click', function () { if (R.n < 150) { R.n += R.n >= 20 ? 5 : 1; nombre(); } });
  $('#rz-moins').addEventListener('click', function () { if (R.n > 1) { R.n -= R.n > 20 ? 5 : 1; nombre(); } });
  $('#rz-prenom').addEventListener('input', function () { R.prenom = this.value.trim(); carton(); });
  $('#rz-mot').addEventListener('input', function () { R.mot = this.value.trim(); carton(); });
  function jourTxt(x) { return JOURS[x.j] + ' ' + quantieme(x.jour) + ' ' + MOIS[x.mois]; }
  function message() {
    var occ = R.occ && R.occ !== 'Juste un verre' ? ' (' + R.occ.replace(/^(Un|Une) /, '').toLowerCase() + ')' : '';
    var quandT = R.jour ? 'le ' + jourTxt(R.jour) + (R.heure ? ' vers ' + R.heure : '') : (R.heure ? 'vers ' + R.heure : 'bientôt');
    var m = R.mode === 'privat'
      ? 'Bonsoir, je voudrais privatiser le bar ' + quandT + ' pour environ ' + R.n + ' personnes' + occ + '. Pouvez-vous me dire si c’est possible ?'
      : 'Bonsoir, je voudrais réserver une table pour ' + R.n + (R.n > 1 ? ' personnes ' : ' personne ') + quandT + occ + '.';
    if (R.mot) m += ' ' + R.mot.charAt(0).toUpperCase() + R.mot.slice(1) + (/[.!?]$/.test(R.mot) ? '' : '.');
    m += R.prenom ? ' Merci, ' + R.prenom + '.' : ' Merci !';
    return m.replace(/ ([!?;:])/g, ' $1');
  }
  function carton() {
    var dj = R.jour ? Math.round((R.jour.date - NOW.date) / 864e5) : null;
    var titre = (R.mode === 'privat' ? 'Le bar pour ' : 'Une table pour ') + enLettres(R.n) + (R.mode === 'privat' ? ' invités' : '') +
      (R.jour ? ', ' + (dj === 0 ? 'ce soir' : dj === 1 ? 'demain soir' : jourTxt(R.jour)) : '') + (R.heure ? ', vers ' + R.heure : '') + '.';
    var ct = $('#ct-titre');
    ct.innerHTML = nb(titre);
    ct.classList.remove('ecrit'); void ct.offsetWidth; ct.classList.add('ecrit');
    var m = message();
    $('#ct-msg').textContent = m;
    var b = '';
    if (MOBILE) b += '<a class="bt bt-or" href="sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(m) + '">Envoyer par SMS</a>';
    if (TEL) b += '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler, ' + nb(TEL) + '</a>';
    if (F.mail) b += '<a class="bt" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent((R.mode === 'privat' ? 'Privatisation' : 'Réservation') + ', ' + NOM) + '&body=' + encodeURIComponent(m) + '">Par mail</a>';
    if (!b) b = '<p class="vide">Ici, votre numéro : la demande partira par SMS ou par appel.</p>';
    $('#ct-actions').innerHTML = b;
  }
  choisirJour(prochains[0].x, $('button', jEl));
  nombre();

  /* ---------------- l'ouverture : dans le noir, le nom du bar s'allume comme un néon qui grésille, lettre par lettre (c'est
     le chargement) ; puis l'enseigne glisse à sa place dans l'accueil, la lumière s'ouvre autour d'elle et le néon se pose
     en lettres claires : c'est le titre de l'accueil ---------------- */
  /* p (0 à 1) : le chargement, qui attend vraiment les polices et la photo d'accueil (0,9 s au moins, 2,5 s au plus) ;
     q (0 à 1) : la transition vers l'accueil. ?gel=0.4 fige une image (1.5 : la transition à moitié), pour les captures. */
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(Q), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
    Promise.all(o.attendre.map(function (x) { return Promise.resolve(x).catch(function () {}); })).then(function () { pret = true; });
    setTimeout(function () { pret = true; }, 2050);
    if (gel) { var g = Math.min(2, +gel[1]); requestAnimationFrame(function () { o.rendu(Math.min(g, 1), Math.max(0, g - 1)); }); return; }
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

  var heroO = H.classList.contains('chargement') ? $('.page.active .heros') : null, hnO = heroO && $('.h-nom', heroO);
  if (hnO) {
    if (lenis) lenis.stop();
    var noirO = D.createElement('div'), lueurO = D.createElement('div'), nomO = hnO.cloneNode(true);
    noirO.className = 'ouv-noir'; lueurO.className = 'ouv-lueur'; nomO.className = 'titre h-nom ouv-nom';
    [noirO, lueurO, nomO].forEach(function (x) { x.setAttribute('aria-hidden', 'true'); D.body.appendChild(x); });
    var cs = getComputedStyle(hnO); nomO.style.textAlign = cs.textAlign;
    var letsO = $$('.l', nomO), vraies = $$('.l', hnO), autresO = $$('.kicker, .h-accroche, .h-actions', heroO), hautO = $$('.apercu, .tete');
    hnO.style.opacity = 0;
    ouvrir({
      duree: 1050, tr: 1000,
      attendre: [D.fonts ? D.fonts.ready : 0].concat($$('img', heroO).map(function (i) { return i.decode ? i.decode() : 0; })),
      rendu: function (p, q) {
        var r = hnO.getBoundingClientRect(), W = innerWidth, Hh = innerHeight;
        nomO.style.width = r.width + 'px'; nomO.style.left = r.left + 'px'; nomO.style.top = r.top + 'px';
        /* le néon, au centre de l'écran, puis à sa place */
        var s0 = Math.min(W < 700 ? 1.5 : 1.1, W * .86 / r.width), m = doux(seg(q, 0, .72));
        var dx = (W / 2 - (r.left + r.width / 2)) * (1 - m), dy = (Hh / 2 - (r.top + r.height / 2)) * (1 - m), s = s0 + (1 - s0) * m;
        nomO.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
        /* les lettres s'allument une à une en grésillant */
        var N = letsO.length, allumees = 0;
        letsO.forEach(function (l, k) {
          var t = .04 + .78 * k / Math.max(1, N - 1), on = p >= t && (p > t + .09 || Math.sin((p - t) * 210 + k * 7) > -.2);
          l.classList.toggle('on', on); if (on) allumees++;
        });
        lueurO.style.opacity = (.25 + .75 * allumees / Math.max(1, N)) * (p > 0 ? 1 : 0) * (1 - seg(q, .3, .9));
        lueurO.style.transform = 'translate3d(' + ((r.left + r.width / 2 - W / 2) * m).toFixed(1) + 'px,' + ((r.top + r.height / 2 - Hh / 2) * m).toFixed(1) + 'px,0)';
        /* la lumière s'ouvre autour de l'enseigne */
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, Hh - cy)) * 1.35 + 0.22 * Math.max(W, Hh);
        noirO.style.setProperty('--cx', cx.toFixed(0) + 'px'); noirO.style.setProperty('--cy', cy.toFixed(0) + 'px');
        noirO.style.setProperty('--r', (R * sortie(seg(q, .18, 1))).toFixed(0) + 'px');
        /* le néon se pose en lettres claires */
        var c = seg(q, .55, .92);
        nomO.style.opacity = 1 - c; hnO.style.opacity = c;
        if (c > 0) vraies.forEach(function (l) { l.style.transition = 'none'; l.style.opacity = 1; l.style.transform = 'none'; });
        autresO.forEach(function (x, i) { var b = sortie(seg(q, .5 + i * .08, .92 + i * .03)); x.style.opacity = b; x.style.transform = 'translateY(' + ((1 - b) * 18).toFixed(1) + 'px)'; });
        hautO.forEach(function (x) { x.style.opacity = sortie(seg(q, .6, 1)); });
      },
      fin: function () {
        [noirO, lueurO, nomO].forEach(function (x) { x.remove(); });
        hnO.classList.add('allume');
        [hnO].concat(vraies, autresO, hautO).forEach(function (x) { x.style.opacity = ''; x.style.transform = ''; x.style.transition = ''; });
        H.classList.remove('chargement');
        if (lenis) { lenis.start(); lenis.resize(); }
      }
    });
  } else H.classList.remove('chargement');})();
