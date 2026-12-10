/* Famille « pizzerias--four-3d » (04/12/2026) : le site, écrit à partir de window.FICHE, autour de la scène 3D (four-scene.js).
   Cinq pages par ancre : #four (l'histoire d'une pizza au défilement), #pate, #carte (composer sa pizza en 3D, la commande),
   #salle ou #emporter ou #camion selon le type, #venir. Chaque bloc « temps » est un plan de la scène : le défilement fait avancer
   la caméra et la pizza (le pâton s'étale, la sauce tourne, les ingrédients tombent, la pelle l'enfourne, elle cuit, elle sort).
   Le feu du four suit les vrais horaires de la fiche. La commande part par SMS ou par appel depuis le téléphone du visiteur :
   rien n'est envoyé tout seul, aucun paiement, aucun prix inventé.
   À l'ouverture, la scène sert de chargement : le four s'allume dans le noir, puis la caméra recule jusqu'à l'accueil.
   ?sansbonjour saute ce chargement, ?image=N le fige à N ms (captures image par image). */
(function () {
  'use strict';
  var F = window.FICHE || {}, D = document, H = D.documentElement, B = D.body, Q = location.search;
  var calme = H.classList.contains('calme'), fixe = /[?&]fixe=1/.test(Q);
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nb(s) { return String(s).replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function sansAccent(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function lin(a, b, x) { return Math.max(0, Math.min(1, (x - a) / (b - a))); }

  var NOM = F.nom || 'Votre pizzeria', VILLE = F.ville || '', METIER = F.metier || 'Pizzeria', PRENOM = F.prenom || '';
  var TYPE = F.type || 'pizzeria', DISP = F.disposition || 'a';
  var PRESTA = F.prestations || [];
  function a_(p) { return PRESTA.indexOf(p) >= 0; }
  var BOIS = a_('four-a-bois');
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- téléphone, liens ---------------- */
  function chiffres(t) { return String(t || '').replace(/\D/g, ''); }
  function telFr(t) { var c = chiffres(t); return c.length === 10 ? c.replace(/(\d\d)(?=\d)/g, '$1 ') : t; }
  function intl(t) { var c = chiffres(t); return c.length === 10 && c[0] === '0' ? '+33' + c.slice(1) : c; }
  var TEL = F.mobile || F.fixe || '', MOBILE = F.mobile || '';
  function smsLien(corps) { return 'sms:' + intl(MOBILE) + '?&body=' + encodeURIComponent(corps); }
  function telLien() { return 'tel:' + intl(TEL); }

  /* ---------------- les photos : celles du commerce d'abord ---------------- */
  var PH = F.ph || {}, PRO = (F.photos || []).slice(), proI = 0;
  function photo(cle, petit) {
    var k = PH[cle];
    if (!k) return null;
    return { src: '../_commun/photos/' + k + (petit || innerWidth < 700 ? '-800' : '') + '.webp', pro: false };
  }
  function photoPro(cle, petit) {
    if (proI < PRO.length) { var p = PRO[proI++]; return { src: p.f, pro: true, l: p.l, h: p.h }; }
    return photo(cle, petit);
  }
  function fig(p, cls, alt, legende) {
    if (!p) return '';
    return '<figure class="ph ' + (cls || '') + (p.pro ? ' pro' : '') + '"><img src="' + e(p.src) + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async">' +
      (legende ? '<figcaption>' + legende + '</figcaption>' : '') + (p.pro ? '' : '<small class="illus">Photo d’illustration</small>') + '</figure>';
  }

  /* ---------------- les horaires (heure de Paris) ---------------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  var HOR = F.horaires || null;
  function creneaux(t) {
    var r = [], re = /(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:à|-|a)\s*(\d{1,2})\s*[h:]?\s*(\d{2})?/g, m;
    while ((m = re.exec(t || ''))) { var d = +m[1] * 60 + (+m[2] || 0), f = +m[3] * 60 + (+m[4] || 0); if (f <= d) f += 1440; r.push([d, f]); }
    return r;
  }
  function hm(min) { min = ((min % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  var MAINTENANT = (function () {
    var m = /[?&]date=([0-9T:\-]+)/.exec(Q);
    if (m) { var d = new Date(m[1]); if (!isNaN(d)) return d; }
    try { var p = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' })); if (!isNaN(p)) return p; } catch (x) {}
    return new Date();
  })();
  var JOUR = MAINTENANT.getDay(), MIN = MAINTENANT.getHours() * 60 + MAINTENANT.getMinutes();
  function horaireDu(j) { return HOR ? (HOR[JOURS[j]] || '') : null; }
  var EMPL = (F.emplacements || []).filter(function (x) { return x && x.jour; });
  function emplDu(j) { return EMPL.filter(function (x) { return String(x.jour).toLowerCase() === JOURS[j]; }); }
  function statut() {
    if (!HOR) return null;
    var cr = creneaux(horaireDu(JOUR));
    for (var i = 0; i < cr.length; i++) {
      if (MIN >= cr[i][0] && MIN < cr[i][1]) return { ouvert: true, titre: 'Le four est allumé', sous: 'Ouvert en ce moment, jusqu’à ' + hm(cr[i][1]) };
      if (MIN < cr[i][0]) return { ouvert: false, titre: 'Le four chauffe', sous: (cr[i][0] >= 1020 ? 'On ouvre ce soir à ' : 'On ouvre aujourd’hui à ') + hm(cr[i][0]) };
    }
    for (var k = 1; k <= 7; k++) {
      var j = (JOUR + k) % 7, c = creneaux(horaireDu(j));
      if (c.length) return { ouvert: false, titre: 'Le four se repose', sous: 'On rallume ' + (k === 1 ? 'demain' : JOURS[j]) + ' à ' + hm(c[0][0]) };
    }
    return null;
  }
  var ST = statut();
  var FEU_REEL = ST ? (ST.ouvert ? 1 : ST.titre === 'Le four chauffe' ? 0.75 : 0.32) : 1;

  /* ---------------- la carte ---------------- */
  var CARTE = F.carte || null, VRAIE = !!(CARTE && CARTE.pizzas && CARTE.pizzas.length);
  var EXEMPLES = [
    { nom: 'Margherita', base: 'tomate', ingredients: 'Tomate, mozzarella, basilic, huile d’olive' },
    { nom: 'Regina', base: 'tomate', ingredients: 'Tomate, mozzarella, jambon, champignons' },
    { nom: 'Diavola', base: 'tomate', ingredients: 'Tomate, mozzarella, salami piquant' },
    { nom: 'Végétarienne', base: 'tomate', ingredients: 'Tomate, mozzarella, poivrons, oignons rouges, champignons, olives' },
    { nom: 'Napolitaine', base: 'tomate', ingredients: 'Tomate, mozzarella, anchois, câpres, olives' },
    { nom: 'Quatre fromages', base: 'creme', ingredients: 'Crème, mozzarella, gorgonzola, chèvre, parmesan' },
    { nom: 'Bianca', base: 'huile', ingredients: 'Huile d’olive, mozzarella, roquette' },
    { nom: 'Montagnarde', base: 'creme', ingredients: 'Crème, mozzarella, jambon, oignons, champignons' }
  ];
  var PIZZAS = (VRAIE ? CARTE.pizzas : EXEMPLES).map(function (p, i) { return { id: 'p' + i, nom: p.nom, base: p.base === 'creme' ? 'creme' : (p.base === 'huile' || /^huile/i.test(p.ingredients || '') ? 'huile' : 'tomate'), ingredients: p.ingredients || '', prix: VRAIE ? (p.prix || '') : '', ex: !VRAIE }; });
  var TAILLES = (CARTE && CARTE.tailles) || [];
  var ING = [['mozzarella', 'Mozzarella'], ['basilic', 'Basilic'], ['champignons', 'Champignons'], ['jambon', 'Jambon'], ['salami', 'Salami piquant'], ['olives', 'Olives'], ['poivrons', 'Poivrons'], ['oignons', 'Oignons rouges']];
  var NOMS_ING = {}; ING.forEach(function (x) { NOMS_ING[x[0]] = x[1]; });
  var BASES = [['tomate', 'Tomate'], ['creme', 'Crème'], ['huile', 'Huile d’olive']];
  var NOMS_BASE = { tomate: 'base tomate', creme: 'base crème', huile: 'base huile d’olive' };
  function compoDe(p) {
    var t = sansAccent(p.ingredients), l = [];
    var cles = { mozzarella: /mozza|burrata|fromage|fior/, basilic: /basilic/, champignons: /champignon/, jambon: /jambon/, salami: /salami|chorizo|pepperoni|spianata|piquant/, olives: /olive(?! d)|olives/, poivrons: /poivron/, oignons: /oignon/ };
    for (var k in cles) if (cles[k].test(t)) l.push(k);
    if (/huile d olive/.test(t) && l.indexOf('olives') >= 0 && !/olives/.test(t)) l.splice(l.indexOf('olives'), 1);
    if (!l.length) l = ['mozzarella'];
    return { base: p.base, liste: l };
  }

  /* ---------------- les pages ---------------- */
  var P4 = TYPE === 'camion' ? ['camion', 'Le camion'] : TYPE === 'emporter' ? ['emporter', a_('livraison') ? 'Emporter, livrer' : 'À emporter'] : ['salle', 'La salle'];
  var PAGES = [['four', 'Le four'], ['pate', 'La pâte'], ['carte', 'La carte'], P4, ['venir', TYPE === 'camion' ? 'Contact' : 'Venir']];
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });
  var COTE = DISP === 'b' ? 'd' : 'g', AUTRE = COTE === 'g' ? 'd' : 'g';

  function titre(t, cls, balise) {
    balise = balise || 'h2';
    return '<' + balise + ' class="ti ' + (cls || '') + '">' + nb(t).split(' ').map(function (m, i) { return '<span class="mo"><span style="--i:' + i + '">' + m + '</span></span>'; }).join(' ') + '</' + balise + '>';
  }
  function eti(t) { return '<p class="eti">' + t + '</p>'; }
  function bt(lien, txt, cls, attrs) { return '<a class="bt ' + (cls || '') + '" href="' + e(lien) + '"' + (attrs || '') + '>' + txt + '</a>'; }
  function lienP(id, txt, cls) { return '<a class="' + (cls || 'bt') + '" href="#' + id + '" data-p="' + id + '">' + txt + '</a>'; }
  function appeler(cls) { return TEL ? bt(telLien(), 'Appeler le ' + e(telFr(TEL)), cls || 'bt-l') : '<span class="bt bt-l bt-ici">' + ici('Ici, votre numéro') + '</span>'; }
  function pastille() {
    if (TYPE === 'camion') {
      var a = emplDu(JOUR);
      return '<p class="pastille' + (a.length ? ' on' : '') + '"><i></i><span>' + (a.length ? 'Aujourd’hui : ' + e(a[0].lieu || '') + (a[0].ville ? ', ' + e(a[0].ville) : '') + (a[0].heures ? ', ' + e(a[0].heures) : '') : 'Aujourd’hui, ' + ici('ici, la place du ' + JOURS[JOUR])) + '</span></p>';
    }
    if (!ST) return '<p class="pastille"><i></i><span>' + ici('Ici, vos horaires du jour') + '</span></p>';
    return '<p class="pastille' + (ST.ouvert ? ' on' : '') + '"><i></i><span><b>' + ST.titre + '.</b> ' + ST.sous + '</span></p>';
  }
  function temps(plan, cote, contenu, cls) {
    return '<section class="temps ' + (cls || '') + '" data-plan="' + plan + '"><div class="panneau ' + cote + '">' + contenu + '</div></section>';
  }

  /* ================= la page Le four (accueil) ================= */
  var metierAff = maj(METIER) + (VILLE ? ' à ' + VILLE : '');
  function pFour() {
    var phrase = (TYPE === 'camion' ? 'Un camion, un four, et chaque soir sa place.' :
      TYPE === 'emporter' ? 'Vous choisissez, elle part au four, et vous la récupérez encore brûlante' + (a_('livraison') ? ', ou elle vient jusqu’à vous.' : '.') :
        'Une pâte qui a pris son temps, un four qui chauffe fort, et une table qui vous attend' + (a_('emporter') ? ', ou une boîte pour l’emporter.' : '.'));
    var h = '';
    var hero = '<p class="sur">' + e(metierAff) + '</p>' +
      '<h1 class="nom" aria-label="' + e(NOM) + '">' + NOM.split(' ').map(function (m, i) { return '<span class="mo"><span style="--i:' + i + '">' + e(m) + '</span></span>'; }).join(' ') + '</h1>' +
      '<p class="chapo">' + nb(e(phrase)) + '</p>' + pastille() +
      '<div class="bts">' + lienP('carte', 'Composer ma pizza', 'bt bt-p') + appeler() + '</div>';
    h += '<section class="temps heros disp-' + DISP + '" data-plan="arrivee"><div class="panneau ' + (DISP === 'c' ? 'bas' : COTE) + '">' + hero + '</div><p class="indice" aria-hidden="true"><span>Faites défiler</span> : une pizza se fait sous vos yeux</p></section>';
    h += temps('etaler', AUTRE, eti('Le pâton, du bout des doigts') + titre('On l’étale à la main.') +
      '<p>' + nb('Pas de rouleau : on pousse l’air du centre vers le bord pour garder un bord gonflé. Le plan de travail est fariné, le geste prend moins d’une minute.') + '</p>' +
      '<p class="mono">' + (a_('pate-maison') ? 'Pâte faite ici, chaque jour' : ici('Ici, le temps de repos de votre pâte')) + '</p>', 'long');
    h += temps('sauce', COTE, eti('Une louche, une spirale') + titre('La sauce tourne.') +
      '<p>' + nb('Du centre vers le bord, la louche dessine une spirale et s’arrête avant le bord : c’est lui qui va gonfler et dorer.') + '</p>', 'long');
    h += temps('garnir', AUTRE, eti('Ce qui tombe dessus') + titre('Les ingrédients, à la main.') +
      '<p>' + nb('Mozzarella déchirée, feuilles de basilic, un filet d’huile d’olive. Sur la carte, chaque pizza a sa recette ; ici, vous pouvez composer la vôtre.') + '</p>' +
      '<div class="bts">' + lienP('carte', 'Composer la mienne', 'bt bt-p') + '</div>', 'long');
    h += temps('enfourner', COTE, eti('La pelle en bois') + titre('Elle glisse dans le four.') +
      '<p>' + nb('Un coup de poignet et la pizza quitte la pelle pour la sole, la pierre brûlante du four, tout près du feu.') + '</p>' +
      '<p class="mono">' + (BOIS ? 'Four à bois' : 'Le four') + ' · sole entre 400 et 450 °C</p>', 'long');
    h += temps('cuire', AUTRE, eti('Une à deux minutes') + titre('La croûte gonfle et dore.') +
      '<p>' + nb('La flamme lèche la voûte et renvoie la chaleur sur le dessus ; on tourne la pizza pour qu’elle dore partout. Le bord se tache de noir par endroits : c’est le goût du four.') + '</p>', 'long');
    h += temps('sortir', COTE, eti('Sur la planche') + titre('Et la voilà.') +
      '<p>' + nb(TYPE === 'pizzeria' ? 'Elle arrive à table encore fumante, ou dans sa boîte si vous l’emportez.' : TYPE === 'camion' ? 'Elle passe de la pelle à la boîte, et de la boîte à vos mains, devant le camion.' : 'Elle passe de la pelle à la boîte, et de la boîte à vos mains.') + '</p>' +
      '<div class="bts">' + lienP('carte', 'Voir la carte et commander', 'bt bt-p') + appeler() + '</div>', 'long fin');
    h += bandeMaison() + bandeAujourdhui() + bandeService() + bandeMur() + bandeAppel();
    return h;
  }
  function bandeMaison() {
    var ph = [photoPro('maison-1'), photoPro('maison-2', true), photoPro('maison-3', true)];
    var mots = F.description ? '« ' + e(F.description) + ' »' : nb('Ici, une pizza ne sort pas d’un congélateur. La pâte se prépare à l’avance, le four chauffe avant l’ouverture, et chaque pizza passe par les mêmes mains, du pâton à la planche.');
    return '<section class="bande maison"><div class="b-in">' +
      '<div class="m-txt">' + eti('La maison') + '<p class="grand">' + mots + '</p>' +
      (PRENOM ? '<p class="signe">' + e(PRENOM) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</p>' : F.creation ? '<p class="signe">Depuis ' + e(F.creation) + '</p>' : '') + '</div>' +
      '<div class="m-ph">' + fig(ph[0], 'p0', 'La pizzeria') + fig(ph[1], 'p1', 'Le four') + fig(ph[2], 'p2', 'Une pizza') + '</div></div></section>';
  }
  function bandeAujourdhui() {
    var corps;
    if (TYPE === 'camion') {
      var a = emplDu(JOUR);
      corps = '<p class="enorme">' + (a.length ? e(a[0].lieu || '') + (a[0].ville ? '<small>' + e(a[0].ville) + (a[0].heures ? ', ' + e(a[0].heures) : '') + '</small>' : '') : ici('Ici, la place du ' + JOURS[JOUR])) + '</p>' +
        '<p>' + nb('Le camion change de place selon les jours : toute la semaine est sur la page du camion.') + '</p>' + lienP('camion', 'La semaine du camion', 'bt bt-l');
    } else if (ST) {
      corps = '<p class="enorme ' + (ST.ouvert ? 'chaud' : '') + '">' + ST.titre + '<small>' + ST.sous + '</small></p>' +
        '<p class="mono">Aujourd’hui, ' + JOURS[JOUR] + ' : ' + (horaireDu(JOUR) ? e(horaireDu(JOUR)) : 'fermé') + '</p>' + lienP('venir', 'Tous les horaires', 'bt bt-l');
    } else {
      corps = '<p class="enorme">' + ici('Ici, vos horaires') + '</p><p>' + nb('Le site dira tout seul, à chaque visite, si le four est allumé en ce moment, et quand il se rallume.') + '</p>';
    }
    return '<section class="bande auj"><div class="b-in">' + eti('Aujourd’hui, ' + JOURS[JOUR] + ' ' + MAINTENANT.getDate() + ' ' + MOIS[MAINTENANT.getMonth()]) + corps + '</div></section>';
  }
  function bandeService() {
    var L = [];
    if (TYPE === 'pizzeria' || a_('sur-place')) L.push(['À table', 'On vous installe, elle arrive du four à votre assiette.', P4[0] === 'salle' ? 'salle' : 'venir', 'Réserver une table', 'sv-table']);
    if (TYPE !== 'camion' && (TYPE === 'emporter' || a_('emporter') || !PRESTA.length)) L.push(['À emporter', 'Vous commandez par message ou par téléphone, vous passez la prendre encore chaude.', 'carte', 'Commander', 'sv-emporter']);
    if (a_('livraison')) L.push(['En livraison', 'Elle vient jusqu’à chez vous' + (F.communes && F.communes.length ? ', à ' + F.communes.slice(0, 3).join(', ') + (F.communes.length > 3 ? ' et autour' : '') : '') + '.', P4[0] === 'emporter' ? 'emporter' : 'carte', 'Les communes livrées', 'sv-livraison']);
    if (TYPE === 'camion') { L.push(['Au camion', 'Chaque soir sa place : vous commandez, vous attendez quelques minutes devant le four.', 'camion', 'Où est le camion', 'sv-camion']); L.push(['Chez vous', 'Un anniversaire, une fête de village, un mariage : le camion peut venir avec son four.', 'camion', 'Demander le camion', 'sv-fete']); }
    else if (a_('evenements')) L.push(['Pour vos fêtes', 'Anniversaires, repas d’équipe, grandes tablées : on en parle.', 'venir', 'En parler', 'sv-fete']);
    if (L.length < 2) L.push(['Au téléphone', 'Vous appelez, vous dites ce que vous voulez, on vous dit quand passer.', 'venir', 'Les coordonnées', 'sv-emporter']);
    return '<section class="bande service"><div class="b-in">' + eti('Comment on vous sert') +
      '<ul class="lignes">' + L.map(function (x, i) { var p = photo(x[4], true); return '<li style="--i:' + i + '"><a href="#' + x[2] + '" data-p="' + x[2] + '"><span class="l-nom">' + x[0] + '</span><span class="l-txt">' + nb(x[1]) + '</span><span class="l-bt">' + x[3] + ' <i aria-hidden="true">→</i></span>' + (p ? '<img class="l-ph" src="' + p.src + '" alt="" loading="lazy">' : '') + '</a></li>'; }).join('') + '</ul></div></section>';
  }
  function bandeMur() {
    var lst = [], i;
    for (i = 0; i < 7; i++) { var p = photoPro('mur-' + i, true); if (p) lst.push(p); }
    var illus = lst.some(function (p) { return !p.pro; });
    return '<section class="bande mur"><div class="b-in">' + eti('Chez ' + e(NOM)) + titre('Ça se passe ici.') +
      '<div class="mur-g">' + lst.map(function (p, k) { return fig(p, 'g' + k, 'Photo de la pizzeria'); }).join('') + '</div>' +
      (illus ? '<p class="note">Photos d’illustration, à remplacer par les vôtres.</p>' : '') + '</div></section>';
  }
  function bandeAppel() {
    return '<section class="bande appel"><div class="b-in">' + titre(TYPE === 'pizzeria' ? 'Une table, une boîte, ou les deux ?' : 'Une envie de pizza ce soir ?', 'gros') +
      '<div class="bts">' + lienP('carte', 'Composer ma commande', 'bt bt-p') + appeler('bt-c') + '</div></div></section>';
  }

  /* ================= La pâte ================= */
  function pPate() {
    var h = '';
    h += temps('caisse', COTE, eti('Avant tout, du temps') + titre('La pâte se repose.') +
      '<p>' + nb('Farine, eau, sel, un peu de levure. Pétrie, coupée en pâtons, elle se repose ensuite des heures, souvent une ou deux nuits au frais : c’est ce temps qui la rend légère et parfumée.') + '</p>' +
      '<p class="mono">' + ici('Ici, votre temps de repos : 24 h, 48 h, 72 h…') + '</p>', 'long');
    h += temps('patons', AUTRE, eti('Les pâtons') + titre('Ils lèvent dans leur caisse.') +
      '<p>' + nb('Chaque boule fera une pizza. Quand elles se touchent et deviennent souples, elles sont prêtes à être étalées.') + '</p>' +
      (a_('pate-maison') ? '<p class="mono">Pâte faite ici, chaque jour</p>' : ''), 'long fin');
    var prods = [['prod-tomate', 'La tomate', 'Une sauce simple : des tomates mûres, du sel, parfois un peu d’huile. Elle ne cuit qu’une fois, dans le four.', 'Ici, l’origine de vos tomates'],
      ['prod-moz', 'La mozzarella', 'Fondante sans rendre d’eau : elle se pose en morceaux déchirés, juste avant la cuisson.', 'Ici, votre fromager'],
      ['prod-basilic', 'Le basilic, l’huile', 'Quelques feuilles et un filet d’huile d’olive, avant ou à la sortie du four.', 'Ici, votre huile d’olive'],
      ['prod-farine', 'La farine', 'Le cœur de la pâte : une farine choisie pour supporter un long repos et une cuisson très chaude.', 'Ici, votre moulin ou votre farine']];
    h += '<section class="bande produits"><div class="b-in">' + eti('Ce qui va dessus') + titre('Peu de choses, mais les bonnes.') +
      '<div class="prods">' + prods.map(function (x, i) { return '<article class="prod" style="--i:' + i + '">' + fig(photo(x[0], true), 'pr-ph', x[1]) + '<div><h3>' + x[1] + '</h3><p>' + nb(x[2]) + '</p><p class="mono">' + ici(x[3]) + '</p></div></article>'; }).join('') + '</div></div></section>';
    var faq = [['Faut-il commander à l’avance ?', TYPE === 'pizzeria' ? 'Pour emporter, un message un peu avant suffit souvent ; le soir des grandes affluences, mieux vaut s’y prendre tôt.' : 'Un message un peu avant l’heure suffit souvent ; les soirs chargés, mieux vaut s’y prendre tôt.'],
      ['La pâte est-elle faite ici ?', a_('pate-maison') ? 'Oui, chaque jour.' : ici('Ici, votre réponse')],
      ['Peut-on enlever ou changer un ingrédient ?', 'Dites-le dans votre message : on vous répond si c’est possible.'],
      ['Sans gluten, sans lactose ?', ici('Ici, votre réponse (ce que vous proposez, ou pas)')],
      ['Comment réchauffer une pizza à emporter ?', 'Quelques minutes dans un four bien chaud, directement sur la grille : la pâte reste croustillante.']];
    h += '<section class="bande faq"><div class="b-in">' + eti('Les questions') + titre('On nous demande souvent.') +
      '<div class="qr">' + faq.map(function (q) { return '<details><summary>' + nb(q[0]) + '</summary><p>' + (q[1].indexOf('<span') === 0 ? q[1] : nb(q[1])) + '</p></details>'; }).join('') + '</div></div></section>';
    h += bandeAppel();
    return h;
  }

  /* ================= La carte : composer, la carte, la commande ================= */
  var maCompo = { base: 'tomate', liste: ['mozzarella', 'basilic'] };
  function pCarte() {
    var h = '';
    var bases = '<div class="choix" role="radiogroup" aria-label="La base" id="c-base">' + BASES.map(function (b) { return '<button type="button" role="radio" aria-checked="' + (b[0] === 'tomate') + '" data-base="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>';
    var ings = '<div class="choix ing" role="group" aria-label="Les ingrédients" id="c-ing">' + ING.map(function (x) { return '<button type="button" aria-pressed="' + (maCompo.liste.indexOf(x[0]) >= 0) + '" data-ing="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += temps('composer', COTE, eti('Votre pizza') + titre('Composez la vôtre.') +
      '<p class="q">La base</p>' + bases + '<p class="q">Ce qui tombe dessus</p>' + ings +
      '<p class="lecture" id="c-lecture"></p>' +
      '<div class="bts"><button type="button" class="bt bt-p" id="c-ajout">Ajouter à ma commande</button><a class="bt bt-l" href="#c-four" data-ancre="c-four">La voir cuire</a></div>' +
      '<p class="note">Ingrédients d’exemple : ' + ici('votre carte ici') + '</p>', 'compo');
    h += '<div id="c-four"></div>' + temps('cuire-c', AUTRE, eti('Au four') + titre('Elle cuit.') + '<p>' + nb('Faites défiler : la pelle l’enfourne, la croûte gonfle, le fromage fond.') + '</p>', 'long');
    h += temps('sortir-c', COTE, eti('Sur la planche') + titre('Elle est à vous.') + '<div class="bts"><button type="button" class="bt bt-p" data-ajout-compo>Ajouter à ma commande</button></div>', 'long fin');
    // la carte
    var rub = [['tomate', 'Base tomate', 'Les rouges'], ['creme', 'Base crème', 'Les blanches'], ['huile', 'Huile d’olive', 'Sans sauce']];
    h += '<section class="bande carte-l" id="la-carte"><div class="b-in">' + eti(VRAIE ? 'Au menu' : 'En exemple') + titre(VRAIE ? 'Ce qui sort du four.' : 'Votre carte ici.') +
      (VRAIE ? '' : '<p class="note">' + nb('Des classiques pour l’exemple : vos pizzas, vos noms et vos prix les remplacent.') + '</p>') +
      rub.map(function (r) {
        var lst = PIZZAS.filter(function (p) { return p.base === r[0]; });
        if (!lst.length) return '';
        return '<div class="rub"><h3 class="rub-t">' + r[1] + '<em>' + r[2] + '</em></h3><ul>' + lst.map(function (p) {
          return '<li data-id="' + p.id + '"><div class="pz"><span class="pz-nom">' + e(p.nom) + (p.ex ? '<small class="ex">exemple</small>' : '') + '</span><span class="pz-ing">' + e(p.ingredients) + '</span></div>' +
            '<span class="pz-prix">' + (p.prix ? e(p.prix) + ' €' : ici('prix')) + '</span>' +
            '<span class="pz-bts"><button type="button" class="mini" data-voir="' + p.id + '">La voir</button><button type="button" class="mini plein" data-ajout="' + p.id + '">Ajouter <b class="cpt" data-cpt="' + p.id + '"></b></button></span></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div></section>';
    h += bandeCommande();
    return h;
  }
  var MODES = (function () {
    var m = [];
    if (TYPE === 'camion') m.push(['camion', 'Au camion']);
    if (TYPE !== 'camion' && (TYPE === 'emporter' || a_('emporter') || !PRESTA.length)) m.push(['emporter', 'À emporter']);
    if (a_('livraison')) m.push(['livraison', 'En livraison']);
    if (TYPE === 'pizzeria' || a_('sur-place')) m.push(['place', 'Sur place']);
    if (!m.length) m.push(['emporter', 'À emporter']);
    return m;
  })();
  function heures() {
    var l = ['Dès que possible'], cr;
    if (TYPE === 'camion') { emplDu(JOUR).forEach(function (x) { creneaux(x.heures).forEach(function (c) { for (var m = Math.max(c[0], Math.ceil((MIN + 20) / 15) * 15); m <= c[1] - 15 && l.length < 8; m += 30) l.push('Vers ' + hm(m)); }); }); return l.length > 1 ? l : ['Dès que possible', 'Pour ce soir', 'Pour demain soir']; }
    if (!HOR) return ['Dès que possible', 'Pour ce soir', 'Pour demain soir'];
    cr = creneaux(horaireDu(JOUR));
    cr.forEach(function (c) { for (var m = Math.max(c[0] + 15, Math.ceil((MIN + 20) / 15) * 15); m <= c[1] - 15 && l.length < 9; m += 15) l.push('Vers ' + hm(m)); });
    if (l.length === 1) l = ['Pour demain', 'Pour le prochain service'];
    return l;
  }
  function bandeCommande() {
    return '<section class="bande commande" id="commande"><div class="b-in">' +
      '<div class="co-g">' + eti('Votre commande') + titre('Elle part de votre téléphone.') +
      '<ul class="co-l" id="co-l"></ul>' +
      (MODES.length > 1 ? '<p class="q">Comment</p><div class="choix" role="radiogroup" aria-label="Comment" id="co-mode">' + MODES.map(function (m, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' : '') +
      '<label class="champ"><span class="q">Pour quelle heure</span><select id="co-h">' + heures().map(function (h) { return '<option>' + e(h) + '</option>'; }).join('') + '</select></label>' +
      '<label class="champ"><span class="q">Votre prénom</span><input id="co-p" type="text" autocomplete="given-name" placeholder="Votre prénom"></label>' +
      '<label class="champ" id="co-adr-l" hidden><span class="q">L’adresse de livraison</span><input id="co-adr" type="text" autocomplete="street-address" placeholder="Numéro, rue, commune"></label>' +
      '</div><div class="co-d"><div class="bulle-c"><p class="b-t">' + (MOBILE ? 'Le message qui partira de votre téléphone' : 'Ce que vous direz au téléphone') + '</p>' +
      '<p class="b-a">À : ' + e(NOM) + (TEL ? ', ' + e(telFr(MOBILE || TEL)) : '') + '</p><div class="bulle" id="co-msg" aria-live="polite"></div>' +
      '<div class="bts">' + (MOBILE ? '<a class="bt bt-p" id="co-sms" href="#">Envoyer par SMS</a>' : '') + appeler() + '</div>' +
      '<p class="note">' + nb('Rien ne part tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même. Aucun paiement en ligne.') + '</p></div></div></div></section>';
  }

  /* ================= La salle / À emporter / Le camion ================= */
  function pSalle() {
    var h = temps('salle', COTE, eti('Sur place') + titre('Asseyez-vous près du four.') +
      '<p>' + nb('D’ici, on voit le feu, la pelle qui entre et sort, et les pizzas qui passent du four aux tables.') + '</p>' +
      (a_('terrasse') ? '<p class="mono">Une terrasse aux beaux jours</p>' : '') +
      '<div class="bts"><a class="bt bt-p" href="#resa" data-ancre="resa">Réserver une table</a></div>', 'long fin');
    var ph = [photoPro('salle-1'), photoPro('salle-2', true), photoPro('salle-3', true), photoPro('salle-4', true)];
    h += '<section class="bande salle-ph"><div class="b-in"><div class="sp-g">' + ph.map(function (p, i) { return fig(p, 's' + i, 'La salle'); }).join('') + '</div></div></section>';
    var nbs = [1, 2, 3, 4, 5, 6, 7, 8];
    var J = [];
    for (var k = 0; k < 8; k++) {
      var d = new Date(MAINTENANT.getTime() + k * 864e5), j = d.getDay(), ferme = HOR ? !creneaux(horaireDu(j)).length : false;
      if (k === 0 && HOR && !ferme) ferme = !creneaux(horaireDu(j)).some(function (c) { return c[1] - 30 > MIN; });
      J.push({ k: k, j: j, d: d, ferme: ferme, nom: k === 0 ? 'Aujourd’hui' : k === 1 ? 'Demain' : maj(JOURS[j]) });
    }
    h += '<section class="bande resa" id="resa"><div class="b-in"><div class="co-g">' + eti('Réserver') + titre('Combien serez-vous ?') +
      '<div class="nbs" role="radiogroup" aria-label="Nombre de personnes" id="re-n">' + nbs.map(function (n) { return '<button type="button" role="radio" aria-checked="' + (n === 2) + '" data-v="' + n + '">' + n + '</button>'; }).join('') + '<button type="button" role="radio" aria-checked="false" data-v="9" class="plus">9 et plus</button></div>' +
      '<p class="q">Quel jour</p><div class="jrs" role="radiogroup" aria-label="Jour" id="re-j">' + J.map(function (x, i) { return '<button type="button" role="radio" data-k="' + x.k + '" aria-checked="false"' + (x.ferme ? ' disabled' : '') + '><b>' + x.nom + '</b><small>' + (x.ferme ? 'fermé' : x.d.getDate() + ' ' + MOIS[x.d.getMonth()]) + '</small></button>'; }).join('') + '</div>' +
      '<p class="q">Vers quelle heure</p><div class="choix" role="radiogroup" aria-label="Heure" id="re-h"></div>' +
      '<label class="champ"><span class="q">Votre prénom</span><input id="re-p" type="text" autocomplete="given-name" placeholder="Votre prénom"></label></div>' +
      '<div class="co-d"><div class="bulle-c"><p class="b-t">' + (MOBILE ? 'Le message qui partira de votre téléphone' : 'Ce que vous direz au téléphone') + '</p><div class="bulle" id="re-msg" aria-live="polite"></div>' +
      '<div class="bts">' + (MOBILE ? '<a class="bt bt-p" id="re-sms" href="#">Envoyer la demande</a>' : '') + appeler() + '</div><p class="note">' + nb('La table est confirmée quand on vous répond.') + '</p></div></div></div></section>';
    h += '<section class="bande tablees"><div class="b-in">' + eti('Les grandes tablées') + titre('Anniversaires, équipes, familles.') +
      '<p class="grand-p">' + nb('Au-delà de huit, prévenez un peu avant : on prépare la table, et la pâte qui va avec.') + '</p></div></section>';
    return h;
  }
  function pEmporter() {
    var h = temps('chaude', COTE, eti(a_('livraison') ? 'Au comptoir, ou chez vous' : 'Au comptoir') + titre('Encore chaude.') +
      '<p>' + nb('Vous composez votre commande sur le site, elle part en message depuis votre téléphone, et on vous dit quand passer.') + '</p>' +
      '<div class="bts">' + lienP('carte', 'Commander', 'bt bt-p') + appeler() + '</div>', 'long fin');
    var ph = [photoPro('emporter-1'), photoPro('emporter-2', true), photoPro('emporter-3', true)];
    h += '<section class="bande emp"><div class="b-in"><div class="e-txt">' + eti('Comment ça se passe') +
      '<p class="grand">' + nb('Vous choisissez sur la carte, ou vous composez la vôtre. Le message part de votre téléphone. On enfourne, et vous passez la prendre') + (a_('livraison') ? nb(', ou elle vient jusqu’à vous.') : '.') + '</p>' +
      '<dl class="infos"><dt>Le délai</dt><dd>' + ici('Ici, votre délai habituel') + '</dd><dt>Le paiement</dt><dd>' + ici('Ici, vos moyens de paiement') + '</dd></dl></div>' +
      '<div class="e-ph">' + ph.map(function (p, i) { return fig(p, 'e' + i, 'Pizza à emporter'); }).join('') + '</div></div></section>';
    if (a_('livraison')) {
      var com = F.communes || [];
      h += '<section class="bande livr"><div class="b-in">' + eti('La livraison') + titre('On livre à…') +
        '<label class="champ grand-champ"><span class="q">Votre commune</span><input id="li-c" type="text" placeholder="Tapez votre commune" autocomplete="address-level2"></label><p class="li-r" id="li-r" aria-live="polite"></p>' +
        '<ul class="communes">' + com.map(function (c, i) { return '<li style="--i:' + i + '">' + e(c) + '</li>'; }).join('') + (com.length ? '' : '<li>' + ici('Ici, les communes livrées') + '</li>') + '</ul>' +
        '<dl class="infos"><dt>Minimum de commande</dt><dd>' + ici('Ici, votre minimum') + '</dd><dt>Les soirs</dt><dd>' + ici('Ici, vos soirs de livraison') + '</dd></dl></div></section>';
    }
    return h;
  }
  function pCamion() {
    var h = temps('nuit', COTE, eti('Sur la route') + titre('Un four sur roues.') +
      '<p>' + nb('Le four voyage avec le camion. Chaque soir il s’allume sur une place, et les pizzas sortent pendant que la file se forme.') + '</p>' + pastille(), 'long fin');
    h += '<section class="bande semaine"><div class="b-in">' + eti('Où est le camion cette semaine') + titre('La semaine, place par place.') +
      '<ol class="sem">' + ORDRE.map(function (j) {
        var a = emplDu(j), auj = j === JOUR;
        return '<li class="' + (auj ? 'auj' : '') + '"><span class="s-j">' + maj(JOURS[j]) + (auj ? '<small>aujourd’hui</small>' : '') + '</span><span class="s-l">' +
          (a.length ? a.map(function (x) { return '<b>' + e(x.lieu || '') + '</b>' + (x.ville ? ', ' + e(x.ville) : '') + (x.heures ? '<em>' + e(x.heures) + '</em>' : ''); }).join('<br>') : ici('Ici, la place du ' + JOURS[j])) + '</span></li>';
      }).join('') + '</ol><p class="note">' + nb('Les changements de dernière minute' + (F.facebook || F.instagram ? ' sont annoncés sur nos réseaux.' : ' : ici, vos réseaux.')) + '</p></div></section>';
    var ph = [photoPro('camion-1'), photoPro('camion-2', true)];
    h += '<section class="bande chezvous"><div class="b-in"><div class="co-g">' + eti('Le camion chez vous') + titre('Une fête, un mariage, un village ?') +
      '<p class="q">L’occasion</p><div class="choix" role="radiogroup" id="cv-o">' + ['Anniversaire', 'Mariage', 'Fête de village', 'Entreprise', 'Autre'].map(function (x, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '">' + x + '</button>'; }).join('') + '</div>' +
      '<p class="q">Combien de personnes</p><div class="choix" role="radiogroup" id="cv-n">' + ['Moins de 30', '30 à 60', '60 à 120', 'Plus de 120'].map(function (x, i) { return '<button type="button" role="radio" aria-checked="' + (i === 1) + '">' + x + '</button>'; }).join('') + '</div>' +
      '<label class="champ"><span class="q">La date</span><input id="cv-d" type="date"></label><label class="champ"><span class="q">La commune</span><input id="cv-c" type="text" placeholder="Où ?"></label>' +
      '<label class="champ"><span class="q">Votre prénom</span><input id="cv-p" type="text" placeholder="Votre prénom"></label></div>' +
      '<div class="co-d"><div class="bulle-c"><p class="b-t">' + (MOBILE ? 'Le message qui partira de votre téléphone' : 'Ce que vous direz au téléphone') + '</p><div class="bulle" id="cv-msg"></div>' +
      '<div class="bts">' + (MOBILE ? '<a class="bt bt-p" id="cv-sms" href="#">Envoyer la demande</a>' : '') + appeler() + '</div></div>' + fig(ph[0], 'cv-ph', 'Le camion') + '</div></div></section>';
    return h;
  }

  /* ================= Venir ================= */
  function pVenir() {
    var st = ST;
    var h = temps('repos', COTE, eti(TYPE === 'camion' ? 'Nous joindre' : 'Nous trouver') + titre(TYPE === 'camion' ? 'On se trouve ?' : st ? st.titre + '.' : 'Venir nous voir.') +
      '<p>' + (st ? nb(st.sous + '.') : TYPE === 'camion' ? nb('Le camion change de place chaque soir : la semaine est sur la page du camion.') : ici('Ici, vos horaires : le site dira tout seul si le four est allumé.')) + '</p>' +
      '<div class="bts">' + appeler('bt-p') + '</div>', 'long fin');
    var adr = F.adresse || '';
    var osm = 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(adr || (NOM + ' ' + VILLE));
    h += '<section class="bande coord"><div class="b-in">' +
      '<div class="c-g">' + eti(TYPE === 'camion' ? 'Le camion' : 'L’adresse') + '<p class="enorme">' + (adr ? e(adr) : TYPE === 'camion' ? e(VILLE) + '<small>et autour</small>' : ici('Ici, votre adresse') + '<small>' + e(VILLE) + '</small>') + '</p>' +
      (TYPE === 'camion' ? lienP('camion', 'La semaine du camion', 'bt bt-l') : '<a class="bt bt-l" href="' + osm + '" target="_blank" rel="noopener">Ouvrir le plan</a>') +
      '<dl class="infos">' + (F.mobile ? '<dt>Portable</dt><dd><a href="tel:' + intl(F.mobile) + '">' + e(telFr(F.mobile)) + '</a></dd>' : '') + (F.fixe ? '<dt>Téléphone</dt><dd><a href="tel:' + intl(F.fixe) + '">' + e(telFr(F.fixe)) + '</a></dd>' : '') +
      (!F.mobile && !F.fixe ? '<dt>Téléphone</dt><dd>' + ici('Ici, votre numéro') + '</dd>' : '') +
      (F.mail ? '<dt>Courriel</dt><dd><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></dd>' : '') +
      (F.instagram ? '<dt>Instagram</dt><dd>@' + e(F.instagram) + '</dd>' : '') + (F.facebook ? '<dt>Facebook</dt><dd>' + e(F.facebook) + '</dd>' : '') +
      ((F.communes || []).length ? '<dt>Autour</dt><dd>' + F.communes.map(e).join(', ') + '</dd>' : '') + '</dl></div>' +
      '<div class="c-d">' + eti('Les horaires') + (HOR ? '<ol class="hor">' + ORDRE.map(function (j) { var t = horaireDu(j); return '<li class="' + (j === JOUR ? 'auj' : '') + (t ? '' : ' ferme') + '"><span>' + maj(JOURS[j]) + '</span><span>' + (t ? e(t) : 'fermé') + '</span></li>'; }).join('') + '</ol>' :
        '<ol class="hor vide">' + ORDRE.map(function (j) { return '<li class="' + (j === JOUR ? 'auj' : '') + '"><span>' + maj(JOURS[j]) + '</span><span>' + ici('vos horaires') + '</span></li>'; }).join('') + '</ol>') +
      fig(photoPro('venir', true), 'v-ph', 'La pizzeria') + '</div></div></section>';
    return h;
  }

  /* ================= le pied ================= */
  function pied() {
    var cr = (F.credits || []).map(function (c) { return e(String(c).trim()); }).join(', ');
    var autres = TYPE === 'camion' ? ['Les soirées privées', 'Les desserts', 'Les boissons', 'Le planning du mois'] : ['Les desserts', 'Les vins et les bières', 'Les soirées', 'La privatisation', 'Les bons cadeaux'];
    return '<footer class="pied"><div class="b-in">' +
      '<div class="p-nom"><p class="nomp">' + e(NOM) + '</p><p>' + e(metierAff) + '</p>' + (TEL ? '<p><a href="' + telLien() + '">' + e(telFr(TEL)) + '</a></p>' : '') + '</div>' +
      '<nav class="p-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="p-plus"><p>' + nb('Ce site peut avoir autant de pages qu’il en faut : ') + autres.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p></div>' +
      '<div class="p-bas"><p class="credits">Photos : ' + (cr || 'Pexels') + ' (Pexels). Le four, la pizza et la pelle sont dessinés en 3D, en temps réel.</p>' +
      '<p class="apercu-b">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';
  }

  /* ================= écrire la page ================= */
  var html = '';
  html += '<div class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</div>';
  html += '<header class="tete"><a class="marque" href="#four" data-p="four"><b>' + e(NOM) + '</b><small>' + e(metierAff) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="tete-d"><a class="bt bt-p cmd" href="#carte" data-p="carte" data-ancre="commande">Commander<b class="n-cmd" hidden></b></a>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a>' +
    '<button class="menu-bt" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>';
  html += '<div id="menu" class="menu" hidden><nav aria-label="Pages">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '" style="--i:' + i + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="menu-bas">' + appeler('bt-p') + '</div></div>';
  html += '<div class="scene" aria-hidden="true"><canvas id="four3d"></canvas><div class="repli"' + (photo('repli') ? ' style="background-image:url(' + photo('repli').src + ')"' : '') + '></div><div class="vignette"></div></div>';
  html += '<main id="contenu">';
  var CONTENU = { four: pFour, pate: pPate, carte: pCarte, salle: pSalle, emporter: pEmporter, camion: pCamion, venir: pVenir };
  PAGES.forEach(function (p) { proI = 0; html += '<div class="page" id="pg-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONTENU[p[0]]() + '</div>'; });
  html += '</main>' + pied();
  html += '<div class="pelle-tr" aria-hidden="true"><div class="lame"><span class="lame-t"></span></div><div class="manche"></div></div>';
  B.insertAdjacentHTML('afterbegin', html);
  // 10/12 : jamais de « ? » ou « : » seul en début de ligne (espace insécable devant)
  (function () { var tw = D.createTreeWalker(B, 4), n; while ((n = tw.nextNode())) { if (/ [:?!;»]|« /.test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) n.nodeValue = n.nodeValue.replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } })();

  /* ================= la scène 3D ================= */
  var S3 = window.Four3D || { ok: false };
  var petit = function () { return innerWidth < 760; };
  var a3d = false;
  try { a3d = !!(S3.init && !/[?&]sans3d/.test(Q) && S3.init($('#four3d'), { palette: H.getAttribute('data-palette'), mobile: petit() || /Mobi|Android/i.test(navigator.userAgent) })); } catch (x) { a3d = false; }
  H.classList.add(a3d ? 'avec3d' : 'sans3d');
  if (a3d) S3.composer('tomate', ['mozzarella', 'basilic']);

  // Les plans : la caméra et l'état de la pizza pour chaque bloc « temps », selon le côté du texte.
  var FIN = { etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: 1 };
  function o(cote) { return petit() ? 0 : (cote === 'g' ? 0.17 : cote === 'd' ? -0.17 : 0); }
  function m(x) { return petit() ? x * 1.08 : x; }
  function oy() { return petit() ? -0.21 : 0; }
  var PLANS = {
    arrivee: function (q, c) { var pt = petit(); return { tx: pt ? 0.2 : 0.4, ty: pt ? 2.4 : 2.1, tz: -2.6, az: -0.3 + 0.08 * q, el: 0.11 + 0.04 * q, dist: pt ? 24 - 2 * q : 17.5 - 2 * q, ox: c === 'bas' ? 0 : o(c), oy: pt ? -0.17 : c === 'bas' ? -0.12 : 0, feu: 1, farine: 0.4 }; },
    etaler: function (q, c) { return { tx: 0.6, ty: 0, tz: 3.6, az: 0.3 - 0.15 * q, el: 0.9, dist: m(8.6), ox: o(c) * 0.9, oy: oy(), etale: sm(0.12, 0.8, q), farine: 0.5 + 0.5 * q }; },
    sauce: function (q, c) { return { tx: 0.6, ty: 0, tz: 3.6, az: 0.05, el: 1.18, dist: m(8), ox: o(c) * 0.9, oy: oy(), etale: 1, sauce: lin(0.12, 0.82, q), farine: 1 }; },
    garnir: function (q, c) { return { tx: 0.6, ty: 0, tz: 3.6, az: 0.32 + 0.1 * q, el: 0.78, dist: m(8.2), ox: o(c) * 0.9, oy: oy(), etale: 1, sauce: 1, garni: lin(0.05, 0.75, q), farine: 1 }; },
    enfourner: function (q, c) { return { tx: 0.6, ty: 0.7, tz: -1.8 - 2 * q, az: 0.12, el: 0.2, dist: m(15 - 2 * q), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: lin(0.06, 0.86, q), farine: 1 }; },
    cuire: function (q, c) { return { tx: 0.6, ty: 0.8, tz: -6.6, az: -0.05 + 0.1 * q, el: 0.12, dist: m(11), ox: o(c) * 0.8, oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: lin(0.05, 0.9, q), feu: 1.1 }; },
    sortir: function (q, c) { return { tx: 5.4, ty: 0.2, tz: 5.6, az: -0.25, el: 0.72, dist: m(9.5), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: sm(0, 0.55, q) }; },
    caisse: function (q, c) { return { tx: -7.8, ty: 0.4, tz: 2.4, az: 0.32, el: 0.5, dist: m(11.5 - 1.5 * q), ox: o(c), oy: oy(), levee: 0.15 + 0.6 * q, etale: 0 }; },
    patons: function (q, c) { return { tx: -7.8, ty: 0.2, tz: 2.4, az: 0.1, el: 1.05, dist: m(8.5), ox: o(c), oy: oy(), levee: 0.75 + 0.25 * q, etale: 0 }; },
    composer: function (q, c) { return { tx: 0.6, ty: 0, tz: 3.6, az: 0.25, el: 0.92, dist: m(8.4), ox: o(c) * 0.95, oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 0, cuisson: 0, sortie: 0, farine: 1 }; },
    'cuire-c': function (q, c) { var en = lin(0, 0.35, q); return { tx: 0.6, ty: 0.8, tz: mixN(3.0, -6.6, sm(0, 0.4, q)), az: 0.05, el: mixN(0.5, 0.13, sm(0, 0.4, q)), dist: m(mixN(10, 11, q)), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: en, cuisson: lin(0.38, 0.95, q), feu: 1.1 }; },
    'sortir-c': function (q, c) { return { tx: 5.4, ty: 0.2, tz: 5.6, az: -0.2, el: 0.72, dist: m(9.5), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: sm(0, 0.5, q) }; },
    salle: function (q, c) { return { tx: 1, ty: 2.2, tz: -3, az: -0.62 + 0.15 * q, el: 0.13, dist: m(22 - 3 * q), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: 1, feu: FEU_REEL, lampe: 0.9 }; },
    chaude: function (q, c) { return { tx: 5.4, ty: 0.3, tz: 5.6, az: 0.35 - 0.2 * q, el: 0.55, dist: m(8.5), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: 1 }; },
    nuit: function (q, c) { return { tx: 0.3, ty: 1.8, tz: -4, az: 0.38 - 0.12 * q, el: 0.08, dist: m(19 - 2 * q), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: 1, feu: 1, lampe: 0.25 }; },
    repos: function (q, c) { return { tx: 0.2, ty: 1.6, tz: -5, az: 0.05, el: 0.1, dist: m(15 - 1.5 * q), ox: o(c), oy: oy(), etale: 1, sauce: 1, garni: 1, enfourne: 1, cuisson: 1, sortie: 1, feu: FEU_REEL, lampe: ST && !ST.ouvert ? 0.45 : 0.85 }; }
  };
  function mixN(a, b, t) { return a + (b - a) * t; }
  var NEUTRE = { etale: 0, sauce: 0, garni: 0, enfourne: 0, cuisson: 0, sortie: 0, feu: 1, lampe: 1, farine: 0.6, levee: 0.35, ox: 0, oy: 0, tour: 0, fov: 34 };
  function plein(p) { var r = {}, k; for (k in NEUTRE) r[k] = NEUTRE[k]; for (k in p) r[k] = p[k]; if (petit()) r.fov = 52; return r; }
  function evalPlan(el, q) { var f = PLANS[el.getAttribute('data-plan')]; var c = $('.panneau', el); c = c.classList.contains('bas') ? 'bas' : c.classList.contains('d') ? 'd' : 'g'; return plein(f ? f(q, c) : {}); }

  var pageCourante = null, tempsP = [], mesures = [], lenis = null, plansVus = 0;
  function mesurer() {
    tempsP = pageCourante ? $$('.temps[data-plan]', pageCourante) : [];
    var y = scrollY;
    mesures = tempsP.map(function (el) { var r = el.getBoundingClientRect(); return { top: r.top + y, h: r.height }; });
  }
  function positionScene() {
    if (!a3d || !tempsP.length || OUV_ACTIF) return;
    var c = (lenis ? lenis.scroll : scrollY) + innerHeight * 0.5, n = tempsP.length, i, etat = null;
    for (i = 0; i < n; i++) {
      var M = mesures[i], q = (c - M.top) / M.h;
      if (q < 0 && i === 0) { etat = evalPlan(tempsP[0], 0); break; }
      if (q >= 0 && q <= 1) {
        etat = evalPlan(tempsP[i], q);
        if (i + 1 < n && q > 0.72 && Math.abs(mesures[i + 1].top - (M.top + M.h)) < 40) {
          var w = sm(0.72, 1, q), s2 = evalPlan(tempsP[i + 1], 0);
          for (var k in etat) if (k in s2) etat[k] = etat[k] + (s2[k] - etat[k]) * w;
        }
        break;
      }
      if (q > 1 && (i === n - 1 || c < mesures[i + 1].top)) { etat = evalPlan(tempsP[i], 1); break; }
    }
    if (etat) S3.set(etat);
  }

  /* ================= défilement doux, pages, transition de la pelle ================= */
  if (!calme && !fixe && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function rafL(t) { if (lenis) { lenis.raf(t); requestAnimationFrame(rafL); } }
  if (lenis) { requestAnimationFrame(rafL); lenis.on('scroll', positionScene); }
  addEventListener('scroll', function () { if (!lenis) positionScene(); }, { passive: true });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else scrollTo(0, 0); }
  function allerA(el) { if (!el) return; var y = el.getBoundingClientRect().top + scrollY - ($('.tete').offsetHeight + 12); if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo(0, y); }

  var IDS = {}; PAGES.forEach(function (p) { IDS[p[0]] = 1; });
  function montrer(p, ancre) {
    var cible = $('#pg-' + p);
    pageCourante = cible;
    $$('.page').forEach(function (s) { s.hidden = s !== cible; });
    $$('[data-p]').forEach(function (a) { if (a.getAttribute('data-p') === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    H.setAttribute('data-page', p);
    enHaut();
    mesurer();
    if (a3d && tempsP.length) { S3.set(evalPlan(tempsP[0], 0), true); }
    veiller();
    reveler();
    if (ancre) setTimeout(function () { allerA($('#' + ancre)); }, 80);
    setTimeout(function () { mesurer(); positionScene(); }, 300);
  }
  var enCours = false, pelleTr = $('.pelle-tr');
  function aller(p, ancre) {
    if (!IDS[p]) p = 'four';
    if (pageCourante && pageCourante.getAttribute('data-page') === p) { if (ancre) allerA($('#' + ancre)); else if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else scrollTo(0, 0); return; }
    if (calme || enCours) { montrer(p, ancre); return; }
    enCours = true;
    $('.lame-t', pelleTr).textContent = NOM;
    pelleTr.classList.remove('sort'); pelleTr.classList.add('entre');
    setTimeout(function () {
      montrer(p, ancre);
      pelleTr.classList.add('sort');
      setTimeout(function () { pelleTr.classList.remove('entre', 'sort'); enCours = false; }, 760);
    }, 640);
  }
  B.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-p], a[data-ancre]');
    if (!a) return;
    var p = a.getAttribute('data-p'), an = a.getAttribute('data-ancre');
    ev.preventDefault(); fermerMenu();
    if (p) { history.pushState(null, '', '#' + p); aller(p, an); }
    else if (an) allerA($('#' + an));
  });
  addEventListener('popstate', function () { var h = location.hash.slice(1); aller(IDS[h] ? h : 'four'); });

  /* ---------------- le menu du téléphone ---------------- */
  var menu = $('#menu'), menuBt = $('.menu-bt');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; menuBt.setAttribute('aria-expanded', 'false'); menuBt.textContent = 'Menu'; H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  menuBt.addEventListener('click', function () {
    if (menu.hidden) { menu.hidden = false; menuBt.setAttribute('aria-expanded', 'true'); menuBt.textContent = 'Fermer'; H.classList.add('menu-ouvert'); if (lenis) lenis.stop(); }
    else fermerMenu();
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- apparitions ---------------- */
  var vigie = ('IntersectionObserver' in window && !calme && !fixe) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  /* 10/12, seconde passe : après un saut (ancre, lien, retour), l'observateur ne voit pas ce qu'on a sauté ; on le montre au défilement suivant. */
  var vAttente = new Set(), vRaf = 0;
  function guetteEl(el) { vigie.observe(el); vAttente.add(el); }
  function vRattrape() { vRaf = 0; var h = innerHeight * 0.94; vAttente.forEach(function (el) { var r = el.getBoundingClientRect(); if (!el.isConnected || el.classList.contains('vu')) { vAttente.delete(el); return; } if (r.height && r.top < h) { el.classList.add('vu'); vigie.unobserve(el); vAttente.delete(el); } }); }
  addEventListener('scroll', function () { if (!vRaf && vAttente.size) vRaf = requestAnimationFrame(vRattrape); }, { passive: true });
  function reveler() {
    $$('.panneau, .bande .b-in > *, .ph, .lignes li, .prod, .rub li, .sem li', pageCourante).forEach(function (el) {
      if (!vigie) { el.classList.add('vu'); return; }
      if (!el.classList.contains('vu')) guetteEl(el);
    });
    var pied = $('.pied'); if (vigie) vigie.observe(pied); else pied.classList.add('vu');
  }
  // la scène ne se dessine que si un plan est à l'écran
  var veille = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target._vu = x.isIntersecting; });
    plansVus = tempsP.filter(function (el) { return el._vu; }).length;
    if (a3d) S3.pause(plansVus === 0);
    H.classList.toggle('scene-cachee', plansVus === 0);
  }, { rootMargin: '10% 0px' }) : null;
  function veiller() {
    if (!veille) return;
    veille.disconnect();
    tempsP.forEach(function (el) { el._vu = true; veille.observe(el); });
    plansVus = tempsP.length;
    if (a3d) S3.pause(plansVus === 0);
  }
  addEventListener('resize', function () { mesurer(); positionScene(); });

  /* ================= composer, la carte, la commande ================= */
  var lignes = [];   // {id, nom, n, compo}
  function lecture() {
    var t = NOMS_BASE[maCompo.base] + (maCompo.liste.length ? ', ' + maCompo.liste.map(function (k) { return NOMS_ING[k].toLowerCase(); }).join(', ') : '');
    var l = $('#c-lecture'); if (l) l.textContent = maj(t) + '.';
    return t;
  }
  function majCompo(surScene) {
    $$('#c-base [data-base]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-base') === maCompo.base)); });
    $$('#c-ing [data-ing]').forEach(function (b) { b.setAttribute('aria-pressed', String(maCompo.liste.indexOf(b.getAttribute('data-ing')) >= 0)); });
    lecture();
    if (a3d && surScene !== false) S3.composer(maCompo.base, maCompo.liste);
  }
  $$('#c-base [data-base]').forEach(function (b) { b.addEventListener('click', function () { maCompo.base = b.getAttribute('data-base'); majCompo(); }); });
  $$('#c-ing [data-ing]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-ing'), i = maCompo.liste.indexOf(k);
      if (i >= 0) maCompo.liste.splice(i, 1); else maCompo.liste.push(k);
      maCompo.liste.sort(function (x, y) { return ING.map(function (z) { return z[0]; }).indexOf(x) - ING.map(function (z) { return z[0]; }).indexOf(y); });
      majCompo();
    });
  });
  function ajouterCompo() {
    var t = lecture(), id = 'c:' + maCompo.base + ':' + maCompo.liste.join(',');
    var l = lignes.filter(function (x) { return x.id === id; })[0];
    if (l) l.n++; else lignes.push({ id: id, nom: 'Ma composition', detail: t, n: 1 });
    majCommande(true);
  }
  var bA = $('#c-ajout'); if (bA) bA.addEventListener('click', function () { ajouterCompo(); bA.textContent = 'Ajoutée à la commande'; setTimeout(function () { bA.textContent = 'Ajouter à ma commande'; }, 2200); });
  $$('[data-ajout-compo]').forEach(function (b) { b.addEventListener('click', function () { ajouterCompo(); b.textContent = 'Ajoutée'; setTimeout(function () { b.textContent = 'Ajouter à ma commande'; }, 2200); }); });
  $$('[data-ajout]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = PIZZAS.filter(function (x) { return x.id === b.getAttribute('data-ajout'); })[0];
      var l = lignes.filter(function (x) { return x.id === p.id; })[0];
      if (l) l.n++; else lignes.push({ id: p.id, nom: p.nom, n: 1, taille: TAILLES[0] || '' });
      majCommande(true);
    });
  });
  $$('[data-voir]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = PIZZAS.filter(function (x) { return x.id === b.getAttribute('data-voir'); })[0], c = compoDe(p);
      maCompo.base = c.base; maCompo.liste = c.liste; majCompo();
      var cl = $('#c-lecture'); if (cl) cl.textContent = p.nom + ' : ' + lecture() + '.';
      allerA($('#pg-carte .temps'));
    });
  });
  var mode = MODES[0][0];
  $$('#co-mode button').forEach(function (b) { b.addEventListener('click', function () { $$('#co-mode button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); mode = b.getAttribute('data-v'); majCommande(); }); });
  ['#co-h', '#co-p', '#co-adr'].forEach(function (s) { var el = $(s); if (el) el.addEventListener('input', function () { majCommande(); }); });
  function texteCommande() {
    var M = { emporter: 'à emporter', livraison: 'en livraison', place: 'sur place', camion: 'au camion' }[mode];
    var h = ($('#co-h') || {}).value || 'Dès que possible', p = (($('#co-p') || {}).value || '').trim(), adr = (($('#co-adr') || {}).value || '').trim();
    var L = lignes.filter(function (l) { return l.n > 0; });
    var t = 'Bonjour, je voudrais commander ' + M + ', ' + (h === 'Dès que possible' ? 'dès que possible' : h.charAt(0).toLowerCase() + h.slice(1)) + ' :\n';
    t += L.length ? L.map(function (l) { return l.n + ' ' + l.nom + (l.detail ? ' (' + l.detail + ')' : '') + (l.taille ? ', ' + l.taille.toLowerCase() : ''); }).join('\n') : '(vos pizzas)';
    if (mode === 'livraison') t += '\nÀ livrer : ' + (adr || '(votre adresse)');
    t += '\nAu nom de ' + (p || '(votre prénom)') + '. Merci !';
    return t;
  }
  function majCommande(pulse) {
    var ul = $('#co-l');
    if (ul) {
      ul.innerHTML = lignes.length ? lignes.map(function (l, i) {
        return '<li><span class="cl-n">' + l.n + '</span><span class="cl-t"><b>' + e(l.nom) + '</b>' + (l.detail ? '<small>' + e(l.detail) + '</small>' : '') + '</span>' +
          (TAILLES.length && !l.detail ? '<select data-t="' + i + '" aria-label="Taille">' + TAILLES.map(function (t) { return '<option' + (t === l.taille ? ' selected' : '') + '>' + e(t) + '</option>'; }).join('') + '</select>' : '') +
          '<span class="cl-b"><button type="button" data-m="' + i + '" aria-label="Une de moins">−</button><button type="button" data-pl="' + i + '" aria-label="Une de plus">+</button></span></li>';
      }).join('') : '<li class="vide">' + nb('Ajoutez des pizzas de la carte, ou votre composition.') + '</li>';
      $$('[data-m]', ul).forEach(function (b) { b.addEventListener('click', function () { var l = lignes[+b.getAttribute('data-m')]; l.n--; if (l.n <= 0) lignes.splice(lignes.indexOf(l), 1); majCommande(); }); });
      $$('[data-pl]', ul).forEach(function (b) { b.addEventListener('click', function () { lignes[+b.getAttribute('data-pl')].n++; majCommande(); }); });
      $$('select[data-t]', ul).forEach(function (s) { s.addEventListener('change', function () { lignes[+s.getAttribute('data-t')].taille = s.value; majCommande(); }); });
    }
    var adrL = $('#co-adr-l'); if (adrL) adrL.hidden = mode !== 'livraison';
    var msg = $('#co-msg'); if (msg) msg.textContent = texteCommande().replace(/ ([:?!;»])/g, '\u00a0$1');
    var sms = $('#co-sms'); if (sms) sms.href = smsLien(texteCommande());
    var tot = lignes.reduce(function (s, l) { return s + l.n; }, 0), nc = $('.n-cmd');
    nc.hidden = !tot; nc.textContent = tot;
    $$('[data-cpt]').forEach(function (c) { var l = lignes.filter(function (x) { return x.id === c.getAttribute('data-cpt'); })[0]; c.textContent = l ? '× ' + l.n : ''; });
    if (pulse) { var cm = $('.cmd'); cm.classList.remove('pouls'); void cm.offsetWidth; cm.classList.add('pouls'); }
  }

  /* ---------------- la réservation ---------------- */
  var reN = 2, reK = null, reH = '';
  function heuresDu(k) {
    var d = new Date(MAINTENANT.getTime() + k * 864e5), l = [];
    if (!HOR) return ['Midi', 'Soir'];
    creneaux(horaireDu(d.getDay())).forEach(function (c) { for (var m = c[0]; m <= c[1] - 60 && l.length < 10; m += 30) if (k > 0 || m > MIN + 30) l.push(hm(m)); });
    return l;
  }
  function majResa() {
    var hs = reK == null ? [] : heuresDu(reK), box = $('#re-h');
    if (!box) return;
    if (hs.indexOf(reH) < 0) reH = hs[0] || '';
    box.innerHTML = reK == null ? '<span class="note">Choisissez d’abord un jour.</span>' : hs.map(function (h) { return '<button type="button" role="radio" aria-checked="' + (h === reH) + '">' + h + '</button>'; }).join('');
    $$('button', box).forEach(function (b) { b.addEventListener('click', function () { reH = b.textContent; majResa(); }); });
    var j = reK == null ? null : new Date(MAINTENANT.getTime() + reK * 864e5), p = (($('#re-p') || {}).value || '').trim();
    var t = 'Bonjour, je voudrais réserver une table pour ' + (reN >= 9 ? '9 personnes ou plus' : reN + (reN > 1 ? ' personnes' : ' personne')) + ', ' +
      (j ? (reK === 0 ? 'aujourd’hui' : reK === 1 ? 'demain' : JOURS[j.getDay()] + ' ' + j.getDate() + ' ' + MOIS[j.getMonth()]) : '(le jour)') + (reH ? (/^\d/.test(reH) ? ' vers ' : ', ') + reH.toLowerCase() : '') + ', au nom de ' + (p || '(votre prénom)') + '. Merci !';
    $('#re-msg').textContent = t.replace(/ ([:?!;»])/g, '\u00a0$1');
    var s = $('#re-sms'); if (s) s.href = smsLien(t);
  }
  $$('#re-n button').forEach(function (b) { b.addEventListener('click', function () { reN = +b.getAttribute('data-v'); $$('#re-n button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); majResa(); }); });
  $$('#re-j button').forEach(function (b) { b.addEventListener('click', function () { reK = +b.getAttribute('data-k'); $$('#re-j button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); majResa(); }); });
  var premierJ = $('#re-j button:not([disabled])'); if (premierJ) { reK = +premierJ.getAttribute('data-k'); premierJ.setAttribute('aria-checked', 'true'); }
  if ($('#re-p')) $('#re-p').addEventListener('input', majResa);
  majResa();

  /* ---------------- la livraison, le camion chez vous ---------------- */
  var liC = $('#li-c');
  if (liC) liC.addEventListener('input', function () {
    var v = sansAccent(liC.value), com = F.communes || [], r = $('#li-r');
    if (v.length < 2) { r.textContent = ''; r.className = 'li-r'; return; }
    var t = com.filter(function (c) { return sansAccent(c).indexOf(v) === 0; })[0];
    r.className = 'li-r ' + (t ? 'oui' : 'non');
    r.textContent = !com.length ? 'La liste des communes livrées s’affichera ici.' : t ? 'Oui, on livre à ' + t + '.' : 'Pas dans la liste : demandez dans votre message, on vous dira.';
  });
  function choixDe(id) { var b = $('#' + id + ' [aria-checked="true"]'); return b ? b.textContent : ''; }
  function majCv() {
    var m = $('#cv-msg'); if (!m) return;
    var d = ($('#cv-d') || {}).value, dt = d ? new Date(d + 'T12:00') : null;
    var t = 'Bonjour, je voudrais le camion pizza pour ' + (choixDe('cv-o') || 'une fête').toLowerCase().replace('autre', 'une occasion') + ', ' + choixDe('cv-n').toLowerCase() + ' personnes' +
      (dt && !isNaN(dt) ? ', le ' + dt.getDate() + ' ' + MOIS[dt.getMonth()] + ' ' + dt.getFullYear() : '') + ((($('#cv-c') || {}).value || '').trim() ? ', à ' + $('#cv-c').value.trim() : '') + '. ' +
      'Je m’appelle ' + ((($('#cv-p') || {}).value || '').trim() || '(votre prénom)') + '. Merci !';
    m.textContent = t.replace(/ ([:?!;»])/g, '\u00a0$1'); var s = $('#cv-sms'); if (s) s.href = smsLien(t);
  }
  ['cv-o', 'cv-n'].forEach(function (id) { $$('#' + id + ' button').forEach(function (b) { b.addEventListener('click', function () { $$('#' + id + ' button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); majCv(); }); }); });
  ['#cv-d', '#cv-c', '#cv-p'].forEach(function (s) { var el = $(s); if (el) el.addEventListener('input', majCv); });
  majCv();
  // les groupes de boutons au clavier : flèches
  $$('[role="radiogroup"]').forEach(function (g) {
    g.addEventListener('keydown', function (ev) {
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(ev.key) < 0) return;
      var bs = $$('button:not([disabled])', g), i = bs.indexOf(D.activeElement); if (i < 0) return;
      ev.preventDefault(); var n = bs[(i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click();
    });
  });

  /* ================= départ ================= */
  var h0 = location.hash.slice(1);
  var dep = IDS[h0] ? h0 : 'four';
  majCompo(); majCommande();
  montrer(dep);
  /* ---------------- Ouverture : le four s'allume dans le noir, puis la caméra recule jusqu'au plan de l'accueil =================
     html.ouverture (posée par la page) : la scène 3D elle-même sert de chargement. Dans le noir, la caméra est tout près de
     la bouche du four ; le feu prend (les braises rougeoient, les flammes montent et lèchent la voûte, les étincelles), puis
     la suspension s'allume en grésillant sur le plan de travail. Ensuite la caméra recule et glisse jusqu'au premier plan de
     l'accueil, la carte du commerce et l'en-tête arrivent : aucun écran à part, c'est déjà le site.
     Il attend les polices et la première image 3D (0,8 s au moins, 2,5 s au plus). Sans WebGL, pas de chargement.
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms). */
  var OUV_ACTIF = false;
  window.OUVERTURE = (function () {
    if (!H.classList.contains('ouverture')) return null;
    var hero = pageCourante && $('.temps.heros', pageCourante);
    if (!a3d || !hero || !tempsP.length) { H.classList.remove('ouverture'); return null; }
    OUV_ACTIF = true;
    var TL = 1400, TT = 1150, MAX = 2500;
    var ov = D.createElement('div'); ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true'); B.appendChild(ov);
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now();
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var douxS = function (x) { return 1 - Math.pow(1 - x, 2.4); };
    // le plan d'arrivée : celui de l'accueil ; le plan de départ : tout près du feu, dans la bouche du four
    function fin3d() { return evalPlan(tempsP[0], 0); }
    // au téléphone (cadre étroit), la caméra se tient en face de la bouche, assez loin pour que l'arc encadre le feu sans
    // que l'on frôle l'intrados ; elle recule ensuite tout droit vers le plan de l'accueil
    function depart(E) { var pt = petit(); return pt ? { tx: 0, ty: 1.2, tz: -6.6, az: 0, el: 0.055, dist: 19, fov: 48, ox: 0, oy: 0 } : { tx: 0.5, ty: 1.05, tz: -7.4, az: 0.07, el: 0.09, dist: 10.5, fov: E.fov, ox: 0, oy: 0 }; }
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null, new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(ok); }); })];
    Promise.all(attentes).then(function () { pret = true; });
    function dessine(t) {
      var E = fin3d(), S = depart(E), e = {}, k;
      // le chargement : la caméra avance à peine vers le feu qui prend ; la lampe s'allume en grésillant à la fin
      var p = dans(0, TL, t), o = ease(dans(TL, TL + TT * .92, t));
      var feu = 1.1 * douxS(dans(0, TL * .8, t)) + (E.feu - 1.1) * o;
      var g = t - TL * .7, lampe = g < 0 ? 0 : g < 60 ? .55 : g < 110 ? .08 : g < 170 ? .8 : g < 210 ? .3 : 1;
      for (k in E) e[k] = E[k];
      for (k in S) e[k] = S[k] + (E[k] - S[k]) * o;
      e.dist = (S.dist - .7 * p) + (E.dist - (S.dist - .7)) * o;
      e.az = S.az - .05 * p + (E.az - (S.az - .05)) * o;
      e.feu = feu; e.lampe = E.lampe * Math.min(1, lampe * (1 - o) + o);
      S3.set(e, true);
      // le noir de la pièce : il ne recule qu'avec le feu, puis la lampe chasse le reste
      var nuitA = 1 - dans(0, 260, t), nuitB = .86 * (1 - .55 * douxS(dans(80, TL * .8, t))) * (1 - dans(TL * .72, TL + TT * .5, t));
      // au téléphone, le noir garde le comptoir du premier plan dans l'ombre : seule la bouche du four rougeoie
      ov.style.background = 'radial-gradient(' + (petit() ? 'ellipse 80% 21% at 50% 53%' : 'ellipse 60% 55% at 50% 52%') + ', rgba(18,12,9,' + Math.max(nuitA, nuitB * .35).toFixed(3) + ') 0, rgba(18,12,9,' + Math.max(nuitA, petit() ? .92 * (1 - dans(TL * .72, TL + TT * .5, t)) : nuitB).toFixed(3) + ') 100%)';
      // la lueur de braise du tout début (avant la première image 3D) s'efface quand le vrai feu prend
      ov.style.setProperty('--braise', (1 - dans(120, 640, t)).toFixed(3));
    }
    function ouvrir() { if (ouvert) return; ouvert = true; H.classList.remove('ouverture'); H.classList.add('ouvre'); $$('.panneau', hero).forEach(function (x) { x.classList.add('vu'); }); }
    function finir() {
      if (fin) return; fin = true; OUV_ACTIF = false;
      S3.set(fin3d(), true);
      H.classList.remove('ouverture', 'ouvre');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      mesurer(); positionScene(); if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // le feu attend la première image 3D ; il tient tant que tout n'est pas prêt (2,5 s au plus)
      if (!pret && now - debut < 600) dt = 0;
      else if (!pret && now - debut < MAX - TT && t + dt > TL * .95) t = TL * .95; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; pret = true; t = ms;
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
    dessine(0);
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { mesurer(); positionScene(); });
  window.FOUR = { aller: aller, etat: function () { return { page: pageCourante && pageCourante.getAttribute('data-page'), a3d: a3d }; }, commande: texteCommande };
})();

/* 10/12 : les questions (details) s'ouvrent et se ferment en douceur, la hauteur glisse au lieu de sauter. */
(function () {
  if (window.__accordeonDoux) return; window.__accordeonDoux = 1;
  function nb(v) { return parseFloat(v) || 0; }
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || ev.defaultPrevented) return;
    var d = s.parentNode;
    if (!d.animate || document.documentElement.classList.contains('calme')) return;
    ev.preventDefault();
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    var cs = getComputedStyle(d), bord = d.offsetHeight - d.clientHeight, pad = nb(cs.paddingTop) + nb(cs.paddingBottom);
    var k = cs.boxSizing === 'border-box' ? 0 : bord + pad;
    var ouvrir = !d.open, de = d.offsetHeight;
    if (ouvrir) d.open = true;
    var vers = ouvrir ? d.offsetHeight : s.offsetHeight + nb(getComputedStyle(s).marginTop) + nb(getComputedStyle(s).marginBottom) + bord + pad;
    d.style.overflow = 'hidden';
    var a = d.animate([{ height: (de - k) + 'px' }, { height: (vers - k) + 'px' }], { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.25,.7,.2,1)' });
    d._anim = a;
    a.onfinish = a.oncancel = function () { if (d._anim !== a && d._anim) return; if (!ouvrir && a.playState === 'finished') d.open = false; d.style.overflow = ''; d._anim = null; };
  });
})();
