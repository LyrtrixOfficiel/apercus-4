/* Bars indépendants, DA « Le comptoir » (bars--comptoir, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le bar le soir, en vraies photos. À l'ouverture, la salle est dans le noir, les lampes du comptoir s'allument une à une
   (le chargement), puis la lumière descend sur l'accueil et le nom s'allume comme une enseigne ; entre deux pages, un verre glisse le long du comptoir ; le programme de la semaine est à la craie.
   Deux moments à toucher : « Ce soir au bar » (calculé selon le jour et l'heure de Paris) et la réservation d'une table
   ou d'une privatisation (des verres s'alignent sur le comptoir ; la demande part par SMS ou par appel, depuis le
   téléphone du visiteur). Script classique, sans module : la page s'ouvre aussi depuis le disque. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var PH = F.ph || {};
  var PRO = F.photos || [];
  var SEMENCE = F.h || 7;

  /* ---------------- petits outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nb(s) { return e(s).replace(/(\d) (h|€|personnes|min)/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  /* un titre découpé en mots insécables : jamais « Ede / n » */
  function mots(s) { return String(s).split(' ').map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' '); }
  function lettres(s) {
    var k = 0;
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
  function fond(k) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k + '.webp'; }
  /* les photos du bar passent avant les photos d'illustration, dans les emplacements neutres */
  if (!PH.lieu) PH.lieu = PH.terrasse || PH.salle;
  var ORDRE_PRO = ['heros', 'esprit-1', 'soir-1', 'lieu', 'venir', 'esprit-2', 'soir-2', 'soir-3', 'heros2', 'soir-4', 'soir-5', 'cta'];
  /* les emplacements larges (accueil plein cadre, salle, venir) prennent d'abord les photos en largeur, l'arche de la vitrine une photo en hauteur */
  var LARGES = { heros: F.disposition !== 'b', lieu: true, venir: true, cta: true };
  var reste = PRO.slice();
  function prendre(large) {
    for (var i = 0; i < reste.length; i++) if ((reste[i].l >= reste[i].h * 1.1) === large) return reste.splice(i, 1)[0];
    return reste.shift();
  }
  ORDRE_PRO.forEach(function (k) { if (reste.length) PH[k] = prendre(!!LARGES[k]); });
  var GALERIE = reste;
  function ph(k) { return PH[k]; }
  function estPro(k) { return typeof PH[k] === 'object'; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- le type de bar ---------------- */
  var TYPE = F.type || 'quartier';
  var TYPES = {
    quartier: {
      verre: 'pinte', ligne: 'Bar de quartier',
      accroche: 'Le café du matin, l’apéro du soir, et toujours une tête connue au comptoir.',
      esprit: ['Un bar de quartier, c’est un comptoir où l’on passe en coup de vent et où l’on reste deux heures.',
        'On connaît votre commande, la terrasse se remplit au premier rayon de soleil, et le soir on refait le monde autour d’une pression.'],
      carte: ['pression', 'vins', 'cocktails', 'sansalcool', 'grignoter'],
      semaine: { mardi: 'Quiz entre amis', jeudi: 'Afterwork', vendredi: 'Apéro en musique', samedi: 'Soirée match', dimanche: 'L’apéro du dimanche' },
      soirs: ['On pousse la porte', 'La première pression', 'On trinque', 'Le soleil descend', 'Encore une ?'],
      pages: ['Les matchs à l’écran', 'Le quiz du mardi', 'Privatiser le bar', 'La terrasse', 'Bons cadeaux']
    },
    cocktails: {
      verre: 'coupe', ligne: 'Bar à cocktails',
      accroche: 'Des classiques bien faits, des créations de saison, préparés sous vos yeux.',
      esprit: ['Ici, chaque verre se prépare devant vous : la glace, le shaker, le zeste qu’on presse au-dessus du verre.',
        'On vient pour un classique, on repart avec une création, et les cocktails sans alcool sont aussi soignés que les autres.'],
      carte: ['cocktails', 'sansalcool', 'vins', 'pression', 'grignoter'],
      semaine: { mercredi: 'Les classiques revisités', jeudi: 'Afterwork cocktails', vendredi: 'Platines au comptoir', samedi: 'La création de la semaine' },
      soirs: ['Le shaker s’agite', 'Un zeste d’orange', 'On trinque', 'L’heure dorée', 'Le dernier verre'],
      pages: ['La carte des cocktails', 'Les ateliers cocktails', 'Privatiser le bar', 'Événements d’entreprise', 'Bons cadeaux']
    },
    bieres: {
      verre: 'pinte', ligne: 'Bar à bières',
      accroche: 'Des pressions qui tournent, des bières de brasseurs et une mousse toujours bien tirée.',
      esprit: ['Les fûts changent au fil des semaines : blondes, blanches, IPA, stouts, et une bière du coin qu’on aime faire découvrir.',
        'On goûte avant de choisir, on compare en palette, et l’on repart avec le nom d’un brasseur en tête.'],
      carte: ['pression', 'bouteilles', 'sansalcool', 'grignoter', 'vins'],
      semaine: { mardi: 'Le quiz de la mousse', jeudi: 'Un nouveau fût à la pression', vendredi: 'Un brasseur au comptoir', samedi: 'Soirée match' },
      soirs: ['La pression coule', 'Une mousse qui déborde', 'On trinque', 'La terrasse au soleil', 'La dernière tournée'],
      pages: ['Les pressions du moment', 'La cave à bières', 'Les brasseurs invités', 'Le quiz', 'Privatiser le bar']
    },
    vins: {
      verre: 'vin', ligne: 'Bar à vins',
      accroche: 'Des vins de vignerons, au verre ou à la bouteille, et de quoi grignoter autour.',
      esprit: ['Des bouteilles choisies chez des vignerons, ouvertes au verre pour goûter sans se ruiner.',
        'Une planche au milieu de la table, un conseil quand on hésite, et des découvertes qu’on n’aurait pas osé commander seul.'],
      carte: ['vins', 'bulles', 'grignoter', 'sansalcool', 'pression'],
      semaine: { mercredi: 'Le vin du vigneron invité', jeudi: 'Dégustation à l’aveugle', vendredi: 'Apéro planches', samedi: 'Les bulles du samedi' },
      soirs: ['On débouche', 'Le premier verre', 'On trinque', 'La planche arrive', 'Encore un verre ?'],
      pages: ['La carte des vins', 'Les dégustations', 'Les vignerons', 'La cave à emporter', 'Privatiser le bar']
    },
    concerts: {
      verre: 'pinte', ligne: 'Bar musical',
      accroche: 'Un comptoir, une petite scène, et des soirées où la musique se joue en vrai.',
      esprit: ['Le soir, la salle se tourne vers la scène : un duo acoustique, un groupe du coin, une session où chacun peut monter.',
        'Entre deux morceaux on retourne au comptoir, et l’on découvre souvent son prochain groupe préféré à trois mètres de soi.'],
      carte: ['pression', 'cocktails', 'vins', 'sansalcool', 'grignoter'],
      semaine: { mercredi: 'Scène ouverte', jeudi: 'Concert acoustique', vendredi: 'Concert', samedi: 'Soirée platines', dimanche: 'Jam session' },
      soirs: ['Les balances', 'Une pression en attendant', 'Le premier morceau', 'On trinque', 'Le rappel'],
      pages: ['L’agenda des concerts', 'Jouer chez nous', 'La scène ouverte', 'Privatiser le bar', 'Les photos des soirées']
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
  var CONCERTS = TYPE === 'concerts' || a('concerts');

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var JOURS_C = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function maintenant() {
    var m = Q.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/);
    var an, mo, jo, hh, mi;
    if (m) { an = +m[1]; mo = +m[2]; jo = +m[3]; hh = +(m[4] || 19); mi = +(m[5] || 0); }
    else {
      try {
        var p = {}; new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        an = +p.year; mo = +p.month; jo = +p.day; hh = +p.hour; mi = +p.minute;
      } catch (x) { var d0 = new Date(); an = d0.getFullYear(); mo = d0.getMonth() + 1; jo = d0.getDate(); hh = d0.getHours(); mi = d0.getMinutes(); }
    }
    var d = new Date(Date.UTC(an, mo - 1, jo));
    return { date: d, j: (d.getUTCDay() + 6) % 7, min: hh * 60 + mi };
  }
  var NOW = maintenant();
  function jourPlus(n) { var d = new Date(NOW.date.getTime() + n * 864e5); return { date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth(), an: d.getUTCFullYear() }; }
  function iso(x) { return x.an + '-' + ('0' + (x.mois + 1)).slice(-2) + '-' + ('0' + x.jour).slice(-2); }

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
  var HAP = null;
  if (F.happyhour) {
    HAP = typeof F.happyhour === 'object' ? JOURS.map(function (j) { return plages(F.happyhour[j]); })
      : JOURS.map(function (j, i) { return (!HOR || HOR[i].length) ? plages(F.happyhour) : []; });
  }
  var SOI = F.soirees ? JOURS.map(function (j) { return F.soirees[j] || ''; }) : null;
  function hh(m) { m = m % 1440; if (m === 0) return 'minuit'; var h = Math.floor(m / 60), mi = m % 60; return h + ' h' + (mi ? ' ' + ('0' + mi).slice(-2) : ''); }
  function plageTxt(p) { return hh(p[0]) + ' à ' + hh(p[1]); }
  function joursTxt(r) { return r.map(plageTxt).join(', '); }
  /* ouvert maintenant ? on regarde aujourd'hui et la nuit d'hier qui déborde après minuit */
  function etatMaintenant() {
    if (!HOR) return null;
    var j = NOW.j, m = NOW.min, k;
    var hier = HOR[(j + 6) % 7];
    for (k = 0; k < hier.length; k++) if (hier[k][1] > 1440 && m + 1440 < hier[k][1]) return { ouvert: true, fin: hier[k][1] - 1440 };
    for (k = 0; k < HOR[j].length; k++) if (m >= HOR[j][k][0] && m < HOR[j][k][1]) return { ouvert: true, fin: HOR[j][k][1] };
    for (k = 0; k < HOR[j].length; k++) if (m < HOR[j][k][0]) return { ouvert: false, plusTard: HOR[j][k] };
    for (var n = 1; n <= 7; n++) { var jj = (j + n) % 7; if (HOR[jj].length) return { ouvert: false, prochain: jj, dans: n, debut: HOR[jj][0][0] }; }
    return { ouvert: false };
  }
  function happyMaintenant() {
    if (!HAP) return null;
    var r = HAP[NOW.j], m = NOW.min;
    for (var k = 0; k < r.length; k++) {
      if (m >= r[k][0] && m < r[k][1]) return { encours: true, fin: r[k][1], reste: r[k][1] - m };
      if (m < r[k][0]) return { avenir: true, p: r[k] };
    }
    return r.length ? { fini: true, p: r[0] } : null;
  }
  function quand(n, jj) { return n === 1 ? 'demain' : JOURS[jj]; }

  /* ---------------- la carte ---------------- */
  var CARTE = {
    pression: { titre: 'À la pression', court: 'Pression', texte: 'Blonde, blanche, ambrée, IPA : les fûts tournent avec les saisons et les brasseurs. Demi, pinte ou palette pour goûter.', ex: ['La blonde de la maison', 'La blanche', 'L’ambrée', 'L’IPA du moment', 'La bière du coin'] },
    bouteilles: { titre: 'En bouteille', court: 'Bouteilles', texte: 'Une cave de bières de brasseurs, des plus légères aux plus noires, à boire ici ou à emporter.', ex: ['Les blondes et les blanches', 'Les IPA et les houblonnées', 'Les ambrées et les brunes', 'Les stouts', 'Les sans gluten'] },
    cocktails: { titre: 'Les cocktails', court: 'Cocktails', texte: 'Les grands classiques bien dosés, et des créations qui changent avec la saison et les fruits du moment.', ex: ['Spritz', 'Mojito', 'Negroni', 'Old fashioned', 'La création du moment'] },
    vins: { titre: 'Les vins', court: 'Vins', texte: 'Au verre ou à la bouteille : des rouges, des blancs, des rosés, souvent chez de petits vignerons, et un conseil quand on hésite.', ex: ['Le rouge du moment', 'Le blanc sec', 'Le rosé bien frais', 'Le vin du vigneron invité', 'La bouteille à partager'] },
    bulles: { titre: 'Les bulles', court: 'Bulles', texte: 'Crémants, champagnes de vignerons et pétillants naturels : pour fêter quelque chose, ou rien du tout.', ex: ['Le crémant', 'Le champagne de vigneron', 'Le pétillant naturel', 'La coupe de l’apéro'] },
    sansalcool: { titre: 'Sans alcool', court: 'Sans alcool', texte: 'Pour ceux qui conduisent, ceux qui récupèrent, ceux qui n’ont pas envie : de vraies boissons, pas des sirops oubliés.', ex: ['Le cocktail sans alcool', 'La limonade artisanale', 'La bière sans alcool', 'Les jus de fruits', 'Café, thé, chocolat'] },
    grignoter: { titre: 'À grignoter', court: 'À grignoter', texte: 'Une planche à partager, quelques petites assiettes, de quoi faire durer l’apéro sans passer à table.', ex: ['La planche de charcuterie', 'La planche de fromages', 'La planche mixte', 'Les petites assiettes', 'Les olives et les chips'] }
  };
  var CATS = T.carte.slice();
  if (F.carte) Object.keys(F.carte).forEach(function (k) { if (CARTE[k] && CATS.indexOf(k) < 0) CATS.push(k); });

  /* ---------------- les verres dessinés ---------------- */
  function verre(sorte, cls) {
    var c = cls ? ' class="' + cls + '"' : '';
    if (sorte === 'coupe') return '<svg' + c + ' viewBox="0 0 60 100" aria-hidden="true"><path d="M6 18h48c0 15-10 26-24 26S6 33 6 18z" fill="var(--liq-c)"/><path d="M6 18h48c0 15-10 26-24 26S6 33 6 18z" fill="rgba(255,255,255,.16)"/><path d="M9 21h42" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/><rect x="27.5" y="43" width="5" height="40" rx="2" fill="rgba(255,255,255,.55)"/><ellipse cx="30" cy="88" rx="17" ry="5" fill="rgba(255,255,255,.6)"/><circle cx="46" cy="16" r="6" fill="var(--zeste)"/></svg>';
    if (sorte === 'vin') return '<svg' + c + ' viewBox="0 0 60 100" aria-hidden="true"><path d="M10 6h40c4 22 0 46-20 46S6 28 10 6z" fill="rgba(255,255,255,.18)"/><path d="M8.6 26h42.8c-1.6 15-8 26-21.4 26S10 41 8.6 26z" fill="var(--liq-v)"/><rect x="27.5" y="50" width="5" height="34" rx="2" fill="rgba(255,255,255,.55)"/><ellipse cx="30" cy="89" rx="17" ry="5" fill="rgba(255,255,255,.6)"/><path d="M14 10c-1 10 0 18 3 24" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<svg' + c + ' viewBox="0 0 60 100" aria-hidden="true"><path d="M8 14h44l-5 80H13z" fill="rgba(255,255,255,.2)"/><path d="M9.6 30h40.8l-4 64H13.6z" fill="var(--liq-b)"/><path d="M7 16c0-8 7-11 12-9 3-5 13-5 16 0 5-3 13 0 13 7 4 1 5 6 4 10-1 5-8 6-11 4-3 3-9 3-12 0-3 3-9 3-11 0-6 2-12-2-11-12z" fill="var(--mousse)"/><path d="M15 36l3 50" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  var VERRE = T.verre;

  /* ---------------- les lampes du comptoir ---------------- */
  function lampes(n, cls) {
    var h = '';
    for (var i = 0; i < n; i++) {
      var fil = [64, 92, 76, 100, 70, 88, 80, 96, 72][i % 9];
      h += '<span class="lampe" style="--i:' + i + ';--x:' + ((i + 0.5) * 100 / n).toFixed(2) + '%;--fil:' + fil + 'px"><span class="fil"></span><span class="abat"></span><span class="ampoule"></span><span class="cone"></span></span>';
    }
    return '<div class="lampes ' + (cls || '') + '" style="--nl:' + n + '" aria-hidden="true">' + h + '</div>';
  }

  /* ================= les pages ================= */
  var etat = etatMaintenant();
  function etatCourt() {
    if (!etat) return 'Ce soir au comptoir';
    if (etat.ouvert) return 'Ouvert, jusqu’à ' + hh(etat.fin);
    if (etat.plusTard) return 'Ouvre à ' + hh(etat.plusTard[0]) + ' aujourd’hui';
    if (etat.prochain != null) return 'Fermé, réouverture ' + quand(etat.dans, etat.prochain) + ' à ' + hh(etat.debut);
    return 'Fermé';
  }
  var resaLien = '<a class="bt plein" href="#reserver">Réserver une table</a>';
  var appel = TEL ? '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler, ' + nb(TEL) + '</a>' : '';
  var kicker = '<p class="kicker"><span class="mot">' + e(METIER) + '</span> <span class="sep">à</span> <span class="mot">' + e(VILLE) + '</span></p>';
  var accroche = F.description || T.accroche;

  /* ---- 1. le bar (accueil) ---- */
  var disp = F.disposition || 'a';
  var heros;
  var titreNom = '<h1 class="enseigne" data-allume>' + lettres(NOM) + '</h1>';
  var pastille = '<a class="pastille" href="#cesoir"><span class="voyant' + (etat && etat.ouvert ? ' allume' : '') + '"></span><span>' + nb(etatCourt()) + '</span></a>';
  if (disp === 'b') {
    heros = '<section class="heros heros-b">' + lampes(5, 'l-heros') +
      '<div class="hb-texte">' + kicker + titreNom + '<p class="accroche">' + e(accroche) + '</p><div class="actions">' + resaLien + pastille + '</div></div>' +
      '<div class="hb-vitrine"><div class="arche">' + img(ph('heros'), 'Le comptoir le soir', '50vw') + '</div>' +
      (ph('heros2') ? '<div class="medaillon">' + img(ph('heros2'), '', '25vw') + '</div>' : '') + '</div>' +
      '<div class="comptoir-bord" aria-hidden="true"></div></section>';
  } else if (disp === 'c') {
    heros = '<section class="heros heros-c">' + lampes(9, 'l-heros') +
      '<div class="hc-texte">' + kicker + titreNom + '<div class="actions">' + resaLien + pastille + '</div></div>' +
      '<div class="hc-bande"><div class="hc-p p1">' + img(ph('heros2') || ph('esprit-2'), '', '30vw') + '</div><div class="hc-p p2">' + img(ph('heros'), 'Le bar le soir', '60vw') + '</div><div class="hc-p p3">' + img(ph('soir-2'), '', '30vw') + '</div></div>' +
      '<div class="comptoir-bord" aria-hidden="true"></div></section>';
  } else {
    heros = '<section class="heros heros-a"><div class="ha-photo">' + img(ph('heros'), 'Le comptoir le soir', '100vw') + '</div><div class="ha-voile" aria-hidden="true"></div>' + lampes(7, 'l-heros') +
      '<div class="ha-texte">' + kicker + titreNom + '<p class="accroche">' + e(accroche) + '</p><div class="actions">' + resaLien + pastille + '</div></div>' +
      '<div class="comptoir-bord" aria-hidden="true"></div></section>';
  }

  /* Ce soir au bar */
  var jourBts = JOURS_C.map(function (c, i) {
    var dj = (i - NOW.j + 7) % 7;
    return '<button type="button" class="cs-j' + (dj === 0 ? ' on' : '') + '" data-j="' + i + '" aria-pressed="' + (dj === 0) + '">' + (dj === 0 ? 'Ce soir' : c + '.') + '</button>';
  }).join('');
  var cesoir = '<section class="cesoir" id="cesoir"><div class="cs-int">' +
    '<div class="cs-tete"><p class="surtitre">Ce soir au bar</p><h2 class="titre-s">Qu’est-ce qui se passe <em>ce soir</em>&nbsp;?</h2><div class="cs-jours" aria-label="Choisir un jour">' + jourBts + '</div></div>' +
    '<div class="cs-plaque" aria-live="polite"><span class="cs-voyant" aria-hidden="true"></span><p class="cs-grand"></p><p class="cs-detail"></p></div>' +
    '<div class="cs-happy"><p class="cs-label">Happy hour</p><p class="cs-val"></p><p class="cs-sous"></p></div>' +
    '<div class="cs-ardoise"><p class="cs-label craie-l">La soirée</p><p class="cs-craie"></p></div>' +
    '</div></section>';

  var esprit = '<section class="esprit"><div class="es-texte"><p class="surtitre">L’esprit du lieu</p>' +
    '<p class="es-grand">' + nb(F.description ? F.description : T.esprit[0]) + '</p><p class="es-suite">' + nb(F.description ? T.esprit[0] + ' ' + T.esprit[1] : T.esprit[1]) + '</p>' +
    (F.creation ? '<p class="es-depuis">Au comptoir depuis ' + e(F.creation) + '</p>' : '') +
    (F.prenom ? '<p class="es-signe">' + e(F.prenom) + (F.sexe === 'F' ? ', la patronne' : F.sexe === 'M' ? ', le patron' : '') + '</p>' : '') + '</div>' +
    '<div class="es-photos"><figure class="es-p1 photo">' + img(ph('esprit-1'), '', '30vw') + '</figure><figure class="es-p2 photo">' + img(ph('esprit-2'), '', '25vw') + '</figure></div></section>';

  var soirs = '<section class="un-soir"><div class="us-tete"><p class="surtitre">Un soir chez ' + e(NOM) + '</p><h2 class="titre-s">La lumière baisse, <em>le comptoir s’allume</em>.</h2></div><div class="us-collage">' +
    [1, 2, 3, 4, 5].map(function (n) { return '<figure class="us-' + n + ' photo">' + img(ph('soir-' + n), '', n === 1 ? '45vw' : '25vw') + (estPro('soir-' + n) ? '' : '<figcaption>' + e(T.soirs[n - 1]) + '</figcaption>') + '</figure>'; }).join('') +
    '</div>' + (!estPro('soir-1') ? '<p class="note-ill">Photos d’illustration, à remplacer par les vôtres.</p>' : '') + '</section>';

  var galerie = GALERIE.length ? '<section class="galerie"><p class="surtitre">En images</p><div class="gal-rang">' + GALERIE.map(function (p) { return '<figure class="photo" style="--r:' + (p.l / p.h).toFixed(3) + '">' + img(p, '', '30vw') + '</figure>'; }).join('') + '</div></section>' : '';

  /* l'ardoise de la semaine */
  var EXEMPLE = !SOI;
  var SEM = SOI || JOURS.map(function (j, i) {
    var s = T.semaine[j] || '';
    if (HOR && !HOR[i].length) s = '';
    if (j === 'samedi' && a('matchs') && !s) s = 'Soirée match';
    return s;
  });
  function ardoise(complet) {
    var lignes = JOURS.map(function (j, i) {
      var dj = (i - NOW.j + 7) % 7, x = jourPlus(i - NOW.j), ferme = HOR && !HOR[i].length;
      var heures = HOR ? (ferme ? 'fermé' : joursTxt(HOR[i])) : '';
      var hap = HAP && HAP[i].length ? 'happy hour ' + joursTxt(HAP[i]) : '';
      return '<li class="ar-l' + (dj === 0 ? ' auj' : '') + (ferme ? ' ferme' : '') + '" style="--n:' + i + '"><span class="ar-j">' + maj(j) + (complet ? ' ' + (x.jour === 1 ? '1er' : x.jour) : '') +
        (dj === 0 ? '<svg class="ar-rond" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M150 8C110 0 30 2 12 20 0 34 22 54 90 56c70 2 110-10 104-30-4-14-34-20-70-20" /></svg>' : '') + '</span>' +
        '<span class="ar-s">' + (SEM[i] ? nb(SEM[i]) : (ferme ? '' : '<span class="ar-vide">' + (complet ? 'ici, votre soirée' : '') + '</span>')) + '</span>' +
        (HOR ? '<span class="ar-h">' + nb(heures) + (hap && complet ? '<small>' + nb(hap) + '</small>' : '') + '</span>' : '') +
        '</li>';
    }).join('');
    var d0 = jourPlus(-NOW.j), d6 = jourPlus(6 - NOW.j);
    return '<div class="ardoise' + (complet ? ' grande' : '') + '"><div class="ar-cadre"><div class="ar-int">' +
      '<p class="ar-titre">' + (complet ? 'Cette semaine au comptoir' : 'Cette semaine') + '</p>' +
      (complet ? '<p class="ar-dates">du ' + (d0.jour === 1 ? '1er' : d0.jour) + (d0.mois !== d6.mois ? ' ' + MOIS[d0.mois] : '') + ' au ' + d6.jour + ' ' + MOIS[d6.mois] + '</p>' : '') +
      '<ol class="ar-liste">' + lignes + '</ol>' +
      (EXEMPLE ? '<p class="ar-note">Exemple de semaine : vos vraies soirées s’écrivent ici.</p>' : '') +
      (!HOR ? '<p class="ar-note">Vos horaires s’ajoutent jour par jour.</p>' : '') +
      '</div></div></div>';
  }
  var semaine = '<section class="semaine"><div class="se-texte"><p class="surtitre">L’ardoise</p><h2 class="titre-s">Le programme, <em>à la craie</em>.</h2>' +
    '<p>' + (HAP ? 'Happy hour ' + nb(joursTxt(HAP[NOW.j].length ? HAP[NOW.j] : HAP.filter(function (r) { return r.length; })[0] || [])) + ', ' : '') + (function (t) { return HAP ? t : maj(t); })((CONCERTS ? 'des concerts, ' : '') + 'des soirées qui reviennent chaque semaine : tout est sur l’ardoise, et elle change souvent.') + '</p>' +
    '<a class="bt" href="#programme">Toute l’ardoise</a></div>' + ardoise(false) + '</section>';

  var lieu = a('terrasse')
    ? '<section class="lieu lieu-terrasse"><figure class="li-photo photo">' + img(ph('lieu'), 'La terrasse au coucher du soleil', '100vw') + '</figure><div class="li-plaque"><p class="surtitre">La terrasse</p><h2 class="titre-s">Le soleil se couche, <em>on reste dehors</em>.</h2><p>Dès les beaux jours, les tables sortent. L’apéro se prend dehors, jusqu’à ce que les lampes du comptoir prennent le relais.</p></div></section>'
    : '<section class="lieu"><figure class="li-photo photo">' + img(ph('lieu'), 'La salle et le comptoir', '100vw') + '</figure><div class="li-plaque"><p class="surtitre">La salle</p><h2 class="titre-s">Un comptoir, des tabourets, <em>de la place pour tout le monde</em>.</h2><p>Au comptoir pour bavarder avec ' + (F.sexe === 'F' ? 'la patronne' : F.sexe === 'M' ? 'le patron' : 'l’équipe') + ', en table pour les bandes d’amis : on s’installe comme on veut.</p></div></section>';

  var ctaFin = '<section class="cta-fin" style="--fond:url(\'' + fond(ph('cta')) + '\')"><div class="cf-int"><p class="surtitre">Une table pour ce soir&nbsp;?</p><p class="cf-grand">' + mots('On vous garde une place au comptoir.') + '</p><div class="actions">' + resaLien + appel + '</div></div></section>';

  var pAccueil = heros + cesoir + esprit + soirs + galerie + semaine + lieu + ctaFin;

  /* ---- 2. au comptoir (la carte) ---- */
  var carteIndex = CATS.map(function (k, i) {
    var c = CARTE[k], vraie = F.carte && F.carte[k] && F.carte[k].length;
    var items = vraie ? F.carte[k].map(function (x) { return '<li><span>' + e(x.nom) + '</span>' + (x.prix ? '<b>' + nb(x.prix) + '</b>' : '') + '</li>'; }).join('')
      : c.ex.map(function (x) { return '<li><span>' + e(x) + '</span></li>'; }).join('');
    return '<li class="ca-cat' + (i === 0 ? ' on' : '') + '" data-cat="' + k + '"><button type="button" class="ca-nom" aria-expanded="' + (i === 0) + '"><span class="ca-num">' + verre(k === 'vins' || k === 'bulles' ? 'vin' : k === 'cocktails' || k === 'sansalcool' ? 'coupe' : 'pinte', 'ca-v') + '</span>' + mots(c.titre) + '</button>' +
      '<div class="ca-detail"><p>' + nb(c.texte) + '</p><ul class="ca-items">' + items + '</ul>' + (vraie ? '' : '<p class="ca-prix">Exemple de carte : vos boissons et vos prix ici.</p>') + '</div></li>';
  }).join('');
  var carteImgs = CATS.map(function (k, i) { return '<figure class="ca-img' + (i === 0 ? ' on' : '') + '" data-cat="' + k + '">' + img(ph('carte-' + k), CARTE[k].titre, '50vw') + '</figure>'; }).join('');
  var pCarte = '<section class="tete-page tp-carte" style="--fond:url(\'' + fond(ph('carte-tete')) + '\')">' + lampes(6, 'l-page') + '<div class="tp-int"><p class="surtitre">La carte</p><h1 class="titre-p">' + mots('Ce qu’on sert') + '</h1><p class="tp-lead">' + nb(T.accroche) + '</p></div><div class="comptoir-bord" aria-hidden="true"></div></section>' +
    '<section class="carte"><ol class="ca-liste">' + carteIndex + '</ol><div class="ca-cadre">' + carteImgs + '<p class="ca-leg">Photos d’illustration</p></div></section>' +
    (HAP ? '<section class="happy"><div class="hp-int"><p class="surtitre">Happy hour</p><p class="hp-heures">' + mots(joursTxt(HAP.filter(function (r) { return r.length; })[0] || [])) + '</p><p>' + (typeof F.happyhour === 'object' ? 'Les jours et les heures sont sur l’ardoise.' : 'Chaque jour d’ouverture.') + ' Les prix doux de la happy hour s’affichent ici, et les boissons sans alcool en font partie.</p></div>' +
      '<div class="hp-jours">' + JOURS_C.map(function (c, i) { return '<span class="' + (HAP[i].length ? 'oui' : 'non') + (i === NOW.j ? ' auj' : '') + '">' + c + '</span>'; }).join('') +
      '<p class="hp-etat">' + nb((function () { var m = happyMaintenant(); return !m ? 'pas de happy hour aujourd’hui' : m.encours ? 'en ce moment, encore ' + (m.reste >= 60 ? Math.floor(m.reste / 60) + ' h ' + ('0' + m.reste % 60).slice(-2) : m.reste + ' min') : m.avenir ? 'aujourd’hui, à partir de ' + hh(m.p[0]) : 'terminée pour aujourd’hui'; })()) + '</p></div>' +
      verre(VERRE, 'hp-verre') + '</section>' : '') +
    '<section class="grignoter"><figure class="gr-photo photo">' + img(ph('grignoter'), 'Une planche à partager', '50vw') + '</figure><div class="gr-texte"><p class="surtitre">' + (a('planches') ? 'Les planches' : 'À partager') + '</p><h2 class="titre-s">Une planche au milieu, <em>et l’apéro dure</em>.</h2><p>Charcuterie, fromages, petites assiettes : de quoi grignoter sans passer à table. Votre carte à grignoter s’affiche ici, avec vos producteurs si vous le souhaitez.</p></div></section>' +
    '<section class="moderation"><p>Un verre d’eau est toujours offert au comptoir. Les boissons sans alcool sont sur la carte, toute la soirée.</p></section>';

  /* ---- 3. l'ardoise (programme) ---- */
  var blocs = '';
  if (CONCERTS) blocs += '<section class="scene"><figure class="sc-photo photo">' + img(ph('scene'), 'Un concert vu de la salle', '60vw') + '</figure><div class="sc-texte"><p class="surtitre">La scène</p><h2 class="titre-s">Des concerts <em>à trois mètres du comptoir</em>.</h2><p>Des groupes du coin, des duos acoustiques, des soirées où l’on découvre. L’agenda des prochaines dates s’affiche ici, avec les noms des artistes.</p>' +
    '<ul class="billets">' + [3, 10, 17].map(function (n) { var x = jourPlus(((4 - NOW.j + 7) % 7) + n - 3); return '<li><b>' + maj(JOURS[x.j]) + ' ' + x.jour + ' ' + MOIS[x.mois] + '</b><span>Ici, le nom du groupe</span></li>'; }).join('') + '</ul></div></section>';
  if (a('jeux') || a('matchs')) blocs += '<section class="jeux"><figure class="je-photo photo">' + img(ph('jeux'), '', '40vw') + '</figure><div class="je-texte"><p class="surtitre">' + (a('jeux') ? 'Fléchettes, baby-foot' : 'Les matchs') + '</p><h2 class="titre-s">' + (a('jeux') ? 'On joue <em>entre deux verres</em>.' : 'Les grands matchs, <em>sur grand écran</em>.') + '</h2><p>' + (a('jeux') ? 'Une partie de fléchettes, un baby-foot, les revanches qui s’enchaînent : le bar est aussi une salle de jeux.' : 'Les soirs de match, la salle vibre ensemble. Le calendrier des retransmissions s’affiche ici.') + '</p></div></section>';
  if (!blocs) blocs = '<section class="scene sans-scene"><figure class="sc-photo photo">' + img(ph('scene'), '', '60vw') + '</figure><div class="sc-texte"><p class="surtitre">Les rendez-vous</p><h2 class="titre-s">Des soirées <em>qui reviennent</em>.</h2><p>' + nb(Object.keys(T.semaine).slice(0, 3).map(function (j) { return T.semaine[j]; }).join(', ')) + ' : les rendez-vous de la semaine donnent une raison de revenir. Les vôtres s’écrivent sur l’ardoise.</p></div></section>';
  var pProgramme = '<section class="tete-ardoise">' + lampes(5, 'l-page') + '<div class="ta-texte"><p class="surtitre">Le programme</p><h1 class="titre-p">' + mots('Les soirées') + '</h1><p class="tp-lead">Ce qui se passe au bar cette semaine' + (HOR ? ', avec les horaires de chaque jour' : '') + '.</p></div>' + ardoise(true) + '</section>' + blocs +
    '<section class="cta-fin petite" style="--fond:url(\'' + fond(ph('cta')) + '\')"><div class="cf-int"><p class="cf-grand">' + mots('Une soirée vous tente ?') + '</p><div class="actions">' + resaLien + '</div></div></section>';

  /* ---- 4. réserver ---- */
  var occasions = ['Juste un verre', 'Un anniversaire', 'Un afterwork', 'Un pot de départ', 'Un enterrement de vie', CONCERTS ? 'Un concert' : 'Un match', 'Autre chose'];
  var pReserver = '<section class="resa-scene" style="--fond:url(\'' + fond(ph('resa-fond')) + '\')">' + lampes(7, 'l-page') +
    '<div class="rs-texte"><p class="surtitre">Réserver ou privatiser</p><h1 class="titre-p">' + mots('Une table ?') + '</h1></div>' +
    '<div class="rs-comptoir"><p class="rs-legende" aria-hidden="true"></p><div class="rs-verres" aria-hidden="true"></div><div class="comptoir-bord"></div></div></section>' +
    '<section class="resa"><form class="rz" id="rz" novalidate>' +
    '<div class="rz-mode" role="radiogroup" aria-label="Type de demande"><button type="button" class="on" data-mode="table" aria-pressed="true">Une table</button><button type="button" data-mode="privat" aria-pressed="false">Privatiser le bar</button></div>' +
    '<fieldset><legend>Quel jour&nbsp;?</legend><div class="puces" id="rz-jours"></div><label class="rz-autre">Une autre date <input type="date" id="rz-date"></label></fieldset>' +
    '<fieldset><legend>Vers quelle heure&nbsp;?</legend><div class="puces" id="rz-heures"></div></fieldset>' +
    '<fieldset><legend>Combien serez-vous&nbsp;?</legend><div class="rz-nb"><button type="button" id="rz-moins" aria-label="Une personne de moins">−</button><output id="rz-n">4</output><button type="button" id="rz-plus" aria-label="Une personne de plus">+</button><span class="rz-pers">personnes</span></div><p class="rz-astuce" id="rz-astuce"></p></fieldset>' +
    '<fieldset><legend>Pour quelle occasion&nbsp;?</legend><div class="puces" id="rz-occ">' + occasions.map(function (o, i) { return '<button type="button" data-v="' + e(o) + '"' + (i === 0 ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + e(o) + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="rz-ligne"><label>Votre prénom <input type="text" id="rz-prenom" autocomplete="given-name" maxlength="40"></label><label>Un mot <input type="text" id="rz-mot" maxlength="140" placeholder="une table en terrasse, un gâteau…"></label></div>' +
    '</form><aside class="ticket-zone"><div class="ticket" aria-live="polite"><p class="tk-nom">' + e(NOM) + '</p><p class="tk-sous">' + e(METIER) + ', ' + e(VILLE) + '</p><div class="tk-lignes" id="tk-lignes"></div><p class="tk-msg" id="tk-msg"></p></div>' +
    '<div class="tk-actions" id="tk-actions"></div><p class="tk-note">Le bar vous répond pour confirmer.</p></aside></section>';

  /* ---- 5. venir ---- */
  var adr = F.adresse || '';
  var carteLien = adr ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(NOM + ' ' + adr) : '';
  var plaque = HOR ? JOURS.map(function (j, i) {
    return '<li' + (i === NOW.j ? ' class="auj"' : '') + '><span>' + maj(j) + '</span><b>' + (HOR[i].length ? nb(joursTxt(HOR[i])) : 'fermé') + '</b></li>';
  }).join('') : JOURS.map(function (j) { return '<li class="vide"><span>' + maj(j) + '</span><b>ici, vos horaires</b></li>'; }).join('');
  var reseaux = [F.instagram ? '<a href="https://www.instagram.com/' + e(String(F.instagram).replace(/^@/, '')) + '" target="_blank" rel="noopener">Instagram</a>' : '', F.facebook ? '<a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '', F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : ''].join('');
  var pVenir = '<section class="venir"><div class="ve-texte">' + lampes(3, 'l-page') + '<p class="surtitre">Venir</p><h1 class="titre-p">' + mots(adr ? adr.split(',')[0] : VILLE) + '</h1>' +
    '<p class="ve-adr">' + (adr ? nb(adr.split(',').slice(1).join(',').trim() || VILLE) : '<span class="vide">Ici, votre adresse</span>, ' + e(VILLE)) + '</p>' +
    '<p class="ve-etat"><span class="voyant' + (etat && etat.ouvert ? ' allume' : '') + '"></span>' + nb(etatCourt()) + '</p>' +
    '<div class="actions">' + (carteLien ? '<a class="bt plein" href="' + carteLien + '" target="_blank" rel="noopener">L’itinéraire</a>' : '') + appel + '</div>' +
    (reseaux ? '<p class="ve-reseaux">' + reseaux + '</p>' : '') +
    ((F.communes || []).length > 1 ? '<p class="ve-communes">On vient aussi de ' + e(F.communes.filter(function (c) { return c !== VILLE; }).join(', ')) + '.</p>' : '') + '</div>' +
    '<div class="laiton"><p class="la-titre">Horaires</p><ul>' + plaque + '</ul>' + (HAP ? '<p class="la-happy">Happy hour ' + nb(joursTxt(HAP.filter(function (r) { return r.length; })[0] || [])) + '</p>' : '') + '<span class="vis v1"></span><span class="vis v2"></span><span class="vis v3"></span><span class="vis v4"></span></div></section>' +
    '<section class="ve-photo"><figure class="photo">' + img(ph('venir'), 'Le bar le soir', '100vw') + '</figure><p class="ve-bande">' + mots('À tout à l’heure au comptoir.') + '</p></section>';

  var PAGES = [['accueil', 'Le bar', pAccueil], ['carte', 'Au comptoir', pCarte], ['programme', 'L’ardoise', pProgramme], ['reserver', 'Réserver', pReserver], ['venir', 'Venir', pVenir]];

  /* ---------------- le cadre ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('');
  var credits = (F.credits || []).join(', ');
  var corps = '<div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete"><a class="marque" href="#accueil" data-page="accueil">' + e(NOM) + '</a><nav class="nav" aria-label="Pages">' + nav + '</nav><a class="bt plein bt-resa" href="#reserver">Réserver</a><button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden>' + lampes(4, 'l-menu') + '<div class="menu-liens">' + nav + '</div><div class="menu-bas">' + (TEL ? '<a class="bt plein" href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a>' : '') + '<button class="bt" id="fermer-menu" type="button">Fermer</button></div></nav>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" id="' + p[0] + '" data-page="' + p[0] + '" hidden>' + p[2] + '</div>'; }).join('') + '</main>' +
    '<div class="transit" aria-hidden="true"><div class="tr-fond" style="background-image:url(\'' + fond(ph('resa-fond')) + '\')"></div>' + lampes(5, 'l-transit allumees') + '<p class="tr-titre"></p><div class="tr-comptoir"><div class="tr-verre">' + verre(VERRE) + '</div></div></div>' +
    '<footer class="pied"><div class="pi-haut"><p class="pi-grand">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p><ul class="pi-pages">' +
    PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page="' + p[0] + '">' + e(p[1]) + '</a></li>'; }).join('') +
    T.pages.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pi-milieu"><p class="pi-nom">' + e(NOM) + '</p><p>' + e(METIER) + (adr ? ', ' + e(adr) : ', ' + e(VILLE)) + (TEL ? ', <a href="tel:' + telLien(TEL) + '">' + nb(TEL) + '</a>' : '') + '</p>' +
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
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function aller(cible) {
    var el = typeof cible === 'string' ? $(cible) : cible;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -70 }); else el.scrollIntoView({ behavior: 'smooth' });
  }

  /* apparitions au défilement */
  var vus = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vus.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }) /* 10/12 : un peu plus haut dans l'écran */ : null;
  /* animations sans fin : en pause hors de l'écran */
  var dehors = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }) : null;
  function observer(page) {
    $$('.photo, .titre-s, .titre-p, .surtitre, .es-grand, .ardoise, .cs-int, .li-plaque, .cf-grand, .laiton, .billets li, .us-tete, .ticket, .rz fieldset, .gal-rang', page).forEach(function (el) {
      if (vus && !el.classList.contains('vu')) vus.observe(el); else el.classList.add('vu');
    });
    $$('.lampes', page).forEach(function (el) { if (dehors) dehors.observe(el); });
  }

  /* ---------------- les pages et le verre qui glisse ---------------- */
  var tr = $('.transit'), trTitre = $('.tr-titre'), actuelle = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { var on = p.id === id; p.hidden = !on; p.classList.toggle('active', on); });
    $$('[data-page]').forEach(function (l) { if (l.tagName === 'A') l.classList.toggle('ici', l.getAttribute('data-page') === id); });
    actuelle = id;
    var p = $('#' + id);
    observer(p);
    $$('[data-allume]', p).forEach(function (t) { t.classList.remove('allume'); void t.offsetWidth; t.classList.add('allume'); });
    if (lenis) lenis.resize();
  }
  function changer(id, ancre) {
    if (!$('#' + id) || enCours) return;
    if (id === actuelle) { if (ancre) aller(ancre); else if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    fermerMenu();
    if (CALME) { montrer(id); enHaut(); if (ancre) aller(ancre); return; }
    enCours = true;
    var nom = (PAGES.filter(function (p) { return p[0] === id; })[0] || [])[1] || '';
    trTitre.innerHTML = mots(nom);
    tr.classList.remove('sort'); tr.classList.add('entre');
    setTimeout(function () { montrer(id); enHaut(); }, 520);
    setTimeout(function () { tr.classList.add('sort'); }, 980);
    setTimeout(function () { tr.classList.remove('entre', 'sort'); enCours = false; if (ancre) aller(ancre); }, 1560);
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href').slice(1).replace(/[^\w-]/g, '');
    if (!h) { ev.preventDefault(); return; }
    ev.preventDefault();
    if ($('#' + h) && $('#' + h).classList.contains('page')) { changer(h); history.replaceState(null, '', '#' + h); }
    else {
      var cible = $('#' + h), page = cible && cible.closest('.page');
      if (page && page.id !== actuelle) changer(page.id, '#' + h); else if (cible) aller(cible);
    }
  });
  var depart = (location.hash || '').slice(1).replace(/[^\w-]/g, '');
  var pDepart = depart ? $('#' + depart) : null;
  montrer(pDepart && pDepart.classList.contains('page') ? depart : 'accueil');

  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1).replace(/[^\w-]/g, ''); if (h && $('#' + h) && $('#' + h).classList.contains('page')) changer(h); });

  /* le menu du téléphone */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (!menu.hidden) { menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 320); if (lenis) lenis.start(); } }
  btMenu.addEventListener('click', function () { menu.hidden = false; void menu.offsetWidth; menu.classList.add('ouvert'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var p = $('.menu-liens a', menu); if (p) p.focus(); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* l'en-tête se pose sur un fond quand on descend */
  var tete = $('.tete'), posee = false;
  function surDefile(y) { var p = y > 60; if (p !== posee) { posee = p; tete.classList.toggle('posee', p); } }
  if (lenis) lenis.on('scroll', function (x) { surDefile(x.scroll); }); else window.addEventListener('scroll', function () { surDefile(window.pageYOffset); }, { passive: true });

  /* ---------------- Ce soir au bar ---------------- */
  var csJ = NOW.j;
  function cesoirMaj() {
    var auj = csJ === NOW.j, g = '', d = '', allume = false, nomJ = JOURS[csJ];
    if (!HOR) { g = auj ? 'Ce soir' : maj(nomJ); d = '<span class="vide">Ici, vos horaires d’ouverture</span>'; }
    else if (auj) {
      if (etat.ouvert) { g = 'Ouvert'; d = 'jusqu’à ' + hh(etat.fin) + ', on vous attend'; allume = true; }
      else if (etat.plusTard) { g = 'Ouvre à ' + hh(etat.plusTard[0]); d = 'aujourd’hui, jusqu’à ' + hh(etat.plusTard[1]); }
      else if (etat.prochain != null) { g = 'Fermé'; d = 'on rouvre ' + quand(etat.dans, etat.prochain) + ' à ' + hh(etat.debut); }
      else { g = 'Fermé'; d = ''; }
    } else {
      var r = HOR[csJ];
      g = r.length ? 'Ouvert' : 'Fermé'; allume = !!r.length;
      d = r.length ? nomJ + ', ' + joursTxt(r) : 'le ' + nomJ + ', on se repose';
    }
    $('.cs-grand').innerHTML = mots(g);
    $('.cs-detail').innerHTML = HOR ? nb(d) : d;
    $('.cs-plaque').classList.toggle('allume', allume);
    /* happy hour */
    var hv = '', hs = '';
    if (!HAP) { hv = '<span class="vide">Ici, votre happy hour</span>'; hs = 'les heures et les prix doux'; }
    else if (!HAP[csJ].length) { hv = 'Pas ce jour-là'; hs = ''; }
    else {
      hv = nb(joursTxt(HAP[csJ]));
      if (auj) { var hm = happyMaintenant(); hs = hm && hm.encours ? 'en cours, encore ' + (hm.reste >= 60 ? Math.floor(hm.reste / 60) + ' h ' + ('0' + hm.reste % 60).slice(-2) : hm.reste + ' min') : hm && hm.avenir ? 'tout à l’heure' : 'terminée pour aujourd’hui'; }
      else hs = 'le ' + nomJ;
    }
    $('.cs-val').innerHTML = hv; $('.cs-sous').innerHTML = nb(hs);
    $('.cs-happy').classList.toggle('encours', !!(auj && HAP && happyMaintenant() && happyMaintenant().encours));
    /* la soirée */
    var s = SOI ? SOI[csJ] : '';
    var cr = $('.cs-craie');
    cr.classList.remove('ecrit'); void cr.offsetWidth;
    cr.innerHTML = s ? nb(s) : (HOR && !HOR[csJ].length ? 'Relâche' : '<span class="vide">Ici, la soirée du ' + nomJ + '</span>');
    cr.classList.add('ecrit');
  }
  $$('.cs-j').forEach(function (b) {
    b.addEventListener('click', function () {
      csJ = +b.getAttribute('data-j');
      $$('.cs-j').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      cesoirMaj();
    });
  });
  cesoirMaj();

  /* ---------------- la carte : un rayon à la fois ---------------- */
  /* 10/12 : la hauteur ouverte suit le contenu (avant : 520 px fixes, une vraie carte longue aurait été coupée) */
  function hauteurRayon(x) { var d = $('.ca-detail', x); if (d) d.style.maxHeight = x.classList.contains('on') ? (d.scrollHeight + 40) + 'px' : '0px'; }
  $$('.ca-cat').forEach(hauteurRayon);
  window.addEventListener('load', function () { $$('.ca-cat').forEach(hauteurRayon); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { $$('.ca-cat').forEach(hauteurRayon); });
  $$('.ca-nom').forEach(function (b) {
    function ouvrir() {
      var li = b.parentNode, k = li.getAttribute('data-cat');
      $$('.ca-cat').forEach(function (x) { var on = x === li; x.classList.toggle('on', on); $('.ca-nom', x).setAttribute('aria-expanded', on); hauteurRayon(x); });
      $$('.ca-img').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-cat') === k); });
      if (lenis) setTimeout(function () { lenis.resize(); }, 500);
    }
    b.addEventListener('click', ouvrir);
    b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover) and (min-width: 900px)').matches) ouvrir(); });
  });

  /* ---------------- réserver : des verres sur le comptoir ---------------- */
  var R = { mode: 'table', jour: null, heure: '', n: 4, occ: 'Juste un verre', prenom: '', mot: '' };
  var jEl = $('#rz-jours'), hEl = $('#rz-heures');
  var prochains = [];
  (function () {
    prochains.push({ x: jourPlus(0), t: 'Ce soir' });
    prochains.push({ x: jourPlus(1), t: 'Demain' });
    for (var n = 2; n < 14 && prochains.length < 6; n++) {
      var x = jourPlus(n);
      if (HOR && !HOR[x.j].length) continue;
      prochains.push({ x: x, t: maj(JOURS[x.j]) + ' ' + (x.jour === 1 ? '1er' : x.jour) });
    }
  })();
  jEl.innerHTML = prochains.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-pressed="false">' + e(p.t) + '</button>'; }).join('');
  var dateIn = $('#rz-date');
  dateIn.min = iso(jourPlus(0));
  function heuresPour(x) {
    var base = [18, 19, 20, 21, 22].map(function (h) { return h * 60; });
    if (HOR && HOR[x.j].length) {
      var r = HOR[x.j], l = [];
      r.forEach(function (p) { for (var m = Math.ceil(p[0] / 60) * 60; m <= Math.min(p[1] - 60, 23 * 60); m += 60) if (m >= 12 * 60 || p[0] < 12 * 60) l.push(m); });
      l = l.filter(function (m) { return m >= 11 * 60; });
      if (l.length > 6) l = l.slice(-6);
      if (l.length) base = l;
    }
    return base;
  }
  function choisirJour(x, bouton) {
    R.jour = x;
    $$('button', jEl).forEach(function (b) { var on = b === bouton; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var hs = heuresPour(x), ferme = HOR && !HOR[x.j].length;
    hEl.innerHTML = hs.map(function (m) { return '<button type="button" data-v="' + hh(m) + '" aria-pressed="false">' + nb(hh(m)) + '</button>'; }).join('') + (ferme ? '<span class="rz-ferme">Habituellement fermé ce jour-là : la demande part quand même.</span>' : '');
    if (hs.map(hh).indexOf(R.heure) < 0) R.heure = '';
    $$('button', hEl).forEach(function (b) {
      if (b.getAttribute('data-v') === R.heure) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
      b.addEventListener('click', function () { R.heure = b.getAttribute('data-v'); $$('button', hEl).forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); ticket(); });
    });
    ticket();
  }
  $$('button', jEl).forEach(function (b) { b.addEventListener('click', function () { dateIn.value = ''; choisirJour(prochains[+b.getAttribute('data-i')].x, b); }); });
  dateIn.addEventListener('change', function () {
    var m = dateIn.value.match(/(\d{4})-(\d\d)-(\d\d)/); if (!m) return;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    choisirJour({ date: d, j: (d.getUTCDay() + 6) % 7, jour: d.getUTCDate(), mois: d.getUTCMonth(), an: d.getUTCFullYear() }, null);
  });
  $$('.rz-mode button').forEach(function (b) {
    b.addEventListener('click', function () {
      R.mode = b.getAttribute('data-mode');
      $$('.rz-mode button').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      if (R.mode === 'privat' && R.n < 15) { R.n = 25; verres(); }
      if (R.mode === 'table' && R.n > 14) { R.n = 6; verres(); }
      ticket();
    });
  });
  $$('#rz-occ button').forEach(function (b) {
    b.addEventListener('click', function () { R.occ = b.getAttribute('data-v'); $$('#rz-occ button').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); ticket(); });
  });
  var vEl = $('.rs-verres'), nEl = $('#rz-n'), affiches = 0;
  var MAXV = 14;
  /* autant de verres que le comptoir en tient à cette largeur (lu au clic, jamais au défilement) */
  function place() {
    var w = vEl.clientWidth, v = $('.rv:not(.part)', vEl), g = (v ? v.offsetWidth : 60) + 14;
    return w ? Math.max(4, Math.min(14, Math.floor(w / g) - 1)) : 14;
  }
  function verres() {
    nEl.value = R.n; nEl.textContent = R.n;
    MAXV = place();
    var voulu = Math.min(R.n, MAXV);
    while (affiches < voulu) {
      var s = D.createElement('span');
      s.className = 'rv';
      s.style.setProperty('--k', affiches);
      s.style.setProperty('--d', ((affiches * 37 + SEMENCE) % 9 - 4) + 'px');
      s.innerHTML = verre(VERRE === 'pinte' && affiches % 3 === 2 && TYPE !== 'bieres' ? 'coupe' : VERRE);
      vEl.appendChild(s);
      affiches++;
    }
    var tous = $$('.rv', vEl);
    tous.forEach(function (s, i) { s.classList.toggle('part', i >= voulu); });
    var plus = $('.rv-plus', vEl);
    if (R.n > MAXV) { if (!plus) { plus = D.createElement('b'); plus.className = 'rv-plus'; vEl.appendChild(plus); } plus.textContent = '+' + (R.n - MAXV); }
    else if (plus) plus.remove();
    $('.rs-legende').textContent = R.n + (R.n > 1 ? ' verres' : ' verre') + ' sur le comptoir';
    $('#rz-astuce').textContent = R.mode === 'table' && R.n >= 15 ? 'À partir de 15, pensez à privatiser le bar.' : R.n >= 40 ? 'Pour un grand groupe, on vous rappelle pour en parler.' : '';
    ticket();
  }
  $('#rz-plus').addEventListener('click', function () { if (R.n < 120) { R.n += R.n >= 20 ? 5 : 1; verres(); } });
  $('#rz-moins').addEventListener('click', function () { if (R.n > 1) { R.n -= R.n > 20 ? 5 : 1; verres(); } });
  $('#rz-prenom').addEventListener('input', function () { R.prenom = this.value.trim(); ticket(); });
  $('#rz-mot').addEventListener('input', function () { R.mot = this.value.trim(); ticket(); });
  function jourTxt(x) { var dj = Math.round((x.date - NOW.date) / 864e5); return (dj === 0 ? 'ce soir, ' : dj === 1 ? 'demain, ' : '') + JOURS[x.j] + ' ' + (x.jour === 1 ? '1er' : x.jour) + ' ' + MOIS[x.mois]; }
  function message() {
    var occ = R.occ && R.occ !== 'Juste un verre' && R.occ !== 'Autre chose' ? ' (' + R.occ.replace(/^Un /, '').replace(/^une /i, '') + ')' : '';
    var quandT = R.jour ? 'le ' + jourTxt(R.jour).replace(/^ce soir, /, '').replace(/^demain, /, '') + (R.heure ? ' vers ' + R.heure : '') : (R.heure ? 'vers ' + R.heure : 'bientôt');
    var m = R.mode === 'privat'
      ? 'Bonjour, je voudrais privatiser le bar ' + quandT + ' pour environ ' + R.n + ' personnes' + occ + '. Pouvez-vous me dire si c’est possible ?'
      : 'Bonjour, je voudrais réserver une table pour ' + R.n + (R.n > 1 ? ' personnes ' : ' personne ') + quandT + occ + '.';
    if (R.mot) m += ' ' + R.mot.charAt(0).toUpperCase() + R.mot.slice(1) + (/[.!?]$/.test(R.mot) ? '' : '.');
    m += R.prenom ? ' Merci, ' + R.prenom + '.' : ' Merci !';
    return m.replace(/ ([!?;:])/g, ' $1');
  }
  function ticket() {
    var l = [[R.mode === 'privat' ? 'Privatisation' : 'Table', R.n + ' pers.'], ['Jour', R.jour ? jourTxt(R.jour) : 'à choisir'], ['Heure', R.heure || 'à choisir'], ['Occasion', R.occ || '']];
    $('#tk-lignes').innerHTML = l.map(function (x) { return '<p><span>' + e(x[0]) + '</span><b>' + nb(x[1]) + '</b></p>'; }).join('');
    var m = message();
    $('#tk-msg').textContent = m;
    var b = '';
    if (MOBILE) b += '<a class="bt plein" href="sms:' + telLien(MOBILE) + '?&body=' + encodeURIComponent(m) + '">Envoyer par SMS</a>';
    if (TEL) b += '<a class="bt" href="tel:' + telLien(TEL) + '">Appeler, ' + nb(TEL) + '</a>';
    if (F.mail) b += '<a class="bt" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent((R.mode === 'privat' ? 'Privatisation' : 'Réservation') + ', ' + NOM) + '&body=' + encodeURIComponent(m) + '">Par mail</a>';
    if (!b) b = '<p class="vide">Ici, votre numéro : la demande partira par SMS ou par appel.</p>';
    $('#tk-actions').innerHTML = b;
  }
  choisirJour(prochains[0].x, $('button', jEl));
  verres();

  /* ---------------- l'ouverture : la salle est dans le noir, les lampes du comptoir s'allument une à une (c'est le
     chargement), puis la lumière descend sur la salle et l'enseigne s'allume en grésillant : c'est l'accueil ---------------- */
  function allumerHeros() { $$('.page.active .l-heros, .page.active .l-page').forEach(function (l) { l.classList.add('allumees'); }); }
  /* p (0 à 1) : le chargement, qui attend vraiment les polices et les photos de l'accueil (0,9 s au moins, 2,5 s au plus) ;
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

  var hero = H.classList.contains('chargement') ? $('.page.active .heros') : null;
  if (hero) {
    if (lenis) lenis.stop();
    var nuitO = D.createElement('div'); nuitO.className = 'ouv-nuit'; nuitO.setAttribute('aria-hidden', 'true'); hero.appendChild(nuitO);
    var ens = $('.enseigne', hero), lets = $$('.enseigne .l', hero);
    var autres = $$('.kicker, .accroche, .actions', hero), haut = $$('.apercu, .tete');
    var lps = $$('.l-heros .lampe', hero).filter(function (l) { return l.offsetParent !== null; });
    ouvrir({
      duree: 1000, tr: 950,
      attendre: [D.fonts ? D.fonts.ready : 0].concat($$('img', hero).map(function (i) { return i.decode ? i.decode() : 0; })),
      rendu: function (p, q) {
        var n = lps.length;
        lps.forEach(function (l, i) { l.classList.toggle('on', p >= 0.06 + 0.82 * i / Math.max(1, n - 1)); });
        /* la lumière descend des lampes sur la salle */
        nuitO.style.transform = 'translate3d(0,' + (-38 + 80 * doux(seg(q, 0, .92))) + '%,0)';
        /* l'enseigne, éteinte pendant le chargement, s'allume lettre par lettre en grésillant */
        var N = lets.length;
        lets.forEach(function (l, k) {
          var u = (q - .04 - .4 * k / Math.max(1, N - 1)) / .3;
          l.style.opacity = u < 0 ? .1 : u < .14 ? .85 : u < .26 ? .2 : u < .42 ? 1 : u < .52 ? .55 : 1;
        });
        var a = sortie(seg(q, .45, .95));
        autres.forEach(function (x, i) { var b = sortie(seg(q, .42 + i * .08, .92 + i * .04)); x.style.opacity = b; x.style.transform = 'translateY(' + ((1 - b) * 22).toFixed(1) + 'px)'; });
        haut.forEach(function (x) { x.style.opacity = a; });
      },
      fin: function () {
        nuitO.remove();
        if (ens) ens.classList.remove('allume');
        lets.concat(autres, haut).forEach(function (x) { x.style.opacity = ''; x.style.transform = ''; });
        H.classList.remove('chargement');
        allumerHeros();
        if (lenis) { lenis.start(); lenis.resize(); }
      }
    });
  } else {
    H.classList.remove('chargement');
    setTimeout(allumerHeros, 120);
  }
  /* chaque page allume ses lampes en arrivant */
  var montrerBase = montrer;
  montrer = function (id) { montrerBase(id); setTimeout(allumerHeros, 200); };
})();
