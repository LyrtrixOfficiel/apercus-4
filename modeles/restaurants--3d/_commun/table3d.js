/* Restaurants, archétype 3D « La table dressée » (restaurants--3d, 05/12/2026).
   Toute la maquette : la page est écrite ici à partir de window.FICHE (voir _outils/generer.py), puis la scène 3D
   (table-scene.js) lit window.TABLE. Chaque page est un moment du repas ; le défilement fait tourner la caméra autour
   de la table et passer la lumière de midi au soir. Rien n'est envoyé : la demande part par SMS ou courriel depuis le
   téléphone du visiteur. La maquette ne lit jamais prefers-reduced-motion ; ?calme=1 coupe le mouvement. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  var CHARGE = H.classList.contains('chargement');   // l'ouverture (voir tout en bas) ; ?sansbonjour et ?calme=1 la sautent

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nbsp(s) { return e(s).replace(/(\d) (h|€)/g, '$1&nbsp;$2').replace(/h (\d)/g, 'h&nbsp;$1').replace(/ (:|\?|!|;)/g, '&nbsp;$1').replace(/(\d\d) (?=\d\d)/g, '$1&nbsp;'); }
  function telLien(n) { var c = String(n || '').replace(/[^\d+]/g, ''); if (c.charAt(0) === '0') c = '+33' + c.slice(1); return c; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lisse(t) { t = borne(t, 0, 1); return t * t * (3 - 2 * t); }
  function mel(a, b, t) { return a + (b - a) * t; }
  // les mots d'un titre, chacun insécable (jamais coupé au milieu)
  function mots(t) { return String(t).replace(/ ([?!:;»])/g, ' $1').replace(/(«) /g, '$1 ').split(' ').map(function (m, i) { return '<span class="mo"><span style="--i:' + i + '">' + e(m) + '</span></span>'; }).join(' '); }

  /* ---------------- les réglages de la palette : couleurs du site et matières de la scène ---------------- */
  var PAL = {
    lin: { nappe: '#f2eee6', faience: '#f7f4ee', decor: '#27457e', mur: '#e7dfd1', lambris: '#cdbfaa', sol: '#86694f', menuiserie: '#f1ede6', fond: '#e9e2d6', fondSoir: '#17181d' },
    vichy: { motif: 'vichy', nappe: '#f6f1e8', carreau: '#b3302b', faience: '#f7f4ee', decor: '#1f4a37', mur: '#ece3cf', lambris: '#6a4532', sol: '#6f5038', menuiserie: '#2f4a3c', fond: '#ebe2d0', fondSoir: '#181512' },
    sauge: { nappe: '#cdd5c1', serviette: '#f0ece2', faience: '#eee7d8', decor: '#7b6448', moucheture: '1.0', faienceMate: true, liseré: false, bordPlein: true, mur: '#e6e2d4', lambris: '#a3ae96', sol: '#8b7357', menuiserie: '#eae6da', fond: '#e4e3d6', fondSoir: '#141712' },
    rouille: { nappe: '#d39a6c', serviette: '#f1e8da', faience: '#f1e9da', decor: '#8a3e1e', mur: '#ecdfcd', lambris: '#7d4c31', sol: '#77573e', menuiserie: '#efe6d8', fond: '#eadccb', fondSoir: '#1a1310' },
    encre: { nappe: '#3b3e45', serviette: '#53565e', faience: '#1d1d20', decor: '#c9a25a', faienceMate: true, liseré: false, bordPlein: true, laiton: '#c9a25a', argent: '#cfcac0', mur: '#34353a', lambris: '#26272b', sol: '#3f3127', menuiserie: '#2b2c31', fond: '#2a2b30', fondSoir: '#0f1013' }
  };
  // ?palette=sauge (lin, vichy, sauge, rouille, encre) montre une autre nappe sans régénérer la page
  var pq = Q.match(/[?&]palette=(\w+)/);
  if (pq && PAL[pq[1]]) H.setAttribute('data-palette', pq[1]);
  var PALETTE = H.getAttribute('data-palette') || 'lin';
  if (!PAL[PALETTE]) PALETTE = 'lin';

  /* ---------------- le restaurant ---------------- */
  var NOM = F.nom || 'Votre restaurant';
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var METIER = maj(F.metier || 'Restaurant');
  var LIGNE = METIER + (VILLE ? ' à ' + VILLE : '');
  var PREST = F.prestations || [];
  var MOBILE = F.mobile || '', FIXETEL = F.fixe || '';
  var TEL = MOBILE || FIXETEL;
  var MAIL = F.mail || '';
  var DISP = F.disposition || 'a';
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
  var INITIALES = NOM.replace(/^(le|la|les|l’|l'|au|aux|chez|brasserie|bistrot|restaurant|auberge)\s+/i, '').split(/[\s’'-]+/).filter(function (m) { return m && !/^(du|de|des|la|le|les|et|à|au|aux|d)$/i.test(m); }).slice(0, 2).map(function (m) { return m.charAt(0).toUpperCase(); }).join('');

  /* ---------------- les photos ---------------- */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();
  var CAD = F.cad || {};
  function estPro(k) { return k && typeof k === 'object'; }
  function src(k, petit) { return estPro(k) ? k.f : '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function img(k, alt, tailles, cls) {
    if (!k) return '';
    var s = estPro(k) ? ' src="' + e(k.f) + '"' : ' src="' + src(k, true) + '" srcset="' + src(k, true) + ' 800w, ' + src(k) + ' 1600w" sizes="' + (tailles || '50vw') + '"';
    var pos = !estPro(k) && CAD[k] ? ' style="object-position:' + CAD[k] + '"' : '';
    return '<img' + s + ' alt="' + e(alt || '') + '" loading="lazy" decoding="async"' + pos + (cls ? ' class="' + cls + '"' : '') + '>';
  }
  // les photos du restaurant passent d'abord : chaque emplacement prend la suivante, sinon l'illustration prévue
  var proRestant = PRO.slice();
  function prendre(cle, forme) {
    if (proRestant.length) {
      var i = 0;
      if (forme) { for (var k = 0; k < proRestant.length; k++) { var p = proRestant[k], h = p.h > p.l * 1.05; if ((forme === 'haut') === h) { i = k; break; } } }
      return proRestant.splice(i, 1)[0];
    }
    return PH[cle];
  }
  function photo(k, alt, cls, tailles, leg) {
    if (!k) return '';
    var ill = estPro(k) ? '' : '<span class="ill">photo d’illustration</span>';
    return '<figure class="ph ' + (cls || '') + '"><div class="ph-c">' + img(k, alt, tailles) + '</div>' + (leg || ill ? '<figcaption>' + (leg ? '<span>' + leg + '</span>' : '') + ill + '</figcaption>' : '') + '</figure>';
  }

  /* ---------------- l'heure de Paris (ou ?date=AAAA-MM-JJTHH:MM pour vérifier) ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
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
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (m >= r[0] && m < r[1]) return { ouvert: true, txt: 'Ouvert ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ', jusqu’à ' + hTxt(r[1]) }; }
    for (k = 0; k < HOR[j].length; k++) { r = HOR[j][k]; if (r[0] > m) return { ouvert: false, txt: 'Fermé pour l’instant, on ouvre ' + (service(r) === 'midi' ? 'ce midi' : 'ce soir') + ' à ' + hTxt(r[0]) }; }
    for (var n = 1; n <= 7; n++) {
      var jj = (j + n) % 7;
      if (HOR[jj].length) { r = HOR[jj][0]; return { ouvert: false, txt: 'Fermé pour l’instant, on rouvre ' + (n === 1 ? 'demain' : JOURS[jj]) + (service(r) === 'midi' ? ' midi' : ' soir') + ', à ' + hTxt(r[0]) }; }
    }
    return null;
  }
  var ST = statut();
  function etatHtml(cls) {
    if (ST) return '<p class="etat ' + (ST.ouvert ? 'ouvert' : 'ferme') + (cls ? ' ' + cls : '') + '"><span class="pastille" aria-hidden="true"></span>' + nbsp(ST.txt) + '</p>';
    return '<p class="etat attente' + (cls ? ' ' + cls : '') + '"><span class="pastille" aria-hidden="true"></span>Ici : « ouvert » ou « fermé », calculé d’après vos horaires</p>';
  }
  function servicesDu(j) {
    if (!HOR) return [{ s: 'midi', r: null }, { s: 'soir', r: null }];
    var l = [];
    HOR[j].forEach(function (r) { var s = service(r); if (!l.some(function (x) { return x.s === s; })) l.push({ s: s, r: r }); });
    return l;
  }
  // l'heure réelle donne la lumière de la page « Venir » : midi en journée, la bougie le soir
  var HEURE_REELLE = NOW.min >= 18 * 60 + 30 || NOW.min < 7 * 60 ? 1 : NOW.min >= 16 * 60 ? 0.45 : 0;

  /* ---------------- les mots, selon la maison ---------------- */
  var TXT = {
    traditionnel: {
      mot: 'Une maison où l’on reçoit comme chez soi : des recettes qui ont fait leurs preuves, des produits choisis, et le temps qu’il faut pour bien faire.',
      cuisine: 'Les fonds frémissent depuis le matin, les viandes reposent, les légumes du jour attendent sur le billot. Une cuisine de tradition demande des heures : on les lui donne.',
      soir: 'Le soir, la salle se fait plus douce : on s’attarde sur un verre, un dessert, un dernier café.',
      salle: 'Des nappes repassées, de la vaisselle qui a de l’âge, une salle à taille humaine où l’on vous reçoit par votre nom.'
    },
    bistrot: {
      mot: 'Une cuisine de marché, des assiettes franches, et une salle où l’on se sent vite chez soi. La nappe est mise, la carafe est fraîche : il ne manque que vous.',
      cuisine: 'Le matin, les cagettes arrivent et les casseroles se mettent à chanter. On épluche, on taille, on goûte. À midi, tout est prêt pour le premier couvert.',
      soir: 'Le soir, le bistrot baisse la lumière : on partage une bouteille, et la cuisine envoie les derniers plats du jour.',
      salle: 'Des tables serrées comme il faut, le bruit joyeux des couverts, le plat du jour annoncé de vive voix.'
    },
    brasserie: {
      mot: 'Les grands classiques, servis comme il faut, du premier café au dernier couvert : la viande saisie, la sauce faite, les frites croustillantes.',
      cuisine: 'Une brigade qui tourne comme une horloge : la mise en place commence tôt, pour que chaque assiette sorte pareille, au premier comme au dernier service.',
      soir: 'Le soir, la grande salle s’allume. On vient dîner après le spectacle, en famille ou entre amis : il y a toujours une table.',
      salle: 'Une grande salle, des banquettes, des miroirs, et ce va-et-vient qui fait la vie d’une brasserie.'
    },
    monde: {
      mot: 'Une cuisine de famille, venue de loin et faite ici, avec les épices justes et le goût du partage.',
      cuisine: 'Les épices torréfiées le matin, les sauces qui mijotent, les recettes transmises de main en main : une cuisine sincère, préparée chaque jour.',
      soir: 'Le soir, on vient partager : les plats au milieu de la table, la bougie, et le temps de goûter à tout.',
      salle: 'Une salle chaleureuse, où l’on vous explique chaque plat et où l’on vous propose de goûter.'
    }
  }[TYPE];
  var NOM_TYPE = { traditionnel: 'restaurant', bistrot: 'bistrot', brasserie: 'brasserie', monde: 'restaurant' }[TYPE];

  /* ---------------- la carte : celle de la fiche, sinon un exemple annoncé comme tel (jamais de prix inventé) ---------------- */
  var SAISON = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][NOW.mois];
  var EX = {
    // [nom, quelques mots, photo]
    hiver: [[['Velouté de potimarron', 'crème crue, graines torréfiées', 'entree-03'], ['Velouté de panais', 'huile d’herbes', 'entree-04'], ['Carpaccio de saison', 'radis, agrumes, herbes', 'entree-02']],
      [['Joue de bœuf braisée', 'au vin rouge, purée maison', 'plat-03'], ['Magret de canard', 'jus réduit, légumes glacés', 'plat-07'], ['Pièce de bœuf', 'pommes rôties, sauce au vin', 'plat-10']],
      [['Tartelette au chocolat', 'éclats de noisette', 'dessert-01'], ['Poire pochée', 'au vin épicé, glace vanille', 'dessert-08'], ['Tarte aux fruits rouges', 'pâte sablée', 'dessert-05']]],
    printemps: [[['Asperges vertes', 'citron, huile d’olive', 'entree-08'], ['Asperges rôties', 'tomates cerises, herbes', 'entree-07'], ['Velouté du jour', 'selon le marché', 'entree-01']],
      [['Volaille rôtie', 'brocolis, jus court', 'plat-05'], ['Pavé de saumon', 'épinards, beurre blanc', 'entree-09'], ['Ravioles maison', 'beurre aux herbes', 'plat-01']],
      [['Tarte aux fraises', 'crème pâtissière', 'dessert-03'], ['Tartelette aux fruits', 'crème légère', 'dessert-02'], ['Tarte aux framboises', 'pâte sablée', 'dessert-04']]],
    ete: [[['Gaspacho', 'tomates du marché, croûtons', 'entree-01'], ['Asperges rôties', 'tomates cerises, herbes', 'entree-07'], ['Carpaccio de saison', 'radis, agrumes, herbes', 'entree-02']],
      [['Filet de poisson', 'sauce au beurre, légumes verts', 'plat-08'], ['Pavé de bœuf', 'légumes rôtis', 'plat-11'], ['Pâtes fraîches', 'à la tomate et au basilic', 'plat-12']],
      [['Tarte aux pêches', 'amandes effilées', 'dessert-06'], ['Tarte aux fraises', 'crème pâtissière', 'dessert-03'], ['Tartelette aux fruits', 'crème légère', 'dessert-02']]],
    automne: [[['Velouté de panais', 'huile d’herbes', 'entree-04'], ['Velouté de potimarron', 'crème crue, graines torréfiées', 'entree-03'], ['Carpaccio de saison', 'radis, agrumes, herbes', 'entree-02']],
      [['Épaule d’agneau confite', 'jus au thym', 'plat-09'], ['Joue de bœuf braisée', 'au vin rouge, purée maison', 'plat-03'], ['Volaille rôtie', 'légumes d’automne', 'plat-05']],
      [['Poire pochée', 'au vin épicé, glace vanille', 'dessert-08'], ['Feuilleté aux pêches', 'crème légère', 'dessert-07'], ['Tartelette au chocolat', 'éclats de noisette', 'dessert-01']]]
  };
  var EX_BRASSERIE = [[['Velouté du jour', 'selon le marché', 'entree-01'], ['Carpaccio de saison', 'radis, agrumes, herbes', 'entree-02'], ['Asperges vertes', 'en saison, citron', 'entree-08']],
    [['Pièce du boucher', 'pommes rôties, sauce au vin', 'plat-10'], ['Pavé de bœuf', 'légumes rôtis, sauce au poivre', 'plat-11'], ['Filet de poisson', 'sauce au beurre', 'plat-08'], ['Volaille rôtie', 'jus court', 'plat-05']],
    [['Tartelette au chocolat', 'éclats de noisette', 'dessert-01'], ['Tarte aux fruits de saison', 'pâte sablée', 'dessert-05'], ['Poire pochée', 'glace vanille', 'dessert-08']]];
  var EX_MONDE = {
    indienne: [[['Samoussas', 'légumes épicés, chutney de menthe'], ['Pakoras', 'beignets d’oignon'], ['Dal', 'lentilles corail au cumin']], [['Poulet tikka masala', 'riz basmati'], ['Agneau korma', 'sauce aux amandes'], ['Biryani de légumes', 'raïta']], [['Kulfi', 'glace à la pistache'], ['Gulab jamun', 'au sirop de rose'], ['Lassi à la mangue', '']]],
    marocaine: [[['Harira', 'lentilles et pois chiches'], ['Briouates', 'feuilletés au fromage'], ['Zaalouk', 'aubergines et tomates']], [['Couscous royal', 'légumes, bouillon'], ['Tajine d’agneau', 'pruneaux et amandes'], ['Pastilla au poulet', 'cannelle']], [['Cornes de gazelle', ''], ['Pastilla au lait', ''], ['Thé à la menthe', 'et pâtisseries']]],
    libanaise: [[['Houmous', 'huile d’olive, paprika'], ['Taboulé', 'persil, menthe, citron'], ['Falafels', 'sauce tahini']], [['Chich taouk', 'poulet mariné'], ['Kafta grillée', 'bœuf, persil, oignon'], ['Assiette de mezzés', 'à partager']], [['Baklawa', 'pistache et miel'], ['Mouhallabieh', 'fleur d’oranger'], ['Achta', 'crème et pistache']]],
    vietnamienne: [[['Nems', 'salade et menthe'], ['Rouleaux de printemps', 'crevettes, herbes fraîches'], ['Salade de papaye verte', '']], [['Phở au bœuf', 'bouillon parfumé'], ['Bò bún', 'vermicelles, bœuf sauté'], ['Porc au caramel', 'riz blanc']], [['Perles de coco', ''], ['Banane flambée', ''], ['Chè', 'haricots et lait de coco']]]
  };
  var CARTE_FICHE = F.carte ? [F.carte.entrees || [], F.carte.plats || [], F.carte.desserts || []] : null;
  var CARTE = (function () {
    if (CARTE_FICHE) return CARTE_FICHE.map(function (l) { return l.map(function (x) { return [x.nom || '', x.desc || x.description || '', null, x.prix || '']; }); });
    if (TYPE === 'brasserie') return EX_BRASSERIE;
    if (TYPE === 'monde') return EX_MONDE[CUISINE] || [[['Ici, votre entrée', 'quelques mots pour la décrire'], ['Ici, une autre entrée', '']], [['Ici, votre plat', 'quelques mots pour le décrire'], ['Ici, un autre plat', '']], [['Ici, votre dessert', ''], ['Ici, un autre dessert', '']]];
    return EX[['hiver', 'printemps', 'ete', 'automne'][SAISON]];
  })();
  var COURS = [['Les entrées', 'En entrée'], ['Les plats', 'Puis'], ['Les desserts', 'Pour finir']];
  var MARCHE = [
    ['poireau', 'chou', 'endive', 'céleri', 'clémentine', 'orange', 'Saint-Jacques'], ['poireau', 'chou-fleur', 'endive', 'panais', 'pomme', 'poire', 'cabillaud'],
    ['épinard', 'poireau', 'radis', 'carotte', 'pomme', 'rhubarbe'], ['asperge', 'radis', 'petits pois', 'épinard', 'agneau', 'fraise'],
    ['asperge', 'petits pois', 'fève', 'artichaut', 'fraise', 'rhubarbe'], ['courgette', 'fève', 'petits pois', 'cerise', 'fraise', 'abricot'],
    ['tomate', 'courgette', 'aubergine', 'haricot vert', 'pêche', 'abricot'], ['tomate', 'poivron', 'aubergine', 'melon', 'figue', 'mûre'],
    ['figue', 'raisin', 'champignon', 'courge', 'prune', 'pomme'], ['courge', 'cèpe', 'châtaigne', 'poire', 'pomme', 'coing'],
    ['potiron', 'chou', 'poireau', 'châtaigne', 'poire', 'Saint-Jacques'], ['chou', 'endive', 'topinambour', 'clémentine', 'huître', 'Saint-Jacques']][NOW.mois];

  /* ---------------- les poses de la caméra (degrés autour de la table, distance, hauteur, point visé, champ) ---------------- */
  var POSES = {
    arrivee: { a: 8, d: 3.0, h: 3.0, c: [0, 0.6, 0], f: 36 },
    accueil: { a: 24, d: 2.05, h: 1.5, c: [0, 0.77, 0.08], f: 34 },
    verres: { a: -16, d: 1.05, h: 1.0, c: [0.04, 0.86, -0.1], f: 34 },
    large: { a: 36, d: 2.5, h: 1.9, c: [0, 0.72, 0], f: 34 },
    dessus: { a: 0, d: 0.55, h: 2.15, c: [0, 0.74, 0.02], f: 38 },
    assiette: { a: 0, d: 0.7, h: 1.62, c: [0, 0.75, 0.36], f: 32 },
    verre: { a: 58, d: 1.1, h: 1.05, c: [0.1, 0.87, 0.24], f: 30 },
    fenetre: { a: -62, d: 1.35, h: 1.0, c: [0.05, 0.85, -0.45], f: 36 },
    bougie: { a: -32, d: 1.15, h: 1.12, c: [0.05, 0.92, -0.05], f: 34 },
    soir: { a: -42, d: 2.05, h: 1.5, c: [0, 0.78, 0], f: 34 },
    reserver: { a: 18, d: 2.1, h: 2.25, c: [0, 0.72, 0], f: 34 },
    venir: { a: 52, d: 2.3, h: 1.55, c: [0, 0.8, -0.25], f: 34 }
  };

  /* ---------------- les morceaux de la page ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var PAGES = [['table', 'La table', 'Midi'], ['carte', 'La carte', 'On passe à table'], ['cuisine', 'La cuisine', 'Le matin'], ['soir', 'Le soir', 'La bougie s’allume'], ['reserver', 'Réserver', 'Votre table'], ['venir', 'Venir', 'Nous trouver']];
  var COTE = DISP === 'b' ? 'd' : 'g';             // le côté du texte sur la scène (la table va de l'autre côté)
  var AUTRE = COTE === 'g' ? 'd' : 'g';
  function plan(id, pose, opts, contenu) {
    opts = opts || {};
    var at = ' data-pose="' + pose + '"' + (opts.heure != null ? ' data-heure="' + opts.heure + '"' : '') + (opts.vin != null ? ' data-vin="' + opts.vin + '"' : '') + (opts.n != null ? ' data-n="' + opts.n + '"' : '');
    var cote = opts.cote || COTE;
    return '<section class="plan cote-' + cote + (opts.cls ? ' ' + opts.cls : '') + '"' + (id ? ' id="' + id + '"' : '') + at + (opts.h ? ' style="--h:' + opts.h + '"' : '') + '>' +
      (opts.reperes || '') + '<div class="voile" aria-hidden="true"></div><div class="colle"><div class="bloc">' + contenu + '</div></div></section>';
  }
  function repere(pose, opts) { opts = opts || {}; return '<span class="repere" data-pose="' + pose + '"' + (opts.heure != null ? ' data-heure="' + opts.heure + '"' : '') + (opts.vin != null ? ' data-vin="' + opts.vin + '"' : '') + ' style="top:' + opts.top + '"></span>'; }
  function moment(t) { return '<p class="moment ap">' + e(t) + '</p>'; }
  function boutonsContact(cls) {
    var h = '<div class="boutons ' + (cls || '') + '"><a class="bt plein-bt" href="#reserver" data-page="reserver">Réserver une table</a>';
    if (TEL) h += '<a class="bt creux" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>';
    return h + '</div>';
  }
  function prixHtml(p) { return p ? '<span class="prix">' + nbsp(String(p).replace(/\s*€$/, '') + ' €') + '</span>' : '<span class="prix vide" title="ici, votre prix"><i></i>€</span>'; }
  function prochainsOuverts(n) {
    var l = [];
    for (var i = 0; i < 21 && l.length < n; i++) {
      var x = jourPlus(i), sv = servicesDu(x.j);
      if (!sv.length) continue;
      if (i === 0) sv = sv.filter(function (s) { return s.r ? s.r[1] - 45 > NOW.min : NOW.min < (s.s === 'midi' ? 13 * 60 + 30 : 21 * 60); });
      if (!sv.length) continue;
      l.push({ x: x, sv: sv });
    }
    return l;
  }
  function jourNom(x) { return x.n === 0 ? 'Aujourd’hui' : x.n === 1 ? 'Demain' : maj(JOURS[x.j]) + ' ' + x.jour; }

  /* ===================== I. La table (l'accueil, midi) ===================== */
  function pageTable() {
    var desc = F.description || TXT.mot;
    var h = '';
    var accroche = '<p class="sur ap">' + e(LIGNE) + '</p>';
    var nom = '<h1 class="nom titre-mots">' + mots(NOM) + '</h1>';
    if (DISP === 'c') {
      h += plan('', 'accueil', { heure: 0, cls: 'heros heros-c', cote: 'b' }, '<div class="hc-haut">' + moment('Midi, la table est mise.') + '</div><div class="hc-bas">' + accroche + nom +
        '<div class="hc-l">' + etatHtml('ap') + boutonsContact('ap') + '</div></div>');
    } else {
      h += plan('', 'accueil', { heure: 0, cls: 'heros' }, moment('Midi, la table est mise.') + accroche + nom + etatHtml('ap') + '<p class="chapo ap">' + e(desc) + '</p>' + boutonsContact('ap') +
        '<p class="defiler ap" aria-hidden="true"><span></span>Faites défiler : on fait le tour de la table</p>');
    }
    // la maison, au ras des verres
    h += plan('', 'verres', { heure: 0.05, h: '150vh', cote: AUTRE }, '<p class="kick ap">La maison</p><blockquote class="grand ap">' + e(DISP === 'c' && F.description ? F.description : TXT.salle) + '</blockquote>' +
      (F.description && DISP !== 'c' ? '' : '') + '<p class="petit ap">' + e(NOM) + ', ' + e(NOM_TYPE) + (VILLE ? ' à ' + e(VILLE) : '') + (F.dans ? ', ' + e(F.dans) : '') + '.</p>');
    // les photos du restaurant d'abord, s'il y en a
    if (PRO.length >= 3) {
      h += '<section class="plein chez"><div class="enveloppe"><p class="kick ap">' + e(NOM) + '</p><h2 class="t2 titre-mots">' + mots('La salle, la cuisine, la table') + '</h2><div class="mur">' +
        PRO.slice(0, 9).map(function (p, i) { return '<figure class="mur-p ap" style="--r:' + (p.l / p.h).toFixed(3) + ';--d:' + (i % 3) + '"><img src="' + e(p.f) + '" alt="Chez ' + e(NOM) + '" loading="lazy" decoding="async"></figure>'; }).join('') +
        '</div></div></section>';
    }
    // ce qui arrive sur la table : l'entrée, le plat, le dessert, en vraies photos
    var trio = [0, 1, 2].map(function (c) { var l = CARTE[c] || []; for (var i = 0; i < l.length; i++) if (l[i][2]) return l[i]; return null; });
    if (trio.every(Boolean)) {
      h += '<section class="plein service"><div class="enveloppe"><p class="kick ap">Ce qui arrive sur la table</p><h2 class="t2 titre-mots">' + mots('Une entrée, un plat, un dessert.') + '</h2>' +
        '<div class="trio">' + trio.map(function (x, i) {
          return '<figure class="tr tr' + i + ' ap" style="--d:' + i + '"><div class="ph-c">' + img(x[2], x[0], '(max-width: 760px) 90vw, 32vw') + '</div><figcaption><span class="tr-q">' + COURS[i][1] + '</span><span class="tr-n">' + e(x[0]) + '</span><span class="tr-d">' + e(x[1]) + '</span></figcaption></figure>';
        }).join('') + '</div><p class="note ap">Exemples de saison et photos d’illustration : ici, vos plats, vos photos et votre carte. <a href="#carte" data-page="carte">Voir la carte</a></p></div></section>';
    }
    // midi ou soir : le visiteur change la lumière de la table
    var sv = [servicesDu(NOW.j)];
    var midi = null, soir = null;
    if (HOR) HOR.forEach(function (j) { j.forEach(function (r) { if (service(r) === 'midi' && !midi) midi = r; if (service(r) === 'soir' && !soir) soir = r; }); });
    h += plan('services', 'large', { heure: 0, h: '130vh', cls: 'services' }, '<p class="kick ap">Le déjeuner, le dîner</p><h2 class="t2 titre-mots">' + mots('Midi ou soir ?') + '</h2>' +
      '<div class="bascule ap" role="group" aria-label="La lumière de la table"><button type="button" class="bs" data-h="0" aria-pressed="true"><b>Le déjeuner</b><span>' + (HOR ? (midi ? nbsp(plage(midi)) : 'pas de service le midi') : 'ici, vos horaires') + '</span></button>' +
      '<button type="button" class="bs" data-h="1" aria-pressed="false"><b>Le dîner</b><span>' + (HOR ? (soir ? nbsp(plage(soir)) : 'pas de service le soir') : 'ici, vos horaires') + '</span></button></div>' +
      '<p class="petit ap">Touchez l’un ou l’autre : la lumière de la table change. ' + (HOR ? 'Les jours de fermeture sont dans « Venir ».' : 'Vos horaires de chaque jour s’afficheront ici.') + '</p>');
    // la salle et ce que la maison propose
    var pS = prendre('salle', 'large'), pS2 = prendre('salle2', 'haut');
    var prest = [];
    if (a('terrasse')) prest.push(['La terrasse', 'Aux beaux jours, la table se met dehors.']);
    if (a('groupes')) prest.push(['Les groupes', 'Repas de famille, anniversaires, équipes : on vous prépare la grande table.']);
    if (a('privatisation')) prest.push(['La salle pour vous', 'Toute la salle, rien que pour votre soirée.']);
    if (a('emporter')) prest.push(['À emporter', 'Les plats du jour, à emporter chez vous.']);
    if (a('fait-maison')) prest.push(['Fait maison', 'Tout est préparé ici, à partir de produits bruts.']);
    h += '<section class="plein salle"><div class="enveloppe salle-g"><div class="salle-t"><p class="kick ap">La salle</p><h2 class="t2 titre-mots">' + mots('On vous attendait.') + '</h2><p class="texte ap">' + (DISP === 'c' && F.description ? e(TXT.salle) : 'Ici, quelques mots sur votre salle&nbsp;: le nombre de couverts, la terrasse, le coin au calme.') + '</p>' +
      (prest.length ? '<ul class="prest">' + prest.map(function (p, i) { return '<li class="ap" style="--d:' + i + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></li>'; }).join('') + '</ul>' : '') + '</div>' +
      photo(pS, 'La salle', 'salle-p1 ap', '(max-width: 760px) 92vw, 46vw') + photo(pS2, 'Une table', 'salle-p2 ap', '(max-width: 760px) 60vw, 22vw') + '</div></section>';
    // l'appel
    var pr = prochainsOuverts(3);
    h += '<section class="plein appel"><div class="enveloppe"><p class="kick ap">Une table vous attend</p><p class="appel-t titre-mots">' + mots('Combien serez-vous ?') + '</p>' +
      '<div class="appel-j ap">' + pr.map(function (x) { return '<a href="#reserver" data-page="reserver" class="aj"><b>' + jourNom(x.x) + '</b><span>' + x.sv.map(function (s) { return s.s === 'midi' ? 'midi' : 'soir'; }).join(' et ') + '</span></a>'; }).join('') + '</div>' +
      boutonsContact('ap') + '</div></section>';
    return h;
  }

  /* ===================== II. La carte ===================== */
  function pageCarte() {
    var h = plan('', 'dessus', { heure: 0.05, cls: 'entree-page' }, moment('12 h 40, on passe à table.') + '<h1 class="t1 titre-mots">' + mots('De l’entrée au dessert.') + '</h1>' +
      '<p class="chapo ap">' + (CARTE_FICHE ? 'La carte de la maison, telle qu’elle est aujourd’hui.' : 'Elle suit le marché et la saison. Voici un exemple de ce qu’elle pourrait dire : ici, vos plats et vos prix.') + '</p>');
    h += '<section class="plein carte"><div class="enveloppe">';
    COURS.forEach(function (c, i) {
      var l = CARTE[i] || [];
      var ph = null; for (var k = 0; k < l.length; k++) if (l[k][2]) { ph = l[k][2]; break; }
      h += '<div class="cours cours' + i + (ph ? '' : ' sans-ph') + '"><div class="cours-t"><h2 class="t2 titre-mots">' + mots(c[0]) + '</h2><ul class="plats">' + l.map(function (x, j) {
        return '<li class="plat ap" style="--d:' + j + '"' + (x[2] ? ' data-ph="' + x[2] + '"' : '') + ' tabindex="' + (x[2] ? '0' : '-1') + '"><span class="pn">' + e(x[0]) + '</span>' + prixHtml(x[3]) + (x[1] ? '<span class="pd">' + e(x[1]) + '</span>' : '') + '</li>';
      }).join('') + '</ul></div>' + (ph ? '<figure class="cours-ph ap"><div class="ph-c">' + img(ph, l[0][0], '(max-width: 760px) 92vw, 40vw') + '</div><figcaption><span class="cp-n">' + e(l[0][0]) + '</span><span class="ill">photo d’illustration</span></figcaption></figure>' : '') + '</div>';
    });
    h += '<p class="note ap">' + (CARTE_FICHE ? 'Allergènes : la liste est à votre disposition, demandez-la.' : 'Carte d’exemple, de saison : ici, vos plats et vos prix. Les allergènes sont indiqués sur demande.') + '</p></div></section>';
    // le vin qu'on verse au défilement
    h += plan('', 'verre', { heure: 0.1, vin: 0, h: '190vh', cls: 'vin', cote: AUTRE, reperes: repere('verre', { vin: 0.78, heure: 0.15, top: '78%' }) },
      '<p class="kick ap">Le vin</p><h2 class="t2 titre-mots">' + mots('On vous sert un verre ?') + '</h2>' +
      '<ul class="vins ap"><li><b>Au verre</b>' + prixHtml('') + '</li><li><b>En carafe</b>' + prixHtml('') + '</li><li><b>À la bouteille</b>' + prixHtml('') + '</li></ul>' +
      '<p class="petit ap">Ici, votre carte des vins : les blancs, les rouges, les bulles, et ce que vous conseillez avec le plat du jour.</p>');
    // la formule du midi, avec ses trous honnêtes
    h += '<section class="plein formule"><div class="enveloppe"><div class="fo-g"><div><p class="kick ap">Le midi</p><h2 class="t2 titre-mots">' + mots('La formule du jour') + '</h2></div>' +
      '<ul class="fo-l ap"><li><span>Entrée et plat, ou plat et dessert</span>' + prixHtml('') + '</li><li><span>Entrée, plat et dessert</span>' + prixHtml('') + '</li><li><span>Le plat du jour</span>' + prixHtml('') + '</li></ul></div>' +
      '<p class="note ap">Ici, vos menus et vos prix ; rien n’est inventé.</p>' + boutonsContact('ap') + '</div></section>';
    return h;
  }

  /* ===================== III. La cuisine ===================== */
  function pageCuisine() {
    var h = plan('', 'fenetre', { heure: 0, cls: 'entree-page' }, moment('Le matin, avant le premier couvert.') + '<h1 class="t1 titre-mots">' + mots('Les fourneaux.') + '</h1><p class="chapo ap">' + e(TXT.cuisine) + '</p>');
    var c1 = prendre('cuisineA', 'haut'), c2 = prendre('cuisineB'), c3 = prendre('cuisineC', 'haut');
    h += '<section class="plein cuisine"><div class="enveloppe cu-g">' + photo(c1, 'En cuisine', 'cu-p1 ap', '(max-width: 760px) 92vw, 34vw') +
      '<div class="cu-t"><p class="kick ap">Le geste</p><h2 class="t2 titre-mots">' + mots('Tout part d’ici.') + '</h2><p class="texte ap">' + (a('fait-maison') ? 'Tout est fait maison, à partir de produits bruts : ' : '') + 'les sauces, les fonds, les desserts. Une cuisine qui se prépare le matin pour être servie à midi, et qui recommence le soir.</p></div>' +
      photo(c2, 'La mise en place', 'cu-p2 ap', '(max-width: 760px) 92vw, 30vw') + photo(c3, 'Le dressage', 'cu-p3 ap', '(max-width: 760px) 60vw, 20vw') + '</div></section>';
    var m1 = PH.marche1, m2 = PH.marche2;
    h += '<section class="plein marche"><div class="enveloppe ma-g"><div class="ma-t"><p class="kick ap">Le marché de ' + MOIS[NOW.mois] + '</p><h2 class="t2 titre-mots">' + mots('Ce que la saison apporte') + '</h2>' +
      '<p class="ma-l ap">' + MARCHE.map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + '</p>' +
      '<p class="texte ap">Les producteurs du coin, les arrivages du jour : la carte suit ce qu’il y a de meilleur. <em>Ici, le nom de vos producteurs et de leurs villages.</em></p></div>' +
      photo(m1, 'Le marché', 'ma-p1 ap', '(max-width: 760px) 92vw, 40vw') + photo(m2, 'Les légumes du jour', 'ma-p2 ap', '(max-width: 760px) 60vw, 24vw') + '</div></section>';
    var ps = PH.servir;
    h += '<section class="plein servir"><div class="enveloppe sr-g">' + photo(ps, 'Le service', 'sr-p ap', '(max-width: 760px) 92vw, 44vw') +
      '<div class="sr-t"><p class="kick ap">Le service</p><h2 class="t2 titre-mots">' + mots('Et puis on vous sert.') + '</h2><p class="texte ap">La carafe d’eau sans la demander, le pain qui revient, un conseil pour le vin. On vous laisse le temps, et l’on reste attentif.</p>' + boutonsContact('ap') + '</div></div></section>';
    return h;
  }

  /* ===================== IV. Le soir ===================== */
  function pageSoir() {
    var soir = null;
    if (HOR) HOR.forEach(function (j) { j.forEach(function (r) { if (service(r) === 'soir' && !soir) soir = r; }); });
    var h = plan('', 'soir', { heure: 0.25, h: '220vh', cls: 'entree-page soir-p', reperes: repere('bougie', { heure: 1, top: '62%' }) },
      moment('19 h 30, on allume la bougie.') + '<h1 class="t1 titre-mots">' + mots('Sans se presser.') + '</h1><p class="chapo ap">' + e(TXT.soir) + '</p>' +
      '<p class="petit ap">' + (HOR ? (soir ? 'Le dîner : ' + nbsp(plage(soir)) + '.' : 'Pas de service le soir : la maison vous reçoit à midi.') : 'Ici, vos horaires du soir.') + '</p>');
    var s1 = prendre('soirA', 'haut'), s2 = prendre('soirB'), s3 = prendre('soirC', 'haut');
    h += '<section class="plein soirees"><div class="enveloppe so-g">' + photo(s1, 'Un dîner', 'so-p1 ap', '(max-width: 760px) 92vw, 30vw') + photo(s2, 'La salle le soir', 'so-p2 ap', '(max-width: 760px) 92vw, 40vw') +
      '<div class="so-t"><p class="kick ap">Les soirées</p><h2 class="t2 titre-mots">' + mots('Rester encore un peu') + '</h2><p class="texte ap">Un dîner à deux, une table d’amis, un anniversaire : le soir, on ne regarde pas l’heure. On vous garde la table jusqu’au dernier café.</p></div>' +
      photo(s3, 'Une bougie', 'so-p3 ap', '(max-width: 760px) 60vw, 20vw') + '</div></section>';
    var occ = [['Un dîner à deux', 'la petite table près de la fenêtre'], ['Les anniversaires', 'le gâteau, les bougies, la chanson'], ['Les repas de famille', 'baptêmes, communions, retrouvailles']];
    if (a('groupes')) occ.push(['Les groupes', 'jusqu’à la grande tablée']);
    if (a('privatisation')) occ.push(['La salle privatisée', 'toute la maison pour votre soirée']);
    if (a('terrasse')) occ.push(['Les soirs d’été', 'à la terrasse, tard']);
    var pt = prendre('tablee'), pt2 = a('terrasse') ? prendre('terrasse') : null;
    h += '<section class="plein tablees"><div class="enveloppe tb-g"><div class="tb-t"><p class="kick ap">Les grandes tablées</p><h2 class="t2 titre-mots">' + mots('Pour les jours qui comptent') + '</h2>' +
      '<ul class="occ">' + occ.map(function (o, i) { return '<li class="ap" style="--d:' + i + '"><b>' + o[0] + '</b><span>' + o[1] + '</span></li>'; }).join('') + '</ul>' +
      '<p class="texte ap">Dites-nous combien vous serez et ce que vous fêtez : on vous prépare la table, le menu, et l’on vous rappelle.</p>' + boutonsContact('ap') + '</div>' +
      photo(pt, 'Une grande tablée', 'tb-p ap', '(max-width: 760px) 92vw, 46vw') + (pt2 ? photo(pt2, 'La terrasse', 'tb-p2 ap', '(max-width: 760px) 70vw, 26vw') : '') + '</div></section>';
    return h;
  }

  /* ===================== V. Réserver ===================== */
  function pageReserver() {
    var h = '<section class="plan resa cote-' + COTE + '" data-pose="reserver" data-heure="0" data-n="2"><div class="voile" aria-hidden="true"></div><div class="resa-g"><div class="resa-f">' +
      moment('Votre table.') + '<h1 class="t1 titre-mots">' + mots('Quand venez-vous ?') + '</h1>' +
      '<p class="chapo ap">Le nombre de couverts, le jour, l’heure : envoyez la demande' + (MAIL ? ' par SMS ou par courriel' : ' par SMS') + ', ' + e(NOM) + ' vous confirme la table.</p>' +
      '<div class="champ ap"><p class="lab" id="l-cv">Combien serez-vous ?</p><div class="couverts" role="group" aria-labelledby="l-cv" id="r-cv"></div><p class="aide" id="r-cv-a"></p></div>' +
      '<div class="champ ap"><p class="lab" id="l-j">Quel jour ?</p><div class="jours" role="group" aria-labelledby="l-j" id="r-j"></div></div>' +
      '<div class="champ ap"><p class="lab" id="l-s">Le déjeuner ou le dîner ?</p><div class="servs" role="group" aria-labelledby="l-s" id="r-s"></div><div class="heures" role="group" aria-label="Vers quelle heure" id="r-h"></div></div>' +
      '<div class="champ ap duo"><label><span class="lab">Votre nom</span><input id="r-nom" type="text" autocomplete="family-name" placeholder="Martin"></label>' +
      '<label><span class="lab">Un mot (facultatif)</span><input id="r-mot" type="text" placeholder="une chaise haute, un anniversaire…"></label></div>' +
      '<div class="message ap"><p class="lab">Votre message</p><p class="msg" id="r-msg" aria-live="polite"></p></div>' +
      '<div class="boutons envoi ap" id="r-env"></div><p class="petit ap">Le message s’ouvre sur votre téléphone, vous l’envoyez vous-même.</p>' +
      '</div></div></section>';
    return h;
  }

  /* ===================== VI. Venir ===================== */
  function pageVenir() {
    var h = plan('', 'venir', { heure: HEURE_REELLE, cls: 'entree-page' }, moment(HEURE_REELLE > 0.5 ? 'Ce soir, la bougie est allumée.' : 'La table vous attend.') + '<h1 class="t1 titre-mots">' + mots('Jusqu’à nous.') + '</h1>' +
      etatHtml('ap') + '<p class="chapo ap">' + (F.adresse ? e(F.adresse) : e(NOM) + (VILLE ? ', à ' + e(VILLE) : '') + '.') + '</p>');
    var com = (F.communes || []).filter(function (c) { return c !== VILLE; });
    h += '<section class="plein venir"><div class="enveloppe ve-g"><div class="ve-a"><p class="kick ap">L’adresse</p><p class="adresse ap">' + (F.adresse ? nbsp(F.adresse).replace(/, /, ',<br>') : '<span class="vide-t">Ici, votre adresse</span><br>' + e(VILLE)) + '</p>' +
      (F.adresse ? '<a class="bt creux ap" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(F.adresse) + '" target="_blank" rel="noopener">Ouvrir le plan</a>' : '') +
      '<div class="contacts ap">' + (MOBILE ? '<a href="tel:' + telLien(MOBILE) + '"><span>Portable</span>' + nbsp(MOBILE) + '</a>' : '') + (FIXETEL ? '<a href="tel:' + telLien(FIXETEL) + '"><span>Téléphone</span>' + nbsp(FIXETEL) + '</a>' : '') +
      (MAIL ? '<a href="mailto:' + e(MAIL) + '"><span>Courriel</span>' + e(MAIL) + '</a>' : '') + (F.instagram ? '<a href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener"><span>Instagram</span>@' + e(F.instagram) + '</a>' : '') +
      (F.facebook ? '<a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener"><span>Facebook</span>' + e(F.facebook) + '</a>' : '') + (!TEL && !MAIL ? '<p><span>Téléphone</span>Ici, votre numéro</p>' : '') + '</div>' +
      (com.length ? '<p class="petit ap">On vient aussi de ' + com.map(e).join(', ') + '.</p>' : '') + '</div>' +
      '<div class="ve-h ap"><p class="kick">Les horaires</p><table class="hor"><thead><tr><th></th><th>Le déjeuner</th><th>Le dîner</th></tr></thead><tbody>' + JOURS.map(function (j, i) {
        var cel = function (s) {
          if (!HOR) return '<td class="vide-t">ici</td>';
          var x = HOR[i].filter(function (r) { return service(r) === s; });
          return x.length ? '<td>' + x.map(function (r) { return nbsp(plage(r)); }).join('<br>') + '</td>' : '<td class="ferme">fermé</td>';
        };
        return '<tr' + (i === NOW.j ? ' class="auj"' : '') + '><th>' + maj(j) + (i === NOW.j ? '<small>aujourd’hui</small>' : '') + '</th>' + cel('midi') + cel('soir') + '</tr>';
      }).join('') + '</tbody></table>' + (HOR ? '' : '<p class="petit">Ici, vos horaires de chaque jour : ils décident aussi de « ouvert » ou « fermé » en haut de la page.</p>') + '</div>' +
      photo(prendre('venir', 'large'), 'La rue', 've-p ap', '(max-width: 760px) 92vw, 30vw') + '</div></section>';
    return h;
  }

  /* ===================== le pied de page, l'en-tête ===================== */
  function pied() {
    var credits = (F.credits || []).join(', ');
    return '<footer class="pied"><div class="enveloppe"><div class="pied-g"><div class="pied-nom"><span class="mono" aria-hidden="true">' + e(INITIALES) + '</span><p class="pn-n">' + e(NOM) + '</p><p class="pn-l">' + e(LIGNE) + '</p></div>' +
      '<nav class="pied-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="pied-plus"><p class="kick">Et autant de pages qu’il vous faut</p><p>Le menu des fêtes, la carte des vins complète, les bons cadeaux, la vente à emporter, les soirées à thème, les groupes et séminaires, l’actualité de la maison.</p></div></div>' +
      '<div class="pied-b"><p class="credits">Photos d’illustration : ' + e(credits) + ' (Pexels). La table en 3D est calculée en direct dans la page.</p>' +
      '<p class="apercu-b">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';
  }
  var corps = '<div id="scene" aria-hidden="true"></div><div class="repli" aria-hidden="true">' + img(PH.repli || PH.salle, '', '100vw') + '</div>' +
    '<div class="apercu"><p>Aperçu préparé pour ' + e(NOM) + ' : textes, photos, couleurs, pages, tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete" id="tete"><a class="tete-nom" href="#table" data-page="table"><b>' + e(NOM) + '</b><span>' + e(LIGNE) + '</span></a>' +
    '<nav class="tete-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<a class="bt plein-bt tete-r" href="#reserver" data-page="reserver">Réserver</a><button type="button" class="menu-b" id="menu-b" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
    '<div class="menu" id="menu" hidden><div class="menu-f"><nav aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page="' + p[0] + '"><span>' + p[2] + '</span>' + p[1] + '</a>'; }).join('') + '</nav>' +
    (TEL ? '<a class="bt creux" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>' : '') + '<button type="button" class="menu-x" id="menu-x">Fermer</button></div></div>' +
    '<main id="pages">' +
    '<div class="page" id="p-table" data-page-id="table">' + pageTable() + '</div>' +
    '<div class="page" id="p-carte" data-page-id="carte">' + pageCarte() + '</div>' +
    '<div class="page" id="p-cuisine" data-page-id="cuisine">' + pageCuisine() + '</div>' +
    '<div class="page" id="p-soir" data-page-id="soir">' + pageSoir() + '</div>' +
    '<div class="page" id="p-reserver" data-page-id="reserver">' + pageReserver() + '</div>' +
    '<div class="page" id="p-venir" data-page-id="venir">' + pageVenir() + '</div>' +
    '</main>' + pied() +
    '<div class="serviette" id="serviette" aria-hidden="true"><div class="sv-lin"><p class="sv-m"></p><p class="sv-t"></p><span class="sv-mono">' + e(INITIALES) + '</span></div></div>' +
    (CHARGE ? '<div class="ouv-lin" id="ouv-lin" aria-hidden="true"></div>' : '');
  D.body.insertAdjacentHTML('afterbegin', corps);
  // 10/12 : jamais de « ? » ou « : » seul en début de ligne (espace insécable devant)
  (function () { var tw = D.createTreeWalker(D.body, 4), n; while ((n = tw.nextNode())) { if (/ [:?!;»]|« /.test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) n.nodeValue = n.nodeValue.replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } })();

  /* ===================== la scène : window.TABLE ===================== */
  var TBL = window.TABLE = {
    ambiance: PAL[PALETTE],
    cible: POSES.accueil, heure: 0, couverts: 4, vin: 0, decal: { x: 0, y: 0 },
    depart: CHARGE ? 'chargement' : '', dresser: !CHARGE, visible: true,
    repli: function () { H.classList.add('sans3d'); }
  };
  // pendant l'ouverture, la page tient la caméra et le dressage de la table image par image (voir tout en bas)
  if (CHARGE) { TBL.cible = POSES.arrivee; TBL.camDirecte = true; TBL.dressage = 0; }

  /* ===================== le défilement, les pages, la caméra ===================== */
  var lenis = null;
  if (window.Lenis && !CALME && !FIXE) {
    try { lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 }); } catch (x) { lenis = null; }
  }
  function sy() { return lenis ? lenis.animatedScroll : (window.pageYOffset || 0); }
  var TETE = $('#tete');
  var PAGE = 'table';
  var REP = [];                 // les repères de la page : {y, pose, heure, vin, n}
  var heureForce = null;        // le visiteur a choisi midi ou soir (bascule, réservation)
  var couverts = 2;
  function large() { return innerWidth > 760 && innerWidth > innerHeight; }
  function mesurer() {
    var s = window.pageYOffset || 0;
    var pg = D.getElementById('p-' + PAGE);
    REP = $$('[data-pose]', pg).map(function (el) {
      var r = el.getBoundingClientRect();
      var y = el.classList.contains('repere') ? r.top + s : r.top + s + Math.min(r.height, innerHeight * 2.4) / 2;
      if (el.classList.contains('plan') && r.height > innerHeight * 1.2) y = r.top + s + innerHeight * 0.5;
      var sec = el.closest('.plan');
      return { y: y, pose: el.getAttribute('data-pose'), heure: el.hasAttribute('data-heure') ? +el.getAttribute('data-heure') : null, vin: el.hasAttribute('data-vin') ? +el.getAttribute('data-vin') : null,
        cote: sec ? (sec.classList.contains('cote-d') ? 'd' : sec.classList.contains('cote-b') ? 'b' : 'g') : 'g', plein: sec && sec.classList.contains('heros-c') };
    }).sort(function (x, y) { return x.y - y.y; });
  }
  function interpole(p, q, t) {
    var da = q.a - p.a; while (da > 180) da -= 360; while (da < -180) da += 360;
    return { a: p.a + da * t, d: mel(p.d, q.d, t), h: mel(p.h, q.h, t), c: [mel(p.c[0], q.c[0], t), mel(p.c[1], q.c[1], t), mel(p.c[2], q.c[2], t)], f: mel(p.f, q.f, t) };
  }
  function decalDe(r) {
    if (!large()) return { x: 0, y: -0.25 };
    if (r.plein) return { x: 0, y: -0.12 };
    return { x: r.cote === 'g' ? 0.21 : r.cote === 'd' ? -0.21 : 0, y: 0 };
  }
  var derPose = '', camOuv = null;
  function suivre() {
    if (!REP.length || TBL.attente) return;
    var c = sy() + innerHeight * 0.5, i = 0;
    while (i < REP.length - 1 && REP[i + 1].y <= c) i++;
    var r0 = REP[i], r1 = REP[Math.min(i + 1, REP.length - 1)];
    var t = r1 === r0 || c <= r0.y ? 0 : lisse((c - r0.y) / (r1.y - r0.y));
    var pz = interpole(POSES[r0.pose], POSES[r1.pose], t);
    var cle = pz.a.toFixed(2) + pz.d.toFixed(3) + pz.h.toFixed(3) + pz.c.join(',') + pz.f.toFixed(2);
    if (camOuv) TBL.cible = camOuv;
    else if (cle !== derPose) { derPose = cle; TBL.cible = pz; }
    var d0 = decalDe(r0), d1 = decalDe(r1);
    TBL.decal = { x: mel(d0.x, d1.x, t), y: mel(d0.y, d1.y, t) };
    var h0 = r0.heure != null ? r0.heure : 0, h1 = r1.heure != null ? r1.heure : h0;
    TBL.heure = heureForce != null ? heureForce : mel(h0, h1, t);
    var nuit = TBL.heure > 0.55 || PALETTE === 'encre';
    if (nuit !== H.classList.contains('nuit')) H.classList.toggle('nuit', nuit);
    if (PAGE === 'carte') { var v0 = r0.vin != null ? r0.vin : (r0.pose === 'verre' ? 0 : 0), v1 = r1.vin != null ? r1.vin : v0; TBL.vin = mel(v0, v1, t); }
    else if (PAGE !== 'soir') TBL.vin = PAGE === 'reserver' ? 0 : TBL.vin * 0.98;
    TBL.couverts = PAGE === 'reserver' ? couverts : (PAGE === 'table' || PAGE === 'venir') ? 4 : 2;
  }
  // la scène n'est calculée que si un plan transparent est à l'écran
  var retenus = CHARGE ? [] : null;   // pendant l'ouverture, les lignes de l'accueil attendent que la table se dresse
  var plansVus = new Set();
  var ioPlan = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) plansVus.add(x.target); else plansVus.delete(x.target); });
    TBL.visible = plansVus.size > 0 || !!TBL.attente;
  }, { rootMargin: '40px 0px' }) : null;
  var ioAp = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting || x.boundingClientRect.bottom < 0) { x.target.classList.add('vu'); ioAp.unobserve(x.target); apAttente.delete(x.target); } });
  }, { rootMargin: '0px 0px -5% 0px' }) : null;
  /* 10/12 : après un saut (ancre, scrollTo), l'observateur ne voit jamais passer ce qu'on a sauté ; on montre tout ce qui est déjà au-dessus du bas de l'écran. */
  var apAttente = new Set(), apRaf = 0;
  function rattraper() {
    apRaf = 0; if (!apAttente.size) return;
    var h = innerHeight * 0.95;
    apAttente.forEach(function (el) { if (el.getBoundingClientRect().top < h) { el.classList.add('vu'); if (ioAp) ioAp.unobserve(el); apAttente.delete(el); } });
  }
  function rattraperBientot() { if (!apRaf) apRaf = requestAnimationFrame(rattraper); }
  addEventListener('scroll', rattraperBientot, { passive: true });
  addEventListener('hashchange', function () { setTimeout(rattraperBientot, 60); });
  addEventListener('resize', rattraperBientot);
  function guetter(pg) {
    apAttente.clear(); setTimeout(rattraperBientot, 450);
    // le premier plan de la page se montre d'emblée (ses lignes arrivent l'une après l'autre) ; le reste au défilement
    var prem = $('.plan', pg), k = 0;
    $$('.ap, .titre-mots, .ph', pg).forEach(function (el) {
      el.classList.remove('vu');
      if (ioAp && !CALME && !FIXE && !(prem && prem.contains(el))) { ioAp.observe(el); apAttente.add(el); }
      else if (CALME || FIXE) el.classList.add('vu');
      else {
        if (el.classList.contains('ap') && !el.style.getPropertyValue('--d')) el.style.setProperty('--d', String(2 + k++));
        // pendant l'ouverture, les lignes de l'accueil attendent la table (le nom, lui, est tenu par l'ouverture)
        if (retenus && !el.classList.contains('nom')) { retenus.push(el); return; }
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('vu'); }); });
      }
    });
    if (ioPlan) { plansVus.clear(); $$('.plan', D).forEach(function (p) { ioPlan.unobserve(p); }); $$('.plan', pg).forEach(function (p) { ioPlan.observe(p); }); }
  }
  function montrer(id, sansDefiler) {
    if (!D.getElementById('p-' + id)) id = 'table';
    PAGE = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page-id') === id); });
    $$('[data-page]').forEach(function (l) { l.classList.toggle('actif', l.getAttribute('data-page') === id && !l.classList.contains('bt')); });
    H.setAttribute('data-page-active', id);
    heureForce = id === 'reserver' ? (resaService === 'soir' ? 1 : 0) : null;
    if (!sansDefiler) { if (lenis) lenis.scrollTo(0, { immediate: true }); window.scrollTo(0, 0); }
    guetter(D.getElementById('p-' + id));
    $$('.bs').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-h') === '0' ? 'true' : 'false'); });
    mesurer(); suivre();
  }
  // la serviette de lin traverse l'écran, le nom de la page brodé dessus
  var SV = $('#serviette'), occupe = false;
  function aller(id) {
    if (occupe) return;
    if (id === PAGE) { if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var p = PAGES.filter(function (x) { return x[0] === id; })[0];
    if (!p) return;
    try { history.pushState(null, '', '#' + id); } catch (x) { }
    if (CALME) { montrer(id); return; }
    occupe = true;
    $('.sv-m', SV).textContent = p[2];
    $('.sv-t', SV).textContent = NOM;
    SV.classList.remove('sort'); SV.classList.add('on');
    setTimeout(function () {
      montrer(id);
      SV.classList.add('sort');
      setTimeout(function () { SV.classList.remove('on', 'sort'); occupe = false; }, 760);
    }, 620);
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest ? ev.target.closest('[data-page]') : null;
    if (!l) return;
    ev.preventDefault();
    fermerMenu(true);
    aller(l.getAttribute('data-page'));
  });
  window.addEventListener('popstate', function () { var id = (location.hash || '#table').slice(1); if (D.getElementById('p-' + id)) montrer(id); });

  /* ---------------- le menu du téléphone ---------------- */
  var MENU = $('#menu'), MB = $('#menu-b');
  function ouvrirMenu() { MENU.hidden = false; void MENU.offsetWidth; MENU.classList.add('ouvert'); MB.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var l = $('a', MENU); if (l) l.focus(); }
  function fermerMenu(vite) {
    if (MENU.hidden) return;
    MENU.classList.remove('ouvert'); MB.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start();
    if (vite) MENU.hidden = true; else setTimeout(function () { if (!MENU.classList.contains('ouvert')) MENU.hidden = true; }, 480);
  }
  MB.addEventListener('click', function () { if (MENU.hidden) ouvrirMenu(); else fermerMenu(); });
  $('#menu-x').addEventListener('click', function () { fermerMenu(); MB.focus(); });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !MENU.hidden) { fermerMenu(); MB.focus(); } });

  /* ---------------- midi ou soir ---------------- */
  $$('.bs').forEach(function (b) {
    b.addEventListener('click', function () {
      heureForce = +b.getAttribute('data-h');
      $$('.bs').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  });

  /* ---------------- la carte : toucher un plat montre sa photo ---------------- */
  $$('.cours').forEach(function (c) {
    var fig = $('.cours-ph', c);
    if (!fig) return;
    $$('.plat[data-ph]', c).forEach(function (p) {
      var voir = function () {
        var k = p.getAttribute('data-ph'), im = $('img', fig);
        if (im.getAttribute('data-k') === k) return;
        var neuf = D.createElement('img');
        neuf.src = '../_commun/photos/' + k + '-800.webp'; neuf.srcset = '../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w'; neuf.sizes = '(max-width: 760px) 92vw, 40vw';
        neuf.alt = $('.pn', p).textContent; neuf.setAttribute('data-k', k); neuf.className = 'entre';
        $('.ph-c', fig).appendChild(neuf);
        $('.cp-n', fig).textContent = $('.pn', p).textContent;
        $$('.plat', c).forEach(function (x) { x.classList.toggle('choisi', x === p); });
        requestAnimationFrame(function () { requestAnimationFrame(function () { neuf.classList.remove('entre'); }); });
        setTimeout(function () { if (im.parentNode && im !== neuf) im.parentNode.removeChild(im); }, 700);
      };
      p.addEventListener('mouseenter', voir); p.addEventListener('focus', voir); p.addEventListener('click', voir);
    });
    var prem = $('.plat[data-ph]', c); if (prem) { prem.classList.add('choisi'); $('img', fig).setAttribute('data-k', prem.getAttribute('data-ph')); }
  });

  /* ---------------- la réservation ---------------- */
  var resaService = 'midi';
  (function () {
    var CV = $('#r-cv'), CVA = $('#r-cv-a'), J = $('#r-j'), SVS = $('#r-s'), HH = $('#r-h'), MSG = $('#r-msg'), ENV = $('#r-env'), NOMI = $('#r-nom'), MOTI = $('#r-mot');
    var R = { n: 2, j: -1, s: '', h: '' };
    var JOURS_L = [];
    for (var i = 0; i < 14; i++) {
      var x = jourPlus(i), sv = servicesDu(x.j).map(function (s) {
        var passe = i === 0 ? (s.r ? NOW.min > s.r[1] - 45 : (s.s === 'midi' ? NOW.min > 13 * 60 + 30 : NOW.min > 21 * 60)) : false;
        return { s: s.s, r: s.r, passe: passe };
      });
      JOURS_L.push({ x: x, sv: sv, ouvert: sv.some(function (s) { return !s.passe; }) });
    }
    CV.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" class="cv" data-n="' + n + '" aria-pressed="' + (n === 2) + '">' + (n === 9 ? '9 et +' : n) + '</button>'; }).join('');
    J.innerHTML = JOURS_L.map(function (o, i) {
      return '<button type="button" class="jr" data-i="' + i + '"' + (o.ouvert ? '' : ' disabled') + ' aria-pressed="false"><small>' + (i === 0 ? 'auj.' : JOURS[o.x.j].slice(0, 3) + '.') + '</small><b>' + o.x.jour + '</b><small>' + (o.ouvert ? MOIS_C[o.x.mois] : 'fermé') + '</small></button>';
    }).join('');
    function heuresDe(s) {
      var r = s.r || (s.s === 'midi' ? [12 * 60, 14 * 60] : [19 * 60, 22 * 60]), l = [];
      for (var m = Math.ceil(r[0] / 30) * 30; m <= r[1] - 45; m += 30) { if (R.j === 0 && m < NOW.min + 30) continue; l.push(m); }
      return l.slice(0, 6);
    }
    function choisirJour(i) {
      R.j = i;
      $$('.jr', J).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === i ? 'true' : 'false'); });
      var o = JOURS_L[i];
      SVS.innerHTML = o.sv.map(function (s) { return '<button type="button" class="sv-b" data-s="' + s.s + '"' + (s.passe ? ' disabled' : '') + ' aria-pressed="false"><b>' + (s.s === 'midi' ? 'Le déjeuner' : 'Le dîner') + '</b><small>' + (s.passe ? 'service passé' : s.r ? nbsp(plage(s.r)) : (s.s === 'midi' ? 'le midi' : 'le soir')) + '</small></button>'; }).join('');
      var libre = o.sv.filter(function (s) { return !s.passe; });
      var garde = libre.some(function (s) { return s.s === R.s; }) ? R.s : (libre[0] || {}).s;
      $$('.sv-b', SVS).forEach(function (b) { b.addEventListener('click', function () { choisirService(b.getAttribute('data-s')); }); });
      choisirService(garde);
    }
    function choisirService(s) {
      R.s = s || '';
      resaService = R.s;
      $$('.sv-b', SVS).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === R.s ? 'true' : 'false'); });
      if (PAGE === 'reserver') heureForce = R.s === 'soir' ? 1 : 0;
      var o = JOURS_L[R.j], sv = o && o.sv.filter(function (x) { return x.s === R.s; })[0];
      var hs = sv ? heuresDe(sv) : [];
      if (hs.indexOf(R.h) < 0) R.h = hs.length ? hs[Math.min(1, hs.length - 1)] : '';
      HH.innerHTML = hs.map(function (m) { return '<button type="button" class="hh" data-m="' + m + '" aria-pressed="' + (m === R.h) + '">' + nbsp(hTxt(m)) + '</button>'; }).join('');
      $$('.hh', HH).forEach(function (b) { b.addEventListener('click', function () { R.h = +b.getAttribute('data-m'); $$('.hh', HH).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); phrase(); }); });
      phrase();
    }
    function phrase() {
      var o = JOURS_L[R.j];
      var quand = o ? (o.x.n === 0 ? 'aujourd’hui' : o.x.n === 1 ? 'demain, ' + JOURS[o.x.j] + ' ' + o.x.jour + ' ' + MOIS[o.x.mois] : JOURS[o.x.j] + ' ' + o.x.jour + ' ' + MOIS[o.x.mois]) : '';
      var nom = NOMI.value.trim(), mot = MOTI.value.trim();
      var t = 'Bonjour, je souhaite réserver une table pour ' + (R.n >= 9 ? '9 personnes ou plus' : R.n + (R.n > 1 ? ' personnes' : ' personne')) + ', ' + quand + (R.s ? ', ' + (R.s === 'midi' ? 'au déjeuner' : 'au dîner') : '') +
        (R.h !== '' ? ', vers ' + hTxt(R.h) : '') + '. ' + (nom ? 'Au nom de ' + nom + '. ' : '') + (mot ? mot.charAt(0).toUpperCase() + mot.slice(1) + (/[.!?]$/.test(mot) ? ' ' : '. ') : '') + 'Merci !';
      MSG.innerHTML = nbsp(t);
      var b = '';
      if (MOBILE) b += '<a class="bt plein-bt" href="sms:' + telLien(MOBILE) + '?body=' + encodeURIComponent(t) + '">Envoyer par SMS</a>';
      if (MAIL) b += '<a class="bt ' + (MOBILE ? 'creux' : 'plein-bt') + '" href="mailto:' + e(MAIL) + '?subject=' + encodeURIComponent('Réservation, ' + quand) + '&body=' + encodeURIComponent(t) + '">Écrire un courriel</a>';
      if (TEL) b += '<a class="bt creux" href="tel:' + telLien(TEL) + '">Appeler le ' + nbsp(TEL) + '</a>';
      if (!b) b = '<p class="petit">Ici, votre numéro de portable&nbsp;: la demande partira par SMS.</p>';
      ENV.innerHTML = b;
    }
    $$('.cv', CV).forEach(function (b) {
      b.addEventListener('click', function () {
        R.n = +b.getAttribute('data-n');
        couverts = Math.min(8, R.n);
        $$('.cv', CV).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        CVA.textContent = R.n >= 9 ? 'Au-delà de huit, un coup de fil est plus sûr\u00a0: on vous prépare la grande table.' : R.n === 1 ? 'Une table pour vous, près de la fenêtre.' : '';
        phrase();
      });
    });
    $$('.jr', J).forEach(function (b) { b.addEventListener('click', function () { choisirJour(+b.getAttribute('data-i')); }); });
    NOMI.addEventListener('input', phrase); MOTI.addEventListener('input', phrase);
    var prem = 0; while (prem < JOURS_L.length - 1 && !JOURS_L[prem].ouvert) prem++;
    choisirJour(prem);
  })();

  /* ---------------- la boucle ---------------- */
  function boucle(t) {
    if (lenis) lenis.raf(t);
    suivre();
    requestAnimationFrame(boucle);
  }
  var depart = (location.hash || '#table').slice(1);
  montrer(D.getElementById('p-' + depart) ? depart : 'table', true);
  if (window.ResizeObserver) new ResizeObserver(function () { mesurer(); }).observe(D.getElementById('pages'));
  window.addEventListener('resize', mesurer);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(mesurer);
  requestAnimationFrame(boucle);

  /* ---------------- l'ouverture : le nom se pique d'un point de couture, puis la nappe tombe et la table se dresse ----------------
     Pendant le chargement (polices, première image de la scène 3D), le nom de la maison monte mot à mot sur un lin
     de la couleur du site, et un fil en points avant se coud dessous, point par point. Quand tout est prêt, le lin
     s'efface sur la table en 3D : la nappe, tenue à plat au-dessus, tombe ; les couverts se posent un à un ; la caméra
     descend de haut sur la vue de l'accueil, et le nom glisse à sa place de titre. ?gel=0..2 fige une image (captures). */
  if (CHARGE) (function () {
    var OL = $('#ouv-lin'), NOMH = $('#p-table .nom'), TT = $('#tete'), AP = $('.apercu');
    if (!OL || !NOMH) { H.classList.remove('chargement'); TBL.camDirecte = false; TBL.dressage = null; TBL.dresser = true; return; }
    var CL = D.createElement('div'), FIL = D.createElement('span');
    CL.className = 'ouv-nom'; CL.setAttribute('aria-hidden', 'true');
    CL.innerHTML = NOMH.innerHTML;
    FIL.className = 'ouv-fil'; CL.appendChild(FIL);
    D.body.appendChild(CL);
    var MOTS = $$('.mo > span', CL), nM = MOTS.length, MOTSH = $$('.mo', NOMH);
    if (lenis) lenis.stop();
    var scenePrete = new Promise(function (ok) {
      if (TBL.pret || H.classList.contains('sans3d')) ok();
      TBL.surPret = ok;
      var rp = TBL.repli; TBL.repli = function (x) { rp(x); ok(); };
    });
    var rendu = function (p, q) {
      var W = innerWidth, Hh = innerHeight, r = NOMH.getBoundingClientRect(), c = getComputedStyle(NOMH), st = CL.style;
      st.fontFamily = c.fontFamily; st.fontSize = c.fontSize; st.fontWeight = c.fontWeight; st.fontStyle = c.fontStyle;
      st.letterSpacing = c.letterSpacing; st.lineHeight = c.lineHeight; st.textAlign = c.textAlign; st.color = c.color;
      st.width = r.width + 'px'; st.left = r.left + 'px'; st.top = r.top + 'px';
      // l'étendue réelle du texte (le titre est un bloc plus large que ses mots)
      var tg = 1e5, td = -1e5, th = 1e5, tb = -1e5;
      MOTSH.forEach(function (m) { var b = m.getBoundingClientRect(); tg = Math.min(tg, b.left); td = Math.max(td, b.right); th = Math.min(th, b.top); tb = Math.max(tb, b.bottom); });
      // le nom part du centre de l'écran, un peu plus grand, et glisse à sa place de titre
      var s0 = Math.min(W < 700 ? 1 : 1.12, W * 0.86 / Math.max(1, td - tg));
      var k = doux(seg(q, 0.1, 0.8));
      var dx = (W / 2 - (tg + td) / 2) * (1 - k), dy = (Hh / 2 - (th + tb) / 2) * (1 - k);
      st.transformOrigin = ((tg + td) / 2 - r.left).toFixed(1) + 'px ' + ((th + tb) / 2 - r.top).toFixed(1) + 'px';
      st.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + (s0 + (1 - s0) * k).toFixed(4) + ')';
      MOTS.forEach(function (m, i) {
        var a = 0.04 + i * 0.36 / Math.max(1, nM);
        m.style.transform = 'translate3d(0,' + (108 * (1 - sortie(seg(p, a, a + 0.42)))).toFixed(1) + '%,0)';
      });
      // le fil : un point de 11 px de plus à chaque pas du chargement
      FIL.style.left = (tg - r.left).toFixed(1) + 'px';
      FIL.style.width = Math.floor(p * (td - tg) / 11) * 11 + 'px';
      FIL.style.opacity = String(1 - seg(q, 0, 0.3));
      CL.style.opacity = String(1 - seg(q, 0.86, 0.98));
      NOMH.style.opacity = String(seg(q, 0.8, 0.95));
      OL.style.opacity = String(1 - sortie(seg(q, 0.04, 0.62)));
      // la table : la caméra descend sur l'accueil, la nappe tombe, les couverts se posent
      camOuv = interpole(POSES.arrivee, POSES.accueil, doux(q));
      TBL.cible = camOuv;
      TBL.dressage = q;
      var v = String(seg(q, 0.5, 0.9));
      if (TT) TT.style.opacity = v;
      if (AP) AP.style.opacity = v;
      if (q > 0.5 && retenus) { var l = retenus; retenus = null; l.forEach(function (el) { el.classList.add('vu'); }); }
    };
    var fin = function () {
      H.classList.remove('chargement');
      if (OL.parentNode) OL.parentNode.removeChild(OL);
      if (CL.parentNode) CL.parentNode.removeChild(CL);
      [TT, AP, NOMH].forEach(function (x) { if (x) x.style.removeProperty('opacity'); });
      if (retenus) { retenus.forEach(function (el) { el.classList.add('vu'); }); retenus = null; }
      camOuv = null; derPose = ''; TBL.camDirecte = false; TBL.dressage = null; TBL.dresser = true;
      if (lenis) lenis.start();
      mesurer(); suivre();
    };
    ouvrir({ attendre: [D.fonts && D.fonts.ready, scenePrete], duree: 1000, tr: 1500, rendu: rendu, fin: fin });
  })();

  // le chargement : p (0 à 1) avance avec ce qu'on attend (au moins 0,9 s, au plus 2 s), puis q (0 à 1) joue la transition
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
  function seg(x, a, b) { return borne((x - a) / (b - a), 0, 1); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }
})();
