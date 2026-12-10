/* La maison du soir : chambres d'hôtes et gîtes en direct, DA 3D (famille chambres-hotes--maison-3d, 04/12/2026).
   Écrit toute la page à partir de window.MAISON, tient le récit (window.SOIR : pose, heure, chambres allumées) et charge
   la scène 3D (scene.js, module ES : il faut que la page soit servie en http). Sans WebGL, la photo de la façade prend le relais (aucun dessin).
   Réglages : ?sansbonjour (saute l'ouverture), ?tenir (garde l'ouverture sur le ciel), ?calme=1 (aucun mouvement), ?calcul (volet du propriétaire),
   ?sansbande, ?sans3d (force la photo de repli), ?fixe=1 (captures : apparitions faites d'emblée). */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, M = W.MAISON || {};
  var Q = location.search;
  var CALME = H.classList.contains('calme'), FIXE = /[?&]fixe=1/.test(Q), SANSBANDE = /[?&]sansbande/.test(Q);
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function euros(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ============ la couleur du site suit celle des volets de la maison (10/12, même source que la 3D) ============ */
  // La teinte des volets (fiche, photo de la façade ou région) devient l'accent : boutons, dates choisies, chiffres.
  // On l'éclaircit juste ce qu'il faut pour qu'elle se lise sur le fond du soir (contraste 4,5 au moins), et le texte
  // posé dessus est sombre ou clair selon ce qui se lit le mieux.
  (function accentDesVolets() {
    var v = H.getAttribute('data-volets') || '';
    if (!/^#[0-9a-f]{6}$/i.test(v) || /[?&]accent=palette/.test(Q)) return;
    function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; }); }
    function lum(c) { c = c.map(function (x) { return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
    function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function versHsl(c) { var r = c[0], g = c[1], b = c[2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
      if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
      return [h, s, l]; }
    function versRgb(h, s, l) { var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, k = Math.floor(h / 60) % 6;
      var t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k]; return [t[0] + m, t[1] + m, t[2] + m]; }
    function hex(c) { return '#' + c.map(function (x) { return ('0' + Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16)).slice(-2); }).join(''); }
    var fondTxt = getComputedStyle(H).getPropertyValue('--encre').trim() || '#121a2c';
    var fond = rgb(/^#[0-9a-f]{6}$/i.test(fondTxt) ? fondTxt : '#121a2c');
    var hsl = versHsl(rgb(v)), h = hsl[0], s = hsl[1] < 0.08 ? hsl[1] : Math.max(0.24, Math.min(0.7, hsl[1])), l = Math.max(hsl[2], 0.6);
    var a = versRgb(h, s, l);
    while (contraste(a, fond) < 5 && l < 0.92) { l += 0.02; a = versRgb(h, s, l); }
    var sombre = [0.07, 0.06, 0.05], clair = [1, 1, 1];
    var sur = contraste(a, sombre) >= contraste(a, clair) ? sombre : clair;
    H.style.setProperty('--accent', hex(a));
    H.style.setProperty('--sur-accent', hex(sur));
    H.setAttribute('data-contraste', contraste(a, fond).toFixed(2) + '/' + contraste(a, sur).toFixed(2));
  })();

  /* ============ les mots de la maison ============ */
  var CH = M.cat !== 'gite';
  var GENRE = CH ? 'chambres d’hôtes' : 'gîte';
  var NOM = M.nom || ('Chambres d’hôtes à ' + M.ville);
  var GEN = !!M.generique;
  var PRENOM = M.prenom || '';
  var VILLE = M.ville || '';
  var aVille = /^(Le|Les) /.test(VILLE) ? (/^Les /.test(VILLE) ? 'aux ' + VILLE.slice(4) : 'au ' + VILLE.slice(3)) : 'à ' + VILLE;
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var AVEC = PRENOM ? 'avec ' + PRENOM : (CH ? 'avec vos hôtes' : 'avec le propriétaire');
  var TEL = (M.mobile || M.tel || '').replace(/\s/g, '');
  var MOBILE_N = (M.mobile || '').replace(/\s/g, '');
  var TELTXT = TEL.replace(/(\d{2})(?=\d)/g, '$1 ');
  var MAIL = M.mail || '';
  var DESC = (M.desc || []).map(function (s) { return String(s).replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  var EQ = M.eq || [];
  var aEq = function (m) { return EQ.some(function (x) { return x.toLowerCase().indexOf(m) >= 0; }); };
  var NBLOG = Math.max(Math.min(Math.max(CH ? (M.nbch || 3) : 3, (M.logements || []).length), 6), 1);
  if (CH && !M.nbch && !(M.logements || []).length) NBLOG = 3;
  var LOGS = []; for (var li = 0; li < NBLOG; li++) LOGS.push((M.logements || [])[li] || ('Chambre ' + (li + 1)));
  var NOMME = (M.logements || []).length > 0;

  /* ============ les photos : celles de la maison d'abord ============ */
  var PROPRES = (M.photos || []).map(function (p) { return { s: p.s, m: p.m, l: p.l, h: p.h, f: p.f, petit: p.petit, propre: true }; });
  var PD = M.pd || {};
  function illus(k) { var d = PD[k] || [1600, 1067]; return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], illus: true }; }
  var PH = M.ph || {};
  var file = PROPRES.slice();
  function propreOu(k) { return file.length ? file.shift() : illus(k); }
  var P_FACADE = PROPRES.length ? (PROPRES.filter(function (p) { return p.l > p.h * 1.15 && !p.petit; })[0] || PROPRES[0]) : illus(PH.facade[0]);
  if (PROPRES.length) file.splice(file.indexOf(P_FACADE), 1);
  var P_CHAMBRES = LOGS.map(function (n, i) { return propreOu(PH.chambres[i % PH.chambres.length]); });
  var P_MAISON = PH.maison.map(function (k) { return propreOu(k); });
  // Sans photo du propriétaire : la galerie d'illustrations. Avec une seule photo ou plus : ses photos à lui, et rien d'autre.
  var P_GALERIE = PROPRES.length ? [P_FACADE].concat(PROPRES.filter(function (p) { return p !== P_FACADE; }))
    : [P_FACADE].concat(P_CHAMBRES, P_MAISON, PH.galerie.map(illus));
  file.splice(0);
  var ILLUS = !PROPRES.length;
  function img(p, cls, alt, tailles) {
    var st = p.f ? ' style="filter:' + e(p.f) + '"' : '';
    return '<img class="' + (cls || '') + '" src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' 1600w" sizes="' + (tailles || '(max-width: 700px) 100vw, 50vw') + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async" width="' + p.l + '" height="' + p.h + '"' + st + '>';
  }
  function fig(p, cls, alt, leg, tailles) {
    return '<figure class="ph ' + (cls || '') + '">' + img(p, '', alt, tailles) + (p.illus ? '<span class="illus">photo d’illustration</span>' : '') + (leg ? '<figcaption>' + leg + '</figcaption>' : '') + '</figure>';
  }

  /* ============ le soleil et la lune, vrais pour la maison ============ */
  var LAT = +M.lat || 46.6, LON = +M.lon || 2.4;
  function soleilDu(d) {
    var rad = Math.PI / 180, J2000 = Date.UTC(2000, 0, 1, 12);
    var n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12) - J2000) / 864e5);
    var Js = n - LON / 360, Mg = (357.5291 + 0.98560028 * Js) % 360, Mr = Mg * rad;
    var C = 1.9148 * Math.sin(Mr) + 0.02 * Math.sin(2 * Mr) + 0.0003 * Math.sin(3 * Mr);
    var lam = ((Mg + C + 180 + 102.9372) % 360) * rad;
    var Jt = Js + 0.0053 * Math.sin(Mr) - 0.0069 * Math.sin(2 * lam);
    var dec = Math.asin(Math.sin(lam) * Math.sin(23.44 * rad));
    var cw = (Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * Math.sin(dec)) / (Math.cos(LAT * rad) * Math.cos(dec));
    var w = Math.acos(Math.max(-1, Math.min(1, cw))) / rad, t = J2000 + Jt * 864e5;
    return { lever: new Date(t - w / 360 * 864e5), coucher: new Date(t + w / 360 * 864e5) };
  }
  function hm(d) {
    try { return d.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).replace(':', ' h ').replace(/^0/, ''); }
    catch (x) { return d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); }
  }
  function lune(d) {
    var ph = (((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1 + 1) % 1;
    var ecl = Math.round((1 - Math.cos(ph * 2 * Math.PI)) / 2 * 100);
    var nom = ph < 0.03 || ph > 0.97 ? 'nouvelle lune' : ph < 0.22 ? 'premier croissant' : ph < 0.28 ? 'premier quartier' : ph < 0.47 ? 'lune gibbeuse croissante'
      : ph < 0.53 ? 'pleine lune' : ph < 0.72 ? 'lune gibbeuse décroissante' : ph < 0.78 ? 'dernier quartier' : 'dernier croissant';
    return { ph: ph, ecl: ecl, nom: nom };
  }
  var AUJ = new Date();
  var SOL = soleilDu(AUJ), DEMAIN = soleilDu(new Date(AUJ.getTime() + 864e5));
  // l'horloge du récit : h (0 à 1) vers une heure vraie de ce soir et de demain matin à la maison
  var cS = SOL.coucher.getTime(), lD = DEMAIN.lever.getTime();
  var REP = [[0, cS - 2 * 36e5], [0.25, cS], [0.38, cS + 45 * 6e4], [0.5, cS + 165 * 6e4], [0.62, cS + 5 * 36e5], [0.8, lD - 35 * 6e4], [0.92, lD + 40 * 6e4], [1, lD + 2 * 36e5]];
  function heureDe(h) {
    for (var i = 0; i < REP.length - 1; i++) if (h <= REP[i + 1][0]) {
      var t = (h - REP[i][0]) / (REP[i + 1][0] - REP[i][0]); return new Date(REP[i][1] + (REP[i + 1][1] - REP[i][1]) * Math.max(0, Math.min(1, t)));
    }
    return new Date(REP[REP.length - 1][1]);
  }
  function momentDe(h) { return h < 0.2 ? 'fin d’après-midi' : h < 0.31 ? 'le soleil se couche' : h < 0.45 ? 'la nuit tombe' : h < 0.74 ? 'la nuit' : h < 0.86 ? 'l’aube' : h < 0.97 ? 'le matin' : 'la journée'; }

  /* ============ le récit : pages, moments, poses ============ */
  var DISP = /disp-b/.test(H.className) ? 'b' : /disp-c/.test(H.className) ? 'c' : 'a';
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', h: 0 },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'Le gîte', h: 0.4 },
    { id: 'table', nom: CH ? 'La table' : 'Le soir', h: 0.44 },
    { id: 'autour', nom: 'Autour', h: 0.95 },
    { id: 'pratique', nom: 'Infos pratiques', h: 1 },
    { id: 'reserver', nom: 'Réserver', h: 0.16 }
  ];
  var S = W.SOIR = { page: 'accueil', poses: ['arrivee'], mf: 0, h: 0, decal: 0, fen: new Array(6).fill(0), fenAuto: true, nbChambres: NBLOG, phase: lune(AUJ).ph, saut: true };
  function moment(pose, h, cote, contenu, cls) {
    return '<div class="moment m-' + cote + ' ' + (cls || '') + '" data-pose="' + pose + '" data-h="' + h + '">' + contenu + '</div>';
  }
  function panneau(contenu, cls) { return '<div class="panneau ' + (cls || '') + '">' + contenu + '</div>'; }
  function bouton(txt, page, cls, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-aller="' + page + '"' + (extra || '') + '>' + txt + ' ' + FLECHE + '</a>'; }
  function vide(t) { return '<span class="vide">' + t + '</span>'; }

  /* ---------- Accueil ---------- */
  function pageAccueil() {
    var titre = GEN ? VILLE : NOM;
    var surtitre = GEN ? cap(GENRE) : cap(GENRE) + ' ' + aVille;
    var hero = '<div class="hero">' +
      '<p class="sur">' + e(surtitre) + (M.dans ? '<span>, ' + e(M.dans) + '</span>' : '') + '</p>' +
      '<h1 class="titre">' + e(titre).split(' ').map(function (m) { return '<span class="mot">' + m + '</span>'; }).join(' ') + '</h1>' +
      '<p class="soir-reel">Ce soir ' + e(aVille) + ', le soleil se couche à <b>' + hm(SOL.coucher) + '</b>.</p>' +
      '<p class="chapo">On réserve ici, <b>en direct ' + e(AVEC) + '</b> : pas de plateforme entre vous, pas de frais de réservation.</p>' +
      '<div class="actions">' + bouton('Demander mes dates', 'reserver', 'plein') + bouton(CH ? 'Voir les chambres' : 'Voir le gîte', 'chambres', 'clair') + '</div>' +
      (DISP === 'b' ? fig(P_FACADE, 'hero-ph', 'La maison', '') : '') +
      '<p class="defile" aria-hidden="true"><i></i>Faites défiler : la soirée passe</p>' +
    '</div>';
    var bref = [];
    if (CH && NBLOG) bref.push(NBLOG + (NBLOG > 1 ? ' chambres' : ' chambre'));
    if (!CH && M.capa) bref.push('jusqu’à ' + M.capa + ' personnes');
    if (!CH && M.nbch) bref.push(M.nbch + ' chambres');
    if (CH) bref.push('petit-déjeuner compris');
    if (M.classement) bref.push(M.classement);
    EQ.slice(0, 4).forEach(function (x) { bref.push(x.toLowerCase()); });
    var mots = DESC.length ? DESC.map(function (p, i) { return '<p' + (i === 0 ? ' class="lettrine"' : '') + '>' + e(p) + '</p>'; }).join('')
      : '<p class="lettrine">Une maison ' + e(aVille) + (M.dans ? ', ' + e(M.dans) : '') + '. ' + (CH ? 'Des chambres prêtes pour la nuit, le petit-déjeuner le lendemain matin, et ' + e(HOTE) + ' pour vous conseiller la région.' : 'Un gîte à vous seuls, le temps d’un week-end ou d’une semaine.') + '</p>' +
        '<p>On arrive en fin de journée, on pose ses affaires, et la soirée commence.</p>';
    var tot = PROPRES.length ? PROPRES.length : P_GALERIE.length;
    var mosa = [P_MAISON[0], P_CHAMBRES[0], P_MAISON[1], P_MAISON[2], P_MAISON[3]];
    if (PROPRES.length) { mosa = P_GALERIE.slice(1, 6); if (!mosa.length) mosa = [P_FACADE]; }
    // la mosaïque se dessine pour le nombre de photos qu'on a (1 à 5) ; à 4, la quatrième prend la place de la cinquième
    var nMo = mosa.length, rangs = nMo === 4 ? [0, 1, 2, 4] : [0, 1, 2, 3, 4];
    return moment(DISP === 'b' ? 'arrivee-b' : DISP === 'c' ? 'arrivee-c' : 'arrivee', 0, 'hero', hero, 'disp-' + DISP) +
      moment('bienvenue', 0.07, 'g', panneau(
        fig(P_FACADE, 'large', 'La maison', '', '(max-width: 700px) 100vw, 640px') +
        '<div class="txt"><p class="kick">Bienvenue</p><h2>' + (PRENOM ? 'Chez ' + e(PRENOM) + ', ' + e(aVille) : 'La maison, ' + e(aVille)) + '</h2>' + mots +
        (bref.length ? '<ul class="bref">' + bref.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul>' : '') + '</div>', 'cote' + (DESC.join(' ').length > 420 ? ' long' : ''))) +
      moment('photos', 0.13, 'd', panneau(
        '<div class="txt"><p class="kick">En photos</p><h2>La maison, en vrai</h2><p>' + (CH ? 'Les chambres, la salle du petit-déjeuner, le jardin' : 'Les pièces, les chambres, le jardin') + ' : tout se voit avant de venir.</p></div>' +
        '<div class="mosaique n' + nMo + '">' + mosa.map(function (p, i) { return '<button type="button" class="mo mo' + rangs[i] + '" data-vis="' + P_GALERIE.indexOf(p) + '" aria-label="Agrandir la photo">' + img(p, '', '', '(max-width: 700px) 50vw, 320px') + '</button>'; }).join('') + '</div>' +
        '<p class="sous">' + bouton(tot > 1 ? 'Les ' + tot + ' photos' : 'La photo', 'chambres', 'lien', ' data-ancre="galerie"') + (ILLUS ? '<span class="illus-txt">Photos d’illustration, à remplacer par les vôtres.</span>' : '') + '</p>', 'large')) +
      moment('direct', 0.19, 'g', panneau(
        '<div class="txt"><p class="kick">En direct</p><h2>Vous écrivez, ' + e(PRENOM || (CH ? 'vos hôtes' : 'le propriétaire')) + ' répond.</h2>' +
        '<p>Pas de plateforme entre vous et pas de frais de réservation ajoutés. Votre demande part de votre téléphone, par SMS ou par mail, et rien n’est payé en ligne : ' + e(HOTE) + ' vous répond pour confirmer.</p>' +
        '<div class="actions">' + bouton('Demander mes dates', 'reserver', 'plein') + (TEL ? '<a class="bt clair" href="tel:' + e(TEL) + '">' + e(TELTXT) + '</a>' : '') + '</div></div>', 'cote etroit')) +
      moment('fin', 0.22, 'c', panneau(
        '<p class="kick">Une soirée ici</p><h2>De l’arrivée au petit-déjeuner</h2>' +
        '<ul class="soiree">' + [['0.4', 'chambres', CH ? 'Les fenêtres des chambres s’allument' : 'La maison s’allume pour vous'], ['0.44', 'table', CH ? 'On dîne dehors, quand le soir tombe' : 'On dîne dehors, sur la terrasse'],
          ['0.92', 'table', CH ? 'Le petit-déjeuner, compris' : 'Le matin, sans se presser'], ['0.96', 'autour', 'La journée, autour ' + (/^[AEIOUÉÈÂ]/i.test(VILLE) ? 'd’' : 'de ') + VILLE]].map(function (r) {
          return '<li><a href="#' + r[1] + '" data-aller="' + r[1] + '"><b class="hr">' + hm(heureDe(+r[0])).replace(/ h 00$/, ' h') + '</b><span>' + e(r[2]) + '</span>' + FLECHE + '</a></li>';
        }).join('') + '</ul><p class="petit">Les heures sont celles de ce soir ' + e(aVille) + ', calculées pour la maison.</p>', 'centre'));
  }

  /* ---------- Les chambres ---------- */
  function pageChambres() {
    var intro = moment('ch-intro', 0.38, 'g', panneau('<div class="txt"><p class="kick">' + (CH ? 'Les chambres' : 'Le gîte') + '</p>' +
      '<h2>' + (CH ? 'À la nuit tombée, chaque fenêtre est une chambre.' : 'À la nuit tombée, la maison s’allume pour vous seuls.') + '</h2>' +
      '<p>' + (CH ? 'Touchez une fenêtre de la maison, ou un nom ci-dessous : la chambre s’allume.' : 'Touchez une fenêtre de la maison, ou une chambre ci-dessous.') + (M.capa ? ' Jusqu’à ' + M.capa + ' personnes.' : '') + '</p>' +
      '<div class="noms">' + LOGS.map(function (n, i) { return '<button type="button" class="nom-ch" data-ch="' + i + '"><i></i>' + e(n) + '</button>'; }).join('') + '</div></div>', 'cote etroit'));
    var ch = LOGS.map(function (n, i) {
      return moment('ch-' + i, 0.4 + i * 0.018, i % 2 ? 'g' : 'd', panneau(
        fig(P_CHAMBRES[i], 'large chambre-ph', n, '', '(max-width: 700px) 100vw, 640px') +
        '<div class="txt"><p class="kick">' + (CH ? 'Chambre ' + (i + 1) + ' sur ' + NBLOG : 'À l’étage') + '</p><h2>' + e(n) + '</h2>' +
        '<p>' + (CH ? ['Une chambre au calme, le petit-déjeuner compris.', 'Une nuit au calme, et le petit-déjeuner le lendemain matin.', 'Une chambre pour se reposer, le petit-déjeuner compris.'][i % 3] : 'Une chambre au calme, prête pour la nuit.') + '</p>' +
        '<div class="actions"><a class="bt plein" href="#reserver" data-aller="reserver" data-choisir="' + i + '">Demander cette chambre ' + FLECHE + '</a></div></div>', 'cote'), 'm-chambre');
    }).join('');
    var confort = EQ.length ? '<ul class="confort">' + EQ.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>'
      : '<p>Wifi, parking, animaux : posez la question dans votre demande, ' + e(HOTE) + ' vous répond.</p>';
    var gal = moment('ch-fin', 0.5, 'c', panneau('<div class="txt"><p class="kick">Le confort</p><h2>' + (CH ? 'Ce que la maison vous offre' : 'Ce que le gîte vous offre') + '</h2>' + confort + '</div>' +
      '<div class="galerie" id="galerie">' + P_GALERIE.map(function (p, i) { return '<button type="button" class="ga" data-vis="' + i + '" style="--r:' + (p.l / p.h).toFixed(3) + '" aria-label="Agrandir la photo ' + (i + 1) + '">' + img(p, '', '', '(max-width: 700px) 50vw, 400px') + '</button>'; }).join('') + '</div>' +
      (ILLUS ? '<p class="illus-txt">Photos d’illustration, à remplacer par les vôtres.</p>' : (M.photos_credit ? '<p class="illus-txt">' + e(M.photos_credit) + '.</p>' : '')), 'large'), 'm-galerie');
    return intro + ch + gal;
  }

  /* ---------- La table ---------- */
  function pageTable() {
    var soirTxt = CH ? 'Le dîner à la table d’hôtes se partage avec ' + e(HOTE) + ' et les autres voyageurs, quand la maison le propose. ' + 'Dites dans votre demande si vous aimeriez dîner à la maison.'
      : 'La terrasse est à vous : dîner dehors, rester tard. ' + (aEq('barbecue') ? 'Le barbecue est là. ' : '') + 'Écrivez votre heure d’arrivée dans votre demande.';
    var matinTxt = CH ? 'En chambre d’hôtes, il est toujours compris dans le prix de la nuit. ' + 'Dites dans votre demande à quelle heure vous aimeriez le prendre.'
      : 'Le matin, on prend son temps' + (aEq('cuisine') || aEq('lave') ? ', la cuisine est équipée' : '') + '.';
    var dj = new Date(AUJ.getTime()); dj.setDate(dj.getDate() + ((5 - dj.getDay() + 7) % 7 || 7));
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    var an = AUJ.getFullYear() + (AUJ.getMonth() > 3 ? 1 : 0);
    var choix = [['Vendredi prochain', iso(dj)], ['Au printemps', an + '-04-18'], ['Cet été', (AUJ.getMonth() > 6 ? AUJ.getFullYear() + 1 : AUJ.getFullYear()) + '-07-14'], ['À l’automne', (AUJ.getMonth() > 9 ? AUJ.getFullYear() + 1 : AUJ.getFullYear()) + '-10-10']];
    return moment('table-soir', 0.44, 'd', panneau(fig(illus(PH.table[0]), 'large', 'Une table dressée dehors', '', '(max-width: 700px) 100vw, 640px') +
        '<div class="txt"><p class="kick">Le soir · ' + hm(heureDe(0.44)) + '</p><h2>' + (CH ? 'À table, quand le soir tombe' : 'Dîner dehors, quand le soir tombe') + '</h2><p>' + soirTxt + '</p></div>', 'cote')) +
      moment('table-nuit', 0.62, 'g', panneau('<div class="txt"><p class="kick">La nuit</p><h2>Quel ciel aurez-vous ?</h2>' +
        '<p>Choisissez le soir de votre arrivée : voici l’heure du coucher du soleil ' + e(aVille) + ', celle du lever le lendemain, et la lune qui sera au-dessus de la maison.</p>' +
        '<div class="ciel-choix">' + choix.map(function (c, i) { return '<button type="button" class="chip" data-date="' + c[1] + '" aria-pressed="' + (i === 0) + '">' + e(c[0]) + '</button>'; }).join('') +
        '<label class="date-l"><span>Une autre date</span><input type="date" class="ciel-date" value="' + iso(dj) + '"></label></div>' +
        '<div class="ciel-res" aria-live="polite"></div></div>', 'cote etroit')) +
      moment('table-matin', 0.93, 'd', panneau('<div class="duo">' + fig(illus(PH.petitdej[0]), '', 'Le petit-déjeuner', '', '(max-width: 700px) 50vw, 320px') + fig(illus(PH.petitdej[1]), '', 'Le petit-déjeuner', '', '(max-width: 700px) 50vw, 320px') + '</div>' +
        '<div class="txt"><p class="kick">Le matin · ' + hm(heureDe(0.93)) + '</p><h2>' + (CH ? 'Le petit-déjeuner, compris' : 'Le matin au gîte') + '</h2><p>' + matinTxt + '</p>' +
        '<div class="actions">' + bouton('Demander mes dates', 'reserver', 'plein') + '</div></div>', 'cote'));
  }

  /* ---------- Autour ---------- */
  function pageAutour() {
    var lieux = (M.autour || []).slice(0, 8);
    var villes = (M.villes || []).slice(0, 3);
    var liste = lieux.length ? '<ol class="lieux">' + lieux.map(function (l) {
      return '<li><b class="km">' + (l[2] < 1 ? 'tout près' : l[2] + '<small> km</small>') + '</b><span>' + e(l[0]) + '<small>' + e(l[1]) + '</small></span></li>';
    }).join('') + '</ol>' : '<p>Pour les balades et les visites, demandez conseil à ' + e(HOTE) + '.</p>';
    return moment('autour-0', 0.95, 'g', panneau(fig(illus(PH.paysage[0]), 'large', 'Le paysage', '', '(max-width: 700px) 100vw, 640px') +
        '<div class="txt"><p class="kick">Autour · le matin</p><h2>Autour ' + (/^[AEIOUÉÈÂ]/i.test(VILLE) ? 'd’' : 'de ') + e(VILLE) + '</h2><p>' + (M.dans ? cap(e(M.dans.replace(/^(dans|en) /, ''))) + ' : ' : '') +
        'la journée, on part à pied, à vélo ou en voiture ; le soir, on rentre à la maison.</p></div>', 'cote')) +
      moment('autour-1', 0.97, 'd', panneau('<div class="txt"><p class="kick">À voir</p><h2>Du plus proche au plus loin</h2>' + liste +
        (villes.length ? '<p class="villes">' + villes.map(function (v) { return '<span><b>' + e(v[0]) + '</b> à ' + v[1] + ' km</span>'; }).join('') + '</p>' : '') + '</div>', 'cote etroit liste')) +
      moment('autour-2', 0.99, 'g', panneau('<div class="duo">' + fig(illus(PH.paysage[1]), '', 'Le paysage', '', '(max-width: 700px) 50vw, 320px') + fig(illus(PH.paysage[2]), '', 'Le paysage', '', '(max-width: 700px) 50vw, 320px') + '</div>' +
        '<div class="txt"><p class="kick">Les adresses</p><h2>' + (PRENOM ? 'Les adresses de ' + e(PRENOM) : 'Nos adresses') + '</h2><p>Le marché, la boulangerie, une table pour dîner, une balade : demandez conseil à ' + e(HOTE) + ' en arrivant.</p></div>', 'cote'));
  }

  /* ---------- Infos pratiques ---------- */
  function pagePratique() {
    var prix = M.prix ? '<p class="prix"><b>' + euros(M.prix) + '</b> la nuit' + (CH ? ', petit-déjeuner compris' : '') + '</p>' : '<p class="prix vide-prix"><b>Tarifs sur demande</b></p>';
    var qr = [
      ['Les animaux sont-ils acceptés ?', aEq('animaux') ? 'Oui, ils sont les bienvenus. Prévenez simplement dans votre demande.' : 'Dites-le dans votre demande : ' + HOTE + ' vous répondra.'],
      ['Y a-t-il le wifi ?', aEq('wifi') ? 'Oui.' : 'Posez la question dans votre demande.'],
      ['Peut-on se garer ?', aEq('parking') ? 'Oui, sur place.' : 'Posez la question dans votre demande.'],
      ['Peut-on arriver tard ?', 'Écrivez votre heure d’arrivée dans votre demande : ' + HOTE + ' vous dira ce qui est possible.'],
      ['Comment payer ?', 'Directement ' + (PRENOM ? 'à ' + PRENOM : 'à la maison') + ', selon ce qui est proposé. Rien n’est payé sur ce site.']
    ];
    var dest = encodeURIComponent([M.adr, (M.cp || '') + ' ' + VILLE].filter(Boolean).join(', '));
    var gps = M.lat ? (+M.lat).toFixed(5) + ', ' + (+M.lon).toFixed(5) : '';
    return moment('pratique-0', 1, 'g', panneau('<div class="txt"><p class="kick">Infos pratiques</p><h2>Les tarifs</h2>' + prix +
        '<dl class="heures"><div><dt>Arrivée</dt><dd>à convenir</dd></div><div><dt>Départ</dt><dd>à convenir</dd></div>' +
        '<div><dt>Compris</dt><dd>' + (CH ? 'petit-déjeuner, linge de maison' : 'draps, serviettes, ménage : à demander à ' + e(HOTE)) + '</dd></div></dl>' +
        '<p class="petit">La taxe de séjour s’ajoute selon la commune.</p></div>', 'cote etroit')) +
      moment('pratique-1', 1, 'd', panneau('<div class="txt"><p class="kick">Les questions</p><h2>Ce qu’on nous demande</h2>' +
        qr.map(function (r) { return '<details><summary>' + e(r[0]).replace(/ ([?:!;])/g, '\u00a0$1') + '</summary><p>' + e(r[1]).replace(/ ([?:!;])/g, '\u00a0$1') + '</p></details>'; }).join('') + '</div>', 'cote etroit')) +
      moment('pratique-2', 1, 'g', panneau('<div class="txt"><p class="kick">Venir</p><h2>' + e(M.adr || VILLE) + '</h2><p class="adr">' + e((M.cp || '') + ' ' + VILLE) + (M.dans ? '<br>' + e(cap(M.dans)) : '') + '</p>' +
        (gps ? '<p class="petit">GPS : ' + gps + '</p>' : '') +
        '<div class="actions"><a class="bt plein" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + dest + '" target="_blank" rel="noopener">Itinéraire ' + FLECHE + '</a>' +
        '<a class="bt clair" href="https://waze.com/ul?' + (M.lat ? 'll=' + M.lat + ',' + M.lon : 'q=' + dest) + '&amp;navigate=yes" target="_blank" rel="noopener">Waze</a></div>' +
        ((M.villes || []).length ? '<p class="villes">' + M.villes.slice(0, 3).map(function (v) { return '<span><b>' + e(v[0]) + '</b> à ' + v[1] + ' km</span>'; }).join('') + '</p>' : '') + '</div>', 'cote etroit'));
  }

  /* ---------- Réserver ---------- */
  function pageReserver() {
    return moment('resa', 0.17, 'd', panneau('<div class="txt"><p class="kick">Réservation</p><h2>Vos dates</h2>' +
      '<p class="petit">Le jour d’arrivée, puis le jour de départ.</p>' +
      '<div class="cal" aria-label="Calendrier"><div class="cal-tete"><button type="button" class="cal-p" aria-label="Mois précédent">‹</button><button type="button" class="cal-s" aria-label="Mois suivant">›</button></div><div class="cal-mois"></div></div>' +
      '<div class="form-g">' +
        '<div class="compteur" data-k="ad"><span>Adultes</span><button type="button" data-d="-1" aria-label="Un adulte de moins">−</button><output>2</output><button type="button" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
        '<div class="compteur" data-k="en"><span>Enfants</span><button type="button" data-d="-1" aria-label="Un enfant de moins">−</button><output>0</output><button type="button" data-d="1" aria-label="Un enfant de plus">+</button></div>' +
      '</div>' +
      (CH && NBLOG > 1 ? '<fieldset class="choix-ch"><legend>La chambre</legend>' + ['Peu importe'].concat(LOGS).map(function (n, i) { return '<button type="button" class="chip" data-ch="' + (i - 1) + '" aria-pressed="' + (i === 0) + '">' + e(n) + '</button>'; }).join('') + '</fieldset>' : '') +
      '<label class="champ"><span>Votre prénom</span><input type="text" class="f-prenom" autocomplete="given-name" placeholder="Votre prénom"></label>' +
      '<label class="champ"><span>Message (facultatif)</span><textarea class="f-mot" rows="2" placeholder="Heure d’arrivée, une question…"></textarea></label>' +
      '<div class="resume"><p class="kick">Votre demande</p><p class="r-titre">Choisissez vos dates</p><p class="r-msg"></p>' +
        '<div class="actions">' + (MOBILE_N ? '<a class="bt plein r-sms" href="#">Envoyer la demande par SMS ' + FLECHE + '</a>' : '') + (MAIL ? '<a class="bt clair r-mail" href="#">Envoyer la demande par mail</a>' : '') + (TEL ? '<a class="bt clair" href="tel:' + e(TEL) + '">Appeler ' + e(TELTXT) + '</a>' : '') + '</div>' +
        '<p class="petit">' + e(cap(HOTE)) + ' vous répond pour confirmer vos dates. Rien n’est payé en ligne.</p></div>' +
      '</div>', 'cote form'));
  }

  /* ---------- le pied du site, puis la ligne du prospect ---------- */
  function pied() {
    var noms = (M.credits || []);
    return '<footer class="pied"><div class="pied-int">' +
      '<div class="pied-g"><p class="pied-nom">' + e(NOM) + '</p><p>' + e(cap(GENRE)) + ' ' + e(aVille) + (M.dans ? ', ' + e(M.dans) : '') + '</p>' +
        '<p class="pied-contact">' + (TEL ? '<a href="tel:' + e(TEL) + '">' + e(TELTXT) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') + '</p></div>' +
      '<nav class="pied-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-aller="' + p.id + '">' + e(p.nom) + '<small>' + hm(heureDe(p.h)).replace(/ h 00$/, ' h') + '</small></a>'; }).join('') + '</nav>' +
      '<div class="pied-d"><p class="pied-plus"><b>Votre site peut avoir autant de pages que vous voulez</b> : une page par chambre, la table d’hôtes, le livre d’or, les bons cadeaux, les séjours à thème, la maison au fil des saisons, en anglais et en allemand.</p>' +
        '<p class="credits">' + (noms.length ? 'Photos d’illustration : ' + e(noms.join(', ')) + ' (Pexels), à remplacer par les vôtres.' : '') + (PROPRES.length && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + ' La maison en 3D est dessinée par le site, elle n’est pas la vôtre.</p>' +
        '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
      '</div></footer>' +
      '<aside class="prospect"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
        (SANSBANDE ? '' : '<p class="pr-calc">' + (PRENOM ? e(PRENOM) + ', s' : 'S') + 'ur votre site, une réservation ne paie aucune commission. <button type="button" class="ouvre-calc">Faire le calcul ' + FLECHE + '</button></p>') +
        '<p class="pr-fin">Cette maquette vous plaît ? Répondez simplement au message.</p></aside>';
  }

  /* ============ la bande et le volet du propriétaire (hors du faux site) ============ */
  var PLATS = [
    { k: 'airbnb', n: 'Airbnb', t: 15.5, d: 'environ 15,5 %, frais uniques côté hôte depuis le 13 octobre 2026', re: /(^|\.)airbnb\./ },
    { k: 'booking', n: 'Booking.com', t: 15, d: 'environ 15 % selon votre contrat', re: /(^|\.)booking\.com$/ },
    { k: 'abritel', n: 'Abritel', t: 12, d: 'environ 12 % depuis le 29 octobre 2026', re: /abritel|vrbo|homeaway/ },
    { k: 'gdf', n: 'Gîtes de France', t: 15, d: 'environ 10 à 20 % selon le département, sur les réservations du réseau', re: /gites-de-france/ },
    { k: 'clev', n: 'Clévacances', t: 8, d: '4 ou 8 % selon la formule, sur les réservations en ligne', re: /clevacances/ },
    { k: 'holidu', n: 'Chambres-hotes.fr, Gites.fr', t: 20, d: 'environ 20 à 23 % au total selon l’offre (Holidu)', re: /^(www\.)?(chambres-hotes\.fr|gites\.fr|cybevasion\.fr)$/ }
  ];
  var VUES = PLATS.filter(function (p) { return (M.plateformes || []).some(function (d) { return p.re.test(String(d).toLowerCase()); }); }).map(function (p) { return p.k; });
  function bande() {
    return '<div class="bande" role="region" aria-label="Aperçu pour le propriétaire">' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<span>Kazura</span></a>' +
      '<p class="bande-txt">Aperçu préparé pour <b>' + e(NOM) + '</b>. <span class="lg">Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
      '<button type="button" class="bande-bt ouvre-calc" aria-expanded="false" aria-controls="volet-proprio"><span class="lg">Ce que vous gardez en direct</span><span class="ct">Le calcul</span> ' + FLECHE + '</button>' +
    '</div>';
  }
  function voletProprio() {
    var prix = M.prix || (CH ? 85 : 110);
    return '<div id="volet-proprio" class="vp" role="dialog" aria-modal="true" aria-label="Ce que vous gardez en réservant en direct" hidden><div class="vp-int">' +
      '<button type="button" class="vp-fermer" aria-label="Fermer le calcul">Revenir au site <span aria-hidden="true">×</span></button>' +
      '<div class="vp-g"><p class="vp-bj">' + e(PRENOM ? 'Pour ' + PRENOM : 'Le calcul') + '</p>' +
        '<h2>Sur votre site, une nuit réservée ne paie <em>aucune commission</em>.</h2>' +
        '<p>Les plateformes vous font connaître, et c’est utile. Mais sur chaque nuit réservée chez elles, elles gardent une part. Votre site, lui, ne prend rien : il accueille ceux qui vous cherchent par votre nom, ceux qui reviennent, ceux à qui l’on vous a recommandé.</p>' +
        '<div class="vp-nuits"><p class="vp-gros"><span class="c-com">0 €</span></p><p>gardés chaque année par les plateformes, soit l’équivalent de <b class="c-eq">0 nuit</b> offerte.</p></div>' +
      '</div>' +
      '<div class="vp-d">' +
        '<fieldset class="vp-plats"><legend>Vos plateformes</legend><div class="vp-chips">' + PLATS.map(function (p) {
          var on = VUES.length ? VUES.indexOf(p.k) >= 0 : p.k === 'airbnb';
          return '<button type="button" class="chip" aria-pressed="' + on + '" data-k="' + p.k + '" title="' + e(p.d) + '"><b>' + e(p.n) + '</b> <small>' + String(p.t).replace('.', ',') + ' %</small></button>';
        }).join('') + '</div>' + (VUES.length ? '<p class="petit">Cochées d’après une recherche rapide sur votre nom : à corriger si besoin.</p>' : '') + '</fieldset>' +
        '<label class="curseur"><span>Prix moyen d’une nuit</span><output class="o-prix">' + euros(prix) + '</output><input type="range" class="r-prix" min="40" max="400" step="5" value="' + prix + '"></label>' +
        '<label class="curseur"><span>Nuits réservées par an</span><output class="o-nuits">90 nuits</output><input type="range" class="r-nuits" min="10" max="320" step="5" value="90"></label>' +
        '<div class="vp-res"><p><span class="moyen c-nuit">0 €</span> de plus pour vous, sur chaque nuit réservée sur votre site.</p>' +
          '<ul class="vp-detail"></ul>' +
          '<label class="curseur"><span>Si une part de ces nuits arrivait par votre site</span><output class="o-dir">20 %</output><input type="range" class="r-dir" min="0" max="60" step="5" value="20"></label>' +
          '<p><span class="moyen c-gain">0 €</span> de commissions en moins par an.</p></div>' +
        '<p class="vp-src">Exemple de calcul, pas un conseil. Taux indicatifs relevés le 1er décembre 2026, hors TVA, sur les réservations faites par chaque plateforme ; le vôtre figure dans votre contrat. Airbnb : frais uniques d’environ 15,5 % côté hôte depuis le 13 octobre 2026. Abritel : commission d’environ 12 % depuis le 29 octobre 2026. Booking.com : environ 15 % selon le contrat. Gîtes de France : selon le département. Clévacances : 4 ou 8 % selon la formule. Chambres-hotes.fr et Gites.fr (Holidu) : environ 20 à 23 % selon l’offre.</p>' +
      '</div></div></div>';
  }

  /* ============ construction ============ */
  var tete = '<header class="tete">' +
    '<a class="marque" href="#accueil" data-aller="accueil"><b>' + e(GEN ? cap(GENRE) + ' ' + aVille : NOM) + '</b><small>' + e(GEN ? (M.dans || '') : cap(GENRE) + ' ' + aVille) + '</small></a>' +
    '<nav class="menu" aria-label="Menu principal">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-aller="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    '<a class="bt plein tete-resa" href="#reserver" data-aller="reserver">Réserver</a>' +
    '<button type="button" class="bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button>' +
  '</header>';
  var menuTel = '<div id="menu-tel" class="menu-tel" hidden><nav aria-label="Menu">' +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="--i:' + i + '"><small>' + hm(heureDe(p.h)).replace(/ h 00$/, ' h') + '</small>' + e(p.nom) + '</a>'; }).join('') +
    (TEL ? '<a class="mt-tel" href="tel:' + e(TEL) + '" style="--i:6">' + e(TELTXT) + '</a>' : '') + '</nav></div>';
  var horloge = '<div class="horloge" aria-hidden="true"><b class="hz-h">' + hm(heureDe(0)) + '</b><span class="hz-m">' + momentDe(0) + ' ' + e(aVille) + '</span></div>';
  // l'ouverture (07/12) : le ciel au-dessus de la maison, le nom qui s'y compose lettre à lettre ; puis la caméra descend du ciel et se pose sur l'accueil
  var lettres = 0;
  var ouv = '<div class="ouv" aria-hidden="true"><div class="ouv-ciel"></div><div class="ouv-mots"><p class="ouv-nom">' +
    String(GEN ? VILLE : NOM).split(' ').map(function (m) {
      return '<span class="ouv-m">' + Array.prototype.map.call(m, function (c) { return '<span style="--l:' + (lettres++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ') + '</p><p class="ouv-genre">' + e(GEN ? cap(GENRE) : cap(GENRE) + ' ' + aVille) + '</p></div></div>';
  var passage = '<div class="passage" aria-hidden="true"><p class="pa-h"></p><p class="pa-n"></p></div>';
  var vis = '<div class="vis" role="dialog" aria-modal="true" aria-label="Photos" hidden><figure class="vis-ph"><img alt=""></figure>' +
    '<button type="button" class="vis-f" aria-label="Fermer">×</button><button type="button" class="vis-p" aria-label="Photo précédente">‹</button><button type="button" class="vis-s" aria-label="Photo suivante">›</button><p class="vis-n"></p></div>';

  D.body.innerHTML = (SANSBANDE ? '' : bande() + voletProprio()) +
    '<div id="scene" class="scene" aria-hidden="true"></div>' +
    '<div class="repli" aria-hidden="true"><img class="rp-ph" src="' + e(P_FACADE.s) + '" alt=""' + (P_FACADE.f ? ' style="filter:' + e(P_FACADE.f) + '"' : '') + '><div class="rp-ciel"></div></div>' +
    '<div class="voile-haut" aria-hidden="true"></div>' + tete + menuTel +
    '<main id="site">' + PAGES.map(function (p) {
      var c = { accueil: pageAccueil, chambres: pageChambres, table: pageTable, autour: pageAutour, pratique: pagePratique, reserver: pageReserver }[p.id]();
      return '<section class="page" id="p-' + p.id + '" data-page="' + p.id + '"' + (p.id === 'accueil' ? '' : ' hidden') + ' aria-label="' + e(p.nom) + '">' + c + '</section>';
    }).join('') + '</main>' + pied() + passage + vis + ouv;
  var OUV = $('.ouv'); if (OUV) OUV.style.setProperty('--n', Math.max(lettres, 1));
  if (SANSBANDE) H.classList.add('sansbande');
  D.title = M.titre || (NOM + ', ' + GENRE + ' ' + aVille);

  /* ============ défilement doux ============ */
  var lenis = null;
  if (W.Lenis && !CALME) lenis = new W.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
  var SY = W.scrollY || 0, VH = W.innerHeight;
  if (lenis) lenis.on('scroll', function (l) { SY = l.scroll; recit(); });
  else W.addEventListener('scroll', function () { SY = W.scrollY; recit(); }, { passive: true });
  function boucle(t) { if (lenis) lenis.raf(t); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  function allerHaut() { if (lenis) lenis.scrollTo(0, { immediate: true }); else W.scrollTo(0, 0); SY = 0; }

  /* ============ le récit : où en est-on dans la page ============ */
  var PAGE = 'accueil', CENTRES = [], MOM = [];
  function ajuster() {
    // les grands titres tiennent toujours dans leur largeur (aucun mot coupé, aucun débordement)
    $$('.titre, .bj-2').forEach(function (t) {
      t.style.fontSize = '';
      var f = parseFloat(getComputedStyle(t).fontSize), k = 0;
      while (t.scrollWidth > t.clientWidth + 1 && k++ < 30) { f *= 0.95; t.style.fontSize = f + 'px'; }
    });
  }
  // Accueil « b » : la carte couvre une partie de l'écran, la maison se cadre dans ce qui reste visible.
  // Ordinateur : à gauche de la carte (décalage optique, en fraction de largeur). Téléphone : au-dessus de la carte.
  var CADRE_B = null;
  function cadreB() {
    var c = $('#p-accueil .disp-b .hero'); CADRE_B = null;
    if (!c) return;
    var r = c.getBoundingClientRect(), vw = W.innerWidth, haut = r.top + SY;
    var bande = parseFloat(getComputedStyle(H).getPropertyValue('--bande')) || 0;
    if (vw >= VH) {
      var libre = Math.max(0.3, r.left / vw);
      var asp = vw / VH; // le champ s'élargit pour que la maison tienne dans la partie libre comme dans un écran ordinaire
      CADRE_B = { x: 0.5 - libre * 0.5, y: 0, z: Math.max(1, Math.min(1.6, asp / Math.max(libre * asp, 1.45))) };
    } else {
      var place = Math.max(0.2, (haut - bande - 70) / VH);
      CADRE_B = { x: 0, y: 0.5 - ((bande + 70) / VH + place * 0.5), z: Math.max(0.62, Math.min(1, place / 0.62)) };
    }
  }
  function mesurer() {
    VH = W.innerHeight; ajuster();
    MOM = $$('#p-' + PAGE + ' .moment');
    cadreB();
    CENTRES = MOM.map(function (m) {
      var r = m.getBoundingClientRect(), top = r.top + SY;
      var p = $('.panneau', m) || m, rp = p.getBoundingClientRect();
      return m.classList.contains('m-hero') ? top + VH * 0.5 : rp.top + SY + Math.min(rp.height, VH) * 0.5;
    });
    S.poses = MOM.map(function (m) { return m.getAttribute('data-pose'); });
    recit();
  }
  var nuitAvant = null, momAvant = -1, dernMin = '';
  var barreAvant = null;
  function recit() {
    var b = SY > 40; if (b !== barreAvant) { barreAvant = b; H.classList.toggle('barre', b); }
    if (!CENTRES.length) return;
    var y = SY + VH * 0.5, n = CENTRES.length, mf = 0;
    if (y <= CENTRES[0]) mf = 0;
    else if (y >= CENTRES[n - 1]) mf = n - 1;
    else for (var i = 0; i < n - 1; i++) if (y < CENTRES[i + 1]) { mf = i + (y - CENTRES[i]) / Math.max(1, CENTRES[i + 1] - CENTRES[i]); break; }
    S.mf = mf;
    var i0 = Math.floor(mf), t = mf - i0, i1 = Math.min(i0 + 1, n - 1);
    t = t < 0.12 ? 0 : t > 0.88 ? 1 : (function (x) { x = (x - 0.12) / 0.76; return x * x * (3 - 2 * x); })(t);
    var h0 = +MOM[i0].getAttribute('data-h'), h1 = +MOM[i1].getAttribute('data-h');
    S.h = h0 + (h1 - h0) * t;
    var dc = function (m) { return m.classList.contains('m-g') ? -1 : m.classList.contains('m-d') ? 1 : 0; };
    S.decal = dc(MOM[i0]) + (dc(MOM[i1]) - dc(MOM[i0])) * t;
    var cb = function (m, k, d) { return CADRE_B && m.classList.contains('disp-b') ? CADRE_B[k] : d; };
    S.decalF = cb(MOM[i0], 'x', 0) + (cb(MOM[i1], 'x', 0) - cb(MOM[i0], 'x', 0)) * t;
    S.leve = cb(MOM[i0], 'y', 0) + (cb(MOM[i1], 'y', 0) - cb(MOM[i0], 'y', 0)) * t;
    S.champ = cb(MOM[i0], 'z', 1) + (cb(MOM[i1], 'z', 1) - cb(MOM[i0], 'z', 1)) * t;
    var proche = Math.round(mf);
    if (proche !== momAvant) { momAvant = proche; MOM.forEach(function (m, k) { m.classList.toggle('actif', k === proche); }); }
    // les chambres s'allument une à une
    if (PAGE === 'chambres') {
      S.fenAuto = false;
      for (var c = 0; c < 6; c++) S.fen[c] = c < NBLOG ? Math.max(0, Math.min(1, (mf - c - 0.45) * 3)) : 0;
      if (choisieCh >= 0) S.fen[choisieCh] = 1;
      $$('.nom-ch').forEach(function (b, k) { b.classList.toggle('on', S.fen[k] > 0.5); });
    }
    if (!S.pret3d) heureAffichee(S.h);
  }
  function heureAffichee(h) {
    var nuit = h > 0.33 && h < 0.84;
    if (nuit !== nuitAvant) { nuitAvant = nuit; H.classList.toggle('nuit', nuit); }
    var ciel = h < 0.22 ? 'jour' : h < 0.33 ? 'soir' : h < 0.78 ? 'nuitc' : h < 0.88 ? 'aube' : 'matin';
    if (H.getAttribute('data-ciel') !== ciel) H.setAttribute('data-ciel', ciel);
    var txt = hm(heureDe(h));
    if (txt !== dernMin && $('.hz-h')) { dernMin = txt; $('.hz-h').textContent = txt; $('.hz-m').textContent = momentDe(h) + ' ' + aVille; }
  }
  // l'heure vue par la scène (elle glisse en douceur) pilote l'horloge et le jour ou la nuit des panneaux
  (function suivre() { if (S.pret3d && S.hVu != null) heureAffichee(S.hVu); setTimeout(suivre, 120); })();

  /* ============ apparitions ============ */
  var vigie = 'IntersectionObserver' in W && !CALME && !FIXE ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); vigie.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;
  function guetter(r) { $$('.panneau, .hero, .pied', r).forEach(function (el) { if (vigie) vigie.observe(el); else el.classList.add('vu'); }); }

  /* ============ pages et passage d'une page à l'autre ============ */
  var PASSAGE = $('.passage'), enCours = false;
  function montrer(id, ancre) {
    PAGE = id; S.page = id;
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (a) { if (a.closest('.menu, .menu-tel')) a.classList.toggle('ici', a.getAttribute('data-aller') === id); });
    S.fenAuto = id !== 'chambres';
    if (id !== 'reserver') { S.poseForcee = null; }
    if (id !== 'chambres' && id !== 'reserver') { choisieCh = -1; for (var c = 0; c < 6; c++) S.fen[c] = 0; }
    S.fenetresActives = id === 'chambres';
    guetter($('#p-' + id));
    allerHaut();
    mesurer();
    if (ancre) { var el = D.getElementById(ancre); if (el) setTimeout(function () { var y = el.getBoundingClientRect().top + SY - 90; if (lenis) lenis.scrollTo(y, { immediate: true }); else W.scrollTo(0, y); }, 60); }
  }
  function aller(id, ancre) {
    if (enCours) return;
    if (id === PAGE && !ancre) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    fermerMenu();
    var p = PAGES.filter(function (x) { return x.id === id; })[0] || PAGES[0];
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    if (CALME) { montrer(id, ancre); return; }
    enCours = true;
    $('.pa-h', PASSAGE).textContent = hm(heureDe(p.h));
    $('.pa-n', PASSAGE).textContent = p.nom;
    PASSAGE.classList.add('on');
    H.classList.add('passe');
    S.vitesse = 2.0;
    setTimeout(function () {
      montrer(id, ancre);
      setTimeout(function () { PASSAGE.classList.remove('on'); H.classList.remove('passe'); }, 900);
      setTimeout(function () { S.vitesse = 2.6; enCours = false; }, 1500);
    }, 420);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (!a) return;
    ev.preventDefault();
    var ch = a.getAttribute('data-choisir');
    if (ch != null) choisir(+ch);
    aller(a.getAttribute('data-aller'), a.getAttribute('data-ancre'));
  });

  /* ---------- menu du téléphone ---------- */
  var BM = $('.bt-menu'), MT = $('#menu-tel');
  function fermerMenu() { if (!MT.hidden) { MT.classList.remove('ouvert'); BM.setAttribute('aria-expanded', 'false'); setTimeout(function () { MT.hidden = true; }, 380); H.classList.remove('menu-ouvert'); BM.textContent = 'Menu'; } }
  BM.addEventListener('click', function () {
    if (MT.hidden) { MT.hidden = false; requestAnimationFrame(function () { MT.classList.add('ouvert'); }); BM.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); BM.textContent = 'Fermer'; }
    else { fermerMenu(); BM.textContent = 'Menu'; }
  });

  /* ============ les chambres : toucher une fenêtre ============ */
  var choisieCh = -1;
  function allerChambre(i) {
    var m = $('#p-chambres .moment[data-pose="ch-' + i + '"]');
    if (!m) return;
    var y = m.getBoundingClientRect().top + SY - VH * 0.12;
    if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else W.scrollTo({ top: y, behavior: 'smooth' });
  }
  $$('.nom-ch').forEach(function (b) { b.addEventListener('click', function () { allerChambre(+b.getAttribute('data-ch')); }); });
  S.surFenetre = function (i) {
    if (PAGE === 'chambres') allerChambre(i);
    else if (PAGE === 'reserver') choisir(i);
  };

  /* ============ le ciel de vos nuits ============ */
  function ciel(iso) {
    var p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2], 12);
    if (isNaN(d)) return;
    var s = soleilDu(d), s2 = soleilDu(new Date(d.getTime() + 864e5)), l = lune(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23));
    var nuitMs = s2.lever - s.coucher, hN = Math.floor(nuitMs / 36e5), mN = Math.round((nuitMs % 36e5) / 6e4);
    S.phase = l.ph;
    $('.ciel-res').innerHTML = '<p class="cr-date">' + cap(JOURS[d.getDay()]) + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + '</p>' +
      '<dl><div><dt>Coucher du soleil</dt><dd>' + hm(s.coucher) + '</dd></div><div><dt>Lever, le lendemain</dt><dd>' + hm(s2.lever) + '</dd></div>' +
      '<div><dt>La lune</dt><dd>' + cap(l.nom) + '<small>' + (l.ecl > 1 ? ' éclairée à ' + l.ecl + ' %' : '') + '</small></dd></div></dl>' +
      '<p class="petit">' + hN + ' h ' + String(mN).padStart(2, '0') + ' de nuit, ' + aVille + '. Calculé pour la maison, à la minute près.</p>';
  }
  $$('.ciel-choix .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.ciel-choix .chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $('.ciel-date').value = b.getAttribute('data-date'); ciel(b.getAttribute('data-date'));
    });
  });
  $('.ciel-date').addEventListener('change', function () { $$('.ciel-choix .chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); if (this.value) ciel(this.value); });
  ciel($('.ciel-date').value);

  /* ============ la demande ============ */
  var RES = { a: null, d: null, ad: 2, en: 0, ch: -1 };
  var vue = new Date(AUJ.getFullYear(), AUJ.getMonth(), 1);
  var deuxMois = function () { return W.innerWidth >= 1500 || (W.innerWidth >= 700 && W.innerWidth < 1100); };
  function jourIso(d) { return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
  function dessinerCal() {
    var auj = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
    var mois = deuxMois() ? [0, 1] : [0];
    $('.cal-mois').innerHTML = mois.map(function (k) {
      var m = new Date(vue.getFullYear(), vue.getMonth() + k, 1), dec = (m.getDay() + 6) % 7, nj = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      var cases = '';
      for (var i = 0; i < dec; i++) cases += '<span></span>';
      for (var j = 1; j <= nj; j++) {
        var d = new Date(m.getFullYear(), m.getMonth(), j), passe = d < auj, cl = [];
        if (RES.a && jourIso(d) === jourIso(RES.a)) cl.push('a');
        if (RES.d && jourIso(d) === jourIso(RES.d)) cl.push('d');
        if (RES.a && RES.d && d > RES.a && d < RES.d) cl.push('entre');
        cases += '<button type="button" class="' + cl.join(' ') + '" data-j="' + d.getTime() + '"' + (passe ? ' disabled' : '') + ' aria-label="' + j + ' ' + MOIS[d.getMonth()] + '">' + j + '</button>';
      }
      return '<div class="mois"><p class="m-nom">' + cap(MOIS[m.getMonth()]) + ' ' + m.getFullYear() + '</p><div class="jours"><i>lu</i><i>ma</i><i>me</i><i>je</i><i>ve</i><i>sa</i><i>di</i></div><div class="grille">' + cases + '</div></div>';
    }).join('');
    $('.cal-p').disabled = vue <= new Date(AUJ.getFullYear(), AUJ.getMonth(), 1);
  }
  $('.cal-mois').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-j]'); if (!b) return;
    var d = new Date(+b.getAttribute('data-j'));
    if (!RES.a || RES.d || d <= RES.a) { RES.a = d; RES.d = null; } else RES.d = d;
    dessinerCal(); resume();
  });
  $('.cal-p').addEventListener('click', function () { vue = new Date(vue.getFullYear(), vue.getMonth() - 1, 1); dessinerCal(); });
  $('.cal-s').addEventListener('click', function () { vue = new Date(vue.getFullYear(), vue.getMonth() + 1, 1); dessinerCal(); });
  $$('.compteur').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var k = c.getAttribute('data-k'); RES[k] = Math.max(k === 'ad' ? 1 : 0, Math.min(12, RES[k] + +b.getAttribute('data-d')));
      $('output', c).textContent = RES[k]; resume();
    });
  });
  function choisir(i) {
    RES.ch = i; choisieCh = i;
    $$('.choix-ch .chip').forEach(function (x) { x.setAttribute('aria-pressed', String(+x.getAttribute('data-ch') === i)); });
    for (var c = 0; c < 6; c++) S.fen[c] = c === i ? 1 : 0;
    S.fenAuto = i < 0;
    S.poseForcee = i >= 0 ? 'resa-ch-' + i : null;
    resume();
  }
  $$('.choix-ch .chip').forEach(function (b) { b.addEventListener('click', function () { choisir(+b.getAttribute('data-ch')); }); });
  $$('.f-prenom, .f-mot').forEach(function (x) { x.addEventListener('input', resume); });
  function dateTxt(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]; }
  function resume() {
    var n = RES.a && RES.d ? Math.round((RES.d - RES.a) / 864e5) : 0;
    var titre = RES.a && RES.d ? n + (n > 1 ? ' nuits' : ' nuit') + ' du ' + dateTxt(RES.a) + ' au ' + dateTxt(RES.d) : RES.a ? 'Arrivée le ' + dateTxt(RES.a) + ', choisissez le départ' : 'Choisissez vos dates';
    $('.r-titre').textContent = titre;
    var pers = RES.ad + (RES.ad > 1 ? ' adultes' : ' adulte') + (RES.en ? ' et ' + RES.en + (RES.en > 1 ? ' enfants' : ' enfant') : '');
    var pr = $('.f-prenom').value.trim(), mot = $('.f-mot').value.trim();
    var quoi = CH ? (RES.ch >= 0 ? 'la chambre « ' + LOGS[RES.ch] + ' »' : 'une chambre') : 'le gîte';
    var msg = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ', je voudrais réserver ' + quoi + (RES.a && RES.d ? ' du ' + dateTxt(RES.a) + ' au ' + dateTxt(RES.d) + ' (' + n + (n > 1 ? ' nuits' : ' nuit') + ')' : RES.a ? ' à partir du ' + dateTxt(RES.a) : '') + ', pour ' + pers + '. Est-ce possible ?' + (mot ? ' ' + mot : '') + ' Merci !' + (pr ? ' ' + pr : '');
    $('.r-msg').textContent = msg;
    var sms = $('.r-sms'), mail = $('.r-mail');
    if (sms) sms.href = 'sms:' + MOBILE_N + '?&body=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(msg);
  }
  dessinerCal(); resume();
  var largeurAvant = W.innerWidth;
  W.addEventListener('resize', function () { if ((W.innerWidth >= 1500) !== (largeurAvant >= 1500) || (W.innerWidth >= 700) !== (largeurAvant >= 700)) dessinerCal(); largeurAvant = W.innerWidth; clearTimeout(W.__rm); W.__rm = setTimeout(mesurer, 120); });

  /* ============ la galerie en rangs justifiés ============ */
  // Chaque rangée remplit toute la largeur ; une dernière rangée trop courte rejoint la précédente. De 1 à 30 photos, sans trou.
  function justifier() {
    $$('.galerie').forEach(function (g) {
      var L = g.clientWidth - 6; if (L < 50) return;
      var gap = 3, cible = L < 700 ? 118 : 196, plafond = cible * 1.9;
      var it = [].slice.call(g.children), rangs = [], r = [], somme = 0;
      it.forEach(function (b) {
        var q = +b.style.getPropertyValue('--r') || 1.5; r.push([b, q]); somme += q;
        if (somme * cible + gap * (r.length - 1) >= L) { rangs.push(r); r = []; somme = 0; }
      });
      if (r.length) {
        var q2 = r.reduce(function (a, x) { return a + x[1]; }, 0);
        if (rangs.length && q2 * cible < L * 0.62) rangs[rangs.length - 1] = rangs[rangs.length - 1].concat(r); else rangs.push(r);
      }
      rangs.forEach(function (rg) {
        var q3 = rg.reduce(function (a, x) { return a + x[1]; }, 0);
        var h = Math.min(plafond, (L - gap * (rg.length - 1)) / q3);
        rg.forEach(function (x, k) { x[0].style.height = h.toFixed(1) + 'px'; x[0].style.width = Math.floor(x[1] * h) + 'px'; x[0].style.flexGrow = k === rg.length - 1 && h < plafond ? 1 : 0; });
      });
    });
  }
  justifier();
  if ('ResizeObserver' in W) { var roG = new ResizeObserver(function () { clearTimeout(W.__jg); W.__jg = setTimeout(justifier, 60); }); $$('.galerie').forEach(function (g) { roG.observe(g); }); }

  /* ============ visionneuse ============ */
  var VIS = $('.vis'), visI = 0;
  function visMontrer(i) {
    visI = (i + P_GALERIE.length) % P_GALERIE.length; var p = P_GALERIE[visI];
    var im = $('img', VIS); im.src = p.s; im.style.filter = p.f || '';
    $('.vis-n', VIS).textContent = (visI + 1) + ' / ' + P_GALERIE.length + (p.illus ? ', photo d’illustration' : '');
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-vis]'); if (!b) return;
    visMontrer(+b.getAttribute('data-vis')); VIS.hidden = false; requestAnimationFrame(function () { VIS.classList.add('on'); }); if (lenis) lenis.stop(); $('.vis-f', VIS).focus();
  });
  function visFermer() { VIS.classList.remove('on'); setTimeout(function () { VIS.hidden = true; }, 300); if (lenis) lenis.start(); }
  $('.vis-f', VIS).addEventListener('click', visFermer);
  $('.vis-p', VIS).addEventListener('click', function () { visMontrer(visI - 1); });
  $('.vis-s', VIS).addEventListener('click', function () { visMontrer(visI + 1); });
  var tx = null;
  VIS.addEventListener('touchstart', function (ev) { tx = ev.touches[0].clientX; }, { passive: true });
  VIS.addEventListener('touchend', function (ev) { if (tx == null) return; var dx = ev.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) visMontrer(visI + (dx < 0 ? 1 : -1)); tx = null; });
  D.addEventListener('keydown', function (ev) {
    if (!VIS.hidden) { if (ev.key === 'Escape') visFermer(); if (ev.key === 'ArrowLeft') visMontrer(visI - 1); if (ev.key === 'ArrowRight') visMontrer(visI + 1); }
    else if (VP && !VP.hidden && ev.key === 'Escape') fermerCalc();
  });

  /* ============ la FAQ : chaque réponse glisse en douceur (10/12), jamais d'un coup ============ */
  $$('details').forEach(function (d) {
    var s = $('summary', d), anim = null;
    s.addEventListener('click', function (ev) {
      if (CALME || !d.animate) return;
      ev.preventDefault();
      var ouvrir = !d.open || d.classList.contains('ferme');
      var h0 = d.offsetHeight;
      if (anim) anim.cancel();
      d.style.overflow = 'hidden';
      if (ouvrir) { d.classList.remove('ferme'); d.open = true; }
      var h1 = ouvrir ? d.offsetHeight : s.offsetHeight + parseFloat(getComputedStyle(d).borderTopWidth);
      if (!ouvrir) d.classList.add('ferme');
      anim = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.25, .8, .25, 1)' });
      var p = $('p', d);
      if (p && ouvrir) p.animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 520, delay: 80, easing: 'ease-out', fill: 'backwards' });
      anim.onfinish = function () { anim = null; d.style.overflow = ''; if (!ouvrir) { d.open = false; d.classList.remove('ferme'); } mesurer(); };
    });
  });

  /* ============ le volet du propriétaire ============ */
  var VP = $('#volet-proprio');
  var affiches = {};
  function compter(el, v, fmt) {
    var k = el.className, de = affiches[k] || 0; affiches[k] = v;
    if (CALME || FIXE) { el.textContent = fmt(v); return; }
    var t0 = performance.now();
    (function pas(t) { var a = Math.min(1, (t - t0) / 500); a = 1 - Math.pow(1 - a, 3); el.textContent = fmt(de + (v - de) * a); if (a < 1) requestAnimationFrame(pas); })(t0);
  }
  function calc() {
    if (!VP) return;
    var prix = +$('.r-prix', VP).value, n = +$('.r-nuits', VP).value, dir = +$('.r-dir', VP).value / 100;
    $('.o-prix', VP).textContent = euros(prix); $('.o-nuits', VP).textContent = n + ' nuits'; $('.o-dir', VP).textContent = Math.round(dir * 100) + ' %';
    var on = PLATS.filter(function (p) { var c = $('.chip[data-k=' + p.k + ']', VP); return c && c.getAttribute('aria-pressed') === 'true'; });
    var part = n / Math.max(1, on.length), total = 0;
    var lignes = on.map(function (p) { var v = part * prix * p.t / 100; total += v; return '<li><span>' + e(p.n) + ' <small>' + e(p.d) + '</small></span><b>' + euros(v) + '</b></li>'; });
    var taux = total / Math.max(1, n * prix);
    $('.vp-detail', VP).innerHTML = (on.length > 1 ? '<li class="rep"><span>Nuits réparties à parts égales entre ' + on.length + ' plateformes</span></li>' : '') + lignes.join('');
    compter($('.c-com', VP), total, euros);
    var eq = total / prix; $('.c-eq', VP).textContent = (eq < 1 ? 'moins d’une nuit' : Math.round(eq) + (Math.round(eq) > 1 ? ' nuits' : ' nuit'));
    compter($('.c-nuit', VP), prix * taux, euros);
    compter($('.c-gain', VP), total * dir, euros);
  }
  function ouvrirCalc() { if (!VP) return; VP.hidden = false; requestAnimationFrame(function () { VP.classList.add('on'); }); H.classList.add('calc-ouvert'); if (lenis) lenis.stop(); S.pause = true; calc(); $$('.bande-bt').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); }); $('.vp-fermer', VP).focus(); }
  function fermerCalc() { VP.classList.remove('on'); H.classList.remove('calc-ouvert'); setTimeout(function () { VP.hidden = true; }, 420); if (lenis) lenis.start(); S.pause = false; $$('.bande-bt').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  if (VP) {
    $$('.ouvre-calc').forEach(function (b) { b.addEventListener('click', function () { VP.hidden ? ouvrirCalc() : fermerCalc(); }); });
    $('.vp-fermer', VP).addEventListener('click', fermerCalc);
    $$('.chip', VP).forEach(function (c) { c.addEventListener('click', function () { c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); calc(); }); });
    $$('input[type=range]', VP).forEach(function (r) { r.addEventListener('input', calc); });
  }

  /* ============ la scène 3D, ou la scène dessinée ============ */
  S.repli = function () { H.classList.add('sans3d'); S.pret3d = false; heureAffichee(S.h); };
  S.surPret = function () { H.classList.add('a3d'); };
  if (/[?&]sans3d/.test(Q) || location.protocol === 'file:') S.repli('demande');
  else {
    var sc = D.createElement('script'); sc.type = 'module'; sc.src = '../_commun/scene.js';
    sc.onerror = function () { S.repli('chargement'); };
    D.body.appendChild(sc);
    setTimeout(function () { if (!S.pret3d && !H.classList.contains('sans3d')) S.repli('lent'); }, 12000);
  }

  /* ============ départ : l'ouverture, puis la page demandée ============ */
  var depart = (location.hash || '#accueil').slice(1);
  montrer($('#p-' + depart) ? depart : 'accueil');
  if (/[?&]calcul/.test(Q)) setTimeout(ouvrirCalc, 300);
  W.addEventListener('hashchange', function () { var h = (location.hash || '#accueil').slice(1); if ($('#p-' + h) && h !== PAGE) aller(h); });
  function lancer() { mesurer(); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(lancer);
  setTimeout(lancer, 700); setTimeout(lancer, 2000);
  W.addEventListener('load', lancer);
  // l'ouverture : au moins 0,8 s, le temps que la scène donne sa première image (ou la photo de repli) ; au plus 2,5 s
  var ouvert = false, t0Ouv = performance.now();
  // ?lent=5 : l'ouverture au ralenti (captures image par image seulement)
  var LENT = +((/[?&]lent=([\d.]+)/.exec(Q) || [])[1]) || 1; S.lent = LENT;
  if (LENT > 1 && D.getAnimations) (function ralentir() { D.getAnimations().forEach(function (a) { if (a.playbackRate !== 1 / LENT) a.playbackRate = 1 / LENT; }); if (D.querySelector('.ouv')) requestAnimationFrame(ralentir); })();
  // le nom tient sur une ligne par mot, même long, même au téléphone
  function ajusterNom() {
    var nom = OUV && $('.ouv-nom', OUV); if (!nom) return;
    nom.style.fontSize = '';
    var dispo = innerWidth * 0.88, large = Math.max.apply(null, $$('.ouv-m', nom).map(function (m) { return m.offsetWidth; }));
    if (large > dispo) nom.style.fontSize = (parseFloat(getComputedStyle(nom).fontSize) * dispo / large) + 'px';
  }
  ajusterNom(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajusterNom);
  function ouvrir() {
    if (ouvert) return; ouvert = true;
    S.introGo = true; H.classList.add('ouv-part');
    // chaque mot du nom vole jusqu'à sa place dans le titre de l'accueil (mesurée là où il sera une fois posé), puis le titre prend le relais
    var mots = OUV ? $$('.ouv-m', OUV) : [], cibles = $$('.hero .titre .mot');
    if (mots.length && mots.length === cibles.length) {
      var hero = $('.hero'); hero.style.transition = 'none';
      H.classList.add('vol'); H.classList.remove('ouverture');
      var fsA = parseFloat(getComputedStyle(mots[0]).fontSize), fsB = parseFloat(getComputedStyle(cibles[0]).fontSize), k = fsB / fsA;
      var coul = getComputedStyle(cibles[0]).color;
      var rb = cibles.map(function (c) { return c.getBoundingClientRect(); });
      H.classList.add('ouverture'); void hero.offsetWidth; hero.style.transition = '';
      mots.forEach(function (m, i) {
        var a = m.getBoundingClientRect(), b = rb[i];
        m.style.transform = 'translate(' + (b.left - a.left - 0.02 * fsB).toFixed(1) + 'px,' + (b.top - a.top - 0.06 * fsB).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        m.style.color = coul; m.style.transitionDelay = (i * 45) + 'ms';
      });
    }
    setTimeout(function () { H.classList.remove('ouverture'); H.classList.add('entree'); }, 480 * LENT);
    setTimeout(function () { H.classList.remove('vol'); H.classList.add('pose'); }, (1300 + Math.max(0, mots.length - 1) * 45) * LENT);
    setTimeout(function () { if (OUV) OUV.remove(); H.classList.remove('ouv-part'); }, 1750 * LENT);
  }
  S.ouvrir = ouvrir;
  if (H.classList.contains('ouverture')) {
    var repliPret = false, im = $('.rp-ph');
    if (im) { if (im.complete) repliPret = true; else { im.onload = im.onerror = function () { repliPret = true; }; } }
    (function guette() {
      if (ouvert || /[?&]tenir/.test(Q)) return;
      var t = performance.now() - t0Ouv;
      var pret = S.pret3d || (H.classList.contains('sans3d') && repliPret);
      if ((t > 1000 * LENT && pret) || t > 2500 * LENT) ouvrir(); else setTimeout(guette, 50);
    })();
  } else { if (OUV) OUV.remove(); S.introGo = true; }
})();
