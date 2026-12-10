/* Famille « Garagistes indépendants », DA « L'atelier » (garagistes--atelier, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE : noir graisse ou béton, une couleur d'accent franche,
   typographie industrielle serrée, repères techniques. Le rideau métallique se lève à l'ouverture et à chaque page,
   le pont élévateur monte la voiture au défilement, la clé dynamométrique serre les écrous en étoile, et le carnet
   d'entretien devient la demande de rendez-vous (sms: ou mailto:, rien ne part tout seul).
   Script classique (sans module) : la page s'ouvre aussi depuis le disque en file://. Ne lit jamais prefers-reduced-motion :
   tout bouge toujours, sauf avec ?calme=1 (classe calme sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var CALME = H.classList.contains('calme');

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function min1(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function km(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function telIntl(n) { n = String(n).replace(/[^0-9+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  // typographie française : espaces insécables avant ? ! : ; » et après «, numéros de téléphone insécables
  function typo(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/\b(0\d) (\d\d) (\d\d) (\d\d) (\d\d)\b/g, '$1 $2 $3 $4 $5'); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5h13.2l-4.6-4.6 2.1-2.1L22 12l-8.3 8.2-2.1-2.1 4.6-4.6H3z"/></svg>';
  var COMBINE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 2.5 9.9 2l1.8 4.9-2.3 1.6a12 12 0 0 0 6.1 6.1l1.6-2.3 4.9 1.8-.5 3.3c-.2 1.3-1.3 2.1-2.6 2.1C10 19.5 4.5 14 4.5 5.1c0-1.3.8-2.4 2.1-2.6z"/></svg>';

  /* ================= IDENTITÉ ================= */
  var NOM = F.nom || 'Votre garage';
  var VILLE = F.ville || '';
  var METIER = F.metier || 'Garage';
  var m0 = METIER.toLowerCase();
  // le métier se lit en une seconde : « Garage », « Mécanique auto », « Pneus », avec la ville
  var TYPE = /pneu/.test(m0) && !/garage/.test(m0) ? 'Pneus et géométrie' : /carross/.test(m0) && !/garage|m[ée]cani/.test(m0) ? 'Carrosserie' : /moto/.test(m0) && !/garage|auto/.test(m0) ? 'Garage moto' : /m[ée]cani/.test(m0) && !/garage/.test(m0) ? 'Mécanique auto' : 'Garage';
  var METIER_C = /garage|m[ée]cani|pneu|carross|auto|moto/i.test(METIER) ? maj(METIER) : 'Garage, ' + min1(METIER);
  var GENRE = /^(general|pneus|carrosserie)$/.test(F.genre) ? F.genre : (TYPE === 'Pneus et géométrie' ? 'pneus' : TYPE === 'Carrosserie' ? 'carrosserie' : 'general');
  var MOBILE = F.mobile || '', FIXE = F.fixe || '', NUM = MOBILE || FIXE;
  var TEL = NUM ? 'tel:' + telIntl(NUM) : '';
  var ADR = F.adresse || '';
  var AN = new Date().getFullYear();

  /* ================= PHOTOS : celles du prospect d'abord, puis Pexels ================= */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();
  var PRISES = {};
  function prendrePro(slot, forme) {
    if (!PRO.length) return null;
    var k = 0;
    for (var i = 0; i < PRO.length; i++) {
      var pay = PRO[i].l >= PRO[i].h;
      if ((forme === 'paysage' && pay) || (forme === 'portrait' && !pay)) { k = i; break; }
    }
    var p = PRO.splice(k, 1)[0]; PRISES[slot] = p; return p;
  }
  var DISP = /disp-([abc])/.exec(H.className); DISP = DISP ? DISP[1] : 'a';
  prendrePro('heros', DISP === 'b' ? 'portrait' : 'paysage');
  var MUR_PRO = PRO.splice(0, 15);
  function src(cle) {
    var p = PRISES[cle];
    if (p) return { f: p.f, pro: true, l: p.l, h: p.h };
    var k = PH[cle] || (cle && /^[a-z]+-\d\d$/.test(cle) ? cle : '');
    return k ? { f: '../_commun/photos/' + k, pro: false } : null;
  }
  function img(cle, cls, alt, tailles, prio) {
    var p = typeof cle === 'object' && cle ? { f: cle.f, pro: true, l: cle.l, h: cle.h } : src(cle);
    if (!p) return '';
    var charge = prio ? ' fetchpriority="high"' : ' loading="lazy"';
    if (p.pro) return '<img class="' + (cls || '') + '" src="' + e(p.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '"' + charge + ' decoding="async" width="' + (p.l || 1200) + '" height="' + (p.h || 800) + '">';
    return '<img class="' + (cls || '') + '" src="' + p.f + '.webp" srcset="' + p.f + '-800.webp 800w, ' + p.f + '.webp 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '"' + charge + ' decoding="async">';
  }
  function illus(cle) { return PRISES[cle] ? '' : '<small class="illus">Photo d’illustration</small>'; }

  /* ================= PRESTATIONS ================= */
  var PREST = {
    entretien: { n: 'Entretien et vidange', c: 'Vidange', page: 'mecanique', re: /entretien|vidange|r[ée]vision|huile|filtre/i,
      t: 'L’huile, les filtres, les niveaux et les points de contrôle prévus par le constructeur. Le carnet est tamponné.',
      r: ['Huile', 'souvent tous les 15 000 à 30 000 km, ou une fois par an'] },
    freins: { n: 'Freinage', c: 'Freins', page: 'mecanique', re: /frein|plaquette|disque/i,
      t: 'Plaquettes, disques, liquide de frein. Un bruit, une pédale molle, une voiture qui tire d’un côté : on contrôle tout de suite.',
      r: ['Liquide de frein', 'à remplacer souvent tous les 2 ans'] },
    distribution: { n: 'Distribution', c: 'Distribution', page: 'mecanique', re: /distribution|courroie/i,
      t: 'Courroie ou chaîne, galets, pompe à eau. L’échéance est écrite dans le carnet, en kilomètres et en années : la première atteinte compte.',
      r: ['Échéance', 'selon le moteur, en km et en années'] },
    embrayage: { n: 'Embrayage et boîte', c: 'Embrayage', page: 'mecanique', re: /embrayage|bo[iî]te|volant moteur/i,
      t: 'Une pédale qui patine, des vitesses qui accrochent, un bruit au débrayage : on essaie la voiture, on écoute, on explique.',
      r: ['Usure', 'selon la conduite : ville, côtes, remorque'] },
    diagnostic: { n: 'Diagnostic électronique', c: 'Diagnostic', page: 'mecanique', re: /diagnos|valise|voyant|[ée]lectroni/i,
      t: 'Un voyant s’allume : la valise lit les codes du calculateur. Ensuite, on cherche la cause, pas seulement le code.',
      r: ['Prise de diagnostic', 'sous le volant, sur les voitures récentes'] },
    climatisation: { n: 'Climatisation', c: 'Clim', page: 'mecanique', re: /clim/i,
      t: 'Recharge, recherche de fuite, filtre d’habitacle : de l’air frais l’été, un pare-brise qui désembue l’hiver.',
      r: ['Filtre d’habitacle', 'à changer souvent une fois par an'] },
    echappement: { n: 'Échappement', c: 'Échappement', page: 'mecanique', re: /[ée]chappement|silencieux|catalyseur|\bfap\b|particules/i,
      t: 'Silencieux, catalyseur, filtre à particules : un bruit qui change, une odeur, une fumée, et on regarde sous la voiture.',
      r: ['Filtre à particules', 'les petits trajets répétés l’encrassent'] },
    amortisseurs: { n: 'Amortisseurs et suspension', c: 'Suspension', page: 'mecanique', re: /amorti|suspension|train avant|rotule|silent/i,
      t: 'Une voiture qui flotte, qui tape dans les trous ou use ses pneus de travers : on contrôle les amortisseurs et le train avant.',
      r: ['Contrôle', 'souvent conseillé vers 80 000 km'] },
    batterie: { n: 'Batterie et démarrage', c: 'Batterie', page: 'mecanique', re: /batterie|d[ée]marr|alternateur/i,
      t: 'Un démarrage qui peine un matin d’hiver : on teste la batterie, l’alternateur et le démarreur avant la panne.',
      r: ['Batterie', 'dure souvent 4 à 6 ans'] },
    'controle-technique': { n: 'Préparation au contrôle technique', c: 'Pré-contrôle', page: 'mecanique', re: /contr[ôo]le technique|\bct\b|pr[ée].?contr/i,
      t: 'On passe en revue les points du contrôle avant le jour J : éclairage, freins, pneus, fuites, essuie-glaces. Moins de contre-visites.',
      r: ['Contrôle technique', 'avant les 4 ans de la voiture, puis tous les 2 ans'] },
    utilitaires: { n: 'Véhicules utilitaires', c: 'Utilitaires', page: 'mecanique', re: /utilitaire|fourgon|camionnette/i,
      t: 'Fourgons et utilitaires légers : l’entretien d’un outil de travail, qui doit reprendre la route vite.',
      r: ['Utilitaires légers', 'jusqu’à 3,5 tonnes'] },
    motos: { n: 'Motos et scooters', c: 'Motos', page: 'mecanique', re: /moto|scooter|deux.roues/i,
      t: 'Révision, pneus, freins, kit chaîne : les deux-roues passent aussi à l’atelier.',
      r: ['Kit chaîne', 'tension à contrôler à chaque révision'] },
    pneus: { n: 'Pneus', c: 'Pneus', page: 'pneus', re: /pneu|montage|[ée]quilibrage|jante|valve/i,
      t: 'Montage, équilibrage, valves, pneus été, hiver ou quatre saisons. On vous dit ce qui s’use, et à quelle vitesse.',
      r: ['Usure', '1,6 mm de sculpture au minimum'] },
    geometrie: { n: 'Géométrie et parallélisme', c: 'Géométrie', page: 'pneus', re: /g[ée]om[ée]trie|parall[ée]lisme|alignement/i,
      t: 'Une voiture qui tire, un volant de travers, des pneus usés d’un seul côté : on règle le parallélisme au banc.',
      r: ['À faire', 'après un choc de trottoir ou des pneus neufs'] },
    carrosserie: { n: 'Carrosserie', c: 'Carrosserie', page: 'carrosserie', re: /carross|t[ôo]lerie|d[ée]bossel/i,
      t: 'Un choc, une rayure, une portière enfoncée : on redresse ou on remplace, et la ligne de la voiture revient.',
      r: ['Assurance', 'vous choisissez votre réparateur'] },
    peinture: { n: 'Peinture', c: 'Peinture', page: 'carrosserie', re: /peinture|vernis|teinte/i,
      t: 'La teinte d’origine retrouvée, raccordée aux éléments voisins, puis vernie. D’une retouche à la voiture entière.',
      r: ['Teinte', 'retrouvée d’après le code de la voiture'] },
    'pare-brise': { n: 'Pare-brise et vitrage', c: 'Pare-brise', page: 'carrosserie', re: /pare.?brise|vitrage|vitre|optique/i,
      t: 'Un impact se répare souvent s’il est petit et hors du champ de vision du conducteur ; sinon, on remplace le pare-brise.',
      r: ['Impact', 'plus petit qu’une pièce de 2 €, souvent réparable'] }
  };
  var ORDRE_P = ['entretien', 'freins', 'pneus', 'geometrie', 'distribution', 'embrayage', 'diagnostic', 'climatisation', 'amortisseurs', 'echappement', 'batterie', 'controle-technique', 'carrosserie', 'peinture', 'pare-brise', 'utilitaires', 'motos'];
  var KEYS = [], LIBRES = [];
  var AT = { devis: !!F.devis_gratuit, pret: !!F.pret_vehicule, depannage: !!F.depannage };
  function ajouterK(k) { if (KEYS.indexOf(k) < 0) KEYS.push(k); }
  [].concat(F.prestations || [], F.specialites || []).forEach(function (x) {
    var s = String(x || '').trim(), k = s.toLowerCase();
    if (!s) return;
    if (PREST[k]) { ajouterK(k); return; }
    if (/devis/.test(k) && /gratuit/.test(k)) { AT.devis = true; return; }
    if (/pr[eê]t|courtoisie/.test(k)) { AT.pret = true; return; }
    if (/d[ée]pann|remorqu/.test(k)) { AT.depannage = true; return; }
    for (var c in PREST) if (PREST[c].re.test(s)) { ajouterK(c); return; }
    LIBRES.push(maj(s));
  });
  var DEFAUT = !KEYS.length;
  if (DEFAUT) KEYS = ['entretien', 'freins', 'pneus', 'distribution', 'diagnostic', 'climatisation'];
  KEYS.sort(function (a, b) { return ORDRE_P.indexOf(a) - ORDRE_P.indexOf(b); });
  if (GENRE === 'pneus') KEYS.sort(function (a, b) { return (PREST[a].page === 'pneus' ? 0 : 1) - (PREST[b].page === 'pneus' ? 0 : 1); });
  function par(page) { return KEYS.filter(function (k) { return PREST[k].page === page; }); }
  var MECA = par('mecanique'), PNEU = par('pneus'), CARRO = par('carrosserie');
  var COURTS = KEYS.slice(0, 5).map(function (k) { return min1(PREST[k].c); });

  /* ================= PAGES ================= */
  var NOMS_P = { atelier: 'Atelier', mecanique: 'Mécanique', pneus: 'Pneus', carrosserie: 'Carrosserie', carnet: 'Carnet', garage: 'Venir' };
  var PAGES = [['atelier', 'Atelier']];
  (GENRE === 'pneus' ? ['pneus', 'mecanique', 'carrosserie'] : GENRE === 'carrosserie' ? ['carrosserie', 'mecanique', 'pneus'] : ['mecanique', 'pneus', 'carrosserie']).forEach(function (p) {
    var ok = p === 'mecanique' ? (MECA.length || GENRE === 'general') : p === 'pneus' ? PNEU.length : CARRO.length;
    if (ok) PAGES.push([p, NOMS_P[p]]);
  });
  PAGES.push(['carnet', 'Carnet'], ['garage', 'Venir']);
  var IDS = PAGES.map(function (p) { return p[0]; });
  var PAGE_PONT = IDS.indexOf('mecanique') >= 0 ? 'mecanique' : IDS[1];
  function pageDe(k) { var p = PREST[k] ? PREST[k].page : 'mecanique'; return IDS.indexOf(p) >= 0 ? p : 'carnet'; }

  /* ================= HORAIRES ================= */
  var JOURS = [['lun', 'Lundi'], ['mar', 'Mardi'], ['mer', 'Mercredi'], ['jeu', 'Jeudi'], ['ven', 'Vendredi'], ['sam', 'Samedi'], ['dim', 'Dimanche']];
  function plages(s) {
    var out = [];
    String(s || '').replace(/(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:-|à|a)\s*(\d{1,2})\s*[h:]?\s*(\d{2})?/g, function (_, a, b, c, d) { out.push([+a * 60 + (+b || 0), +c * 60 + (+d || 0)]); });
    return out;
  }
  function hm(mn) { var h = Math.floor(mn / 60), m = mn % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  var HOR = null;
  if (F.horaires && typeof F.horaires === 'object') {
    HOR = {};
    JOURS.forEach(function (j) { HOR[j[0]] = plages(F.horaires[j[0]]); });
    if (!JOURS.some(function (j) { return HOR[j[0]].length; })) HOR = null;
  }
  function statut() {
    if (!HOR) return null;
    var n = new Date(), jd = (n.getDay() + 6) % 7, mn = n.getHours() * 60 + n.getMinutes();
    var auj = HOR[JOURS[jd][0]];
    for (var i = 0; i < auj.length; i++) if (mn >= auj[i][0] && mn < auj[i][1]) return { ouvert: true, txt: 'Ouvert', sous: 'ferme à ' + hm(auj[i][1]) };
    for (var d = 0; d < 8; d++) {
      var jj = (jd + d) % 7, pl = HOR[JOURS[jj][0]];
      for (var k = 0; k < pl.length; k++) if (d > 0 || pl[k][0] > mn) return { ouvert: false, txt: 'Fermé', sous: 'ouvre ' + (d === 0 ? 'à ' : d === 1 ? 'demain à ' : min1(JOURS[jj][1]) + ' à ') + hm(pl[k][0]) };
    }
    return { ouvert: false, txt: 'Fermé', sous: '' };
  }
  var ST = statut();
  var JOURS_RDV = HOR ? JOURS.filter(function (j) { return HOR[j[0]].length; }) : JOURS.slice(0, 6);

  /* ================= CONSTRUCTION ================= */
  function boutonRdv(txt, cls) { return '<a class="btn ' + (cls || '') + '" href="#carnet">' + (txt || 'Prendre rendez-vous') + FLECHE + '</a>'; }
  function boutonTel(cls) { return NUM ? '<a class="btn ' + (cls || 'creux') + '" href="' + TEL + '">' + COMBINE + '<span>' + e(NUM) + '</span></a>' : ''; }
  function kick(t) { return '<p class="kick ap">' + t + '</p>'; }
  // titre découpé en mots insécables, chaque ligne monte à son tour
  function titre(tag, txt, cls) {
    var mots = String(txt).split(/\s+/);
    return '<' + tag + ' class="tt ' + (cls || '') + '" aria-label="' + e(txt) + '"><span class="tt-l" aria-hidden="true">' + mots.map(function (m, i) {
      return '<span class="mot" style="--i:' + i + '"><span>' + e(m) + '</span></span>';
    }).join(' ') + '</span></' + tag + '>';
  }

  /* ---------- en-tête ---------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '"><span>' + p[1] + '</span></a>'; }).join('');
  var tete =
    '<div class="apercu"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete"><a class="marque" href="#atelier" data-p="atelier"><span class="marque-n">' + e(NOM) + '</span><span class="marque-t">' + e(TYPE) + (VILLE ? ' / ' + e(VILLE) : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages du site">' + nav + '</nav>' +
    '<div class="tete-d">' + (NUM ? '<a class="tete-tel" href="' + TEL + '">' + COMBINE + '<span>' + e(NUM) + '</span></a>' : '') +
    '<a class="tete-rdv" href="#carnet">Rendez-vous</a>' +
    '<button class="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button></div></header>' +
    '<div class="menu" id="menu" hidden><nav aria-label="Menu">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '" style="--i:' + i + '"><small>Baie ' + (i + 1) + '</small><span>' + p[1] + '</span></a>'; }).join('') + '</nav>' +
    '<div class="menu-bas">' + boutonTel('plein') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';

  /* ---------- accueil : héros ---------- */
  var JAUGES = [['Toutes', 'marques']];
  if (AT.devis) JAUGES.push(['Devis', 'gratuit']);
  if (AT.pret) JAUGES.push(['Prêt', 'de véhicule']);
  if (AT.depannage) JAUGES.push(['Dépannage', 'remorquage']);
  if (ST) JAUGES.push([ST.txt, ST.sous, ST.ouvert ? 'lampe on' : 'lampe']);
  else JAUGES.push(['Rendez-vous', 'par SMS ou mail']);
  if (JAUGES.length < 3) JAUGES.push([F.cp || VILLE, F.cp ? VILLE : (F.dans || 'et alentours')]);
  var jauges = '<ul class="jauges ap">' + JAUGES.slice(0, 4).map(function (j) { return '<li class="' + (j[2] || '') + '"><b>' + e(j[0]) + '</b><span>' + e(j[1]) + '</span></li>'; }).join('') + '</ul>';
  var chapoH = maj(COURTS.join(', ')) + (LIBRES.length ? ', ' + min1(LIBRES[0]) : '') + '. Toutes marques' + (VILLE ? ', à ' + e(VILLE) + (F.communes && F.communes.length ? ' et alentours' : '') : '') + '.';
  var enseigne = '<p class="ens ap"><span class="ens-t">' + e(TYPE) + '</span>' + (VILLE ? '<span class="ens-v">' + e(VILLE) + '</span>' : '') + '</p>';
  var heroPh = '<figure class="h-ph">' + img('heros', 'h-img', 'L’atelier : une voiture en réparation', DISP === 'b' ? '(max-width: 800px) 100vw, 45vw' : '100vw', true) + illus('heros') + '</figure>';
  var heroTxt = '<p class="h-met ap">' + e(METIER_C) + '</p><p class="chapo h-chapo ap">' + chapoH + '</p><div class="h-act ap">' + boutonRdv() + boutonTel() + '</div>';
  var heros;
  if (DISP === 'a') {
    heros = '<section class="heros h-a s-fond"><div class="ha-haut l">' + enseigne + titre('h1', NOM, 'h-nom') + '</div>' +
      '<div class="ha-baie"><i class="ha-poteau g" aria-hidden="true"></i><div class="ha-ouv">' + heroPh + '<div class="ha-seuil">' + heroTxt + jauges + '</div></div><i class="ha-poteau d" aria-hidden="true"></i></div></section>';
  } else if (DISP === 'b') {
    heros = '<section class="heros h-b s-fond"><div class="hb-g">' + enseigne + titre('h1', NOM, 'h-nom') + heroTxt + jauges + '</div><div class="hb-d">' + heroPh + '<p class="hb-plaque" aria-hidden="true"><span>' + e(TYPE) + '</span><b>' + (F.cp ? e(F.cp) : 'N° 1') + '</b></p></div></section>';
  } else {
    heros = '<section class="heros h-c"><div class="hc-fond">' + heroPh + '</div><div class="hc-plaque"><i class="rivet r1"></i><i class="rivet r2"></i><i class="rivet r3"></i><i class="rivet r4"></i>' + enseigne + titre('h1', NOM, 'h-nom') + heroTxt + '</div><div class="hc-cote">' + jauges + '</div></section>';
  }

  /* ---------- accueil : la servante ---------- */
  var TIROIRS = KEYS.slice(0, 9).map(function (k) { return { k: k, n: PREST[k].n, c: PREST[k].c, t: PREST[k].t, r: PREST[k].r, ph: 'p-' + k }; });
  LIBRES.slice(0, Math.max(1, 10 - TIROIRS.length)).forEach(function (s, i) { TIROIRS.push({ k: '', n: s, c: s, t: ici('Ici, quelques mots sur cette prestation.'), r: ['Sur demande', 'parlons-en'], ph: 'p-libre' + (i % 2) }); });
  if (DEFAUT) TIROIRS.push({ k: '', n: 'Vos autres prestations', c: 'Et le reste', t: ici('Ici, les autres prestations de votre garage : dites-nous lesquelles, elles prendront leur tiroir.'), r: ['À compléter', 'avec vous'], ph: 'p-libre0' });
  var servante = '<section class="bloc s-sombre sv-b"><div class="l sv">' +
    '<div class="sv-meuble ap" role="tablist" aria-label="Prestations du garage"><div class="sv-dessus" aria-hidden="true"><span>' + e(NOM) + '</span></div>' +
    TIROIRS.map(function (t, i) {
      return '<button class="tiroir" type="button" role="tab" id="tr-' + i + '" aria-controls="tp-' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '"><span class="tr-n">' + e(t.c) + '</span><span class="tr-r">' + e(t.r[0]) + '</span><i class="poignee" aria-hidden="true"></i></button>';
    }).join('') + '<div class="sv-socle" aria-hidden="true"><i></i><i></i></div></div>' +
    '<div class="sv-c"><div class="sv-tete">' + kick('Ce qu’on fait') + titre('h2', 'Tout est rangé dans la servante.', 'h2') + '<p class="chapo ap">Ouvrez un tiroir : chaque prestation, ce qu’elle comprend, et le bon repère.' + (DEFAUT ? ' <span class="note">Prestations courantes d’un garage, à confirmer avec vous.</span>' : '') + '</p></div>' +
    TIROIRS.map(function (t, i) {
      var p = t.k ? pageDe(t.k) : 'carnet';
      return '<article class="sv-p" role="tabpanel" id="tp-' + i + '" aria-labelledby="tr-' + i + '"' + (i ? ' hidden' : '') + '><figure class="sv-ph">' + img(t.ph, '', t.n, '(max-width: 800px) 100vw, 34vw') + illus(t.ph) + '</figure>' +
        '<div class="sv-txt"><h3>' + e(t.n) + '</h3><p>' + t.t + '</p><p class="repere"><b>' + e(t.r[0]) + '</b><span>' + e(t.r[1]) + '</span></p>' +
        '<div class="sv-act"><a class="btn" href="#carnet"' + (t.k ? ' data-ajoute="' + t.k + '"' : '') + '>Ajouter à ma demande' + FLECHE + '</a>' + (p !== 'carnet' ? '<a class="lien" href="#' + p + '">Voir la page ' + e(NOMS_P[p]) + '</a>' : '') + '</div></div></article>';
    }).join('') + '</div></div></section>';

  /* ---------- accueil : les bons chiffres (compteurs à rouleaux) ---------- */
  function rouleaux(v) {
    return '<span class="rl" data-v="' + e(v) + '">' + String(v).split('').map(function (c) {
      if (!/\d/.test(c)) return '<span class="rl-s">' + e(c) + '</span>';
      var col = ''; for (var i = 0; i <= 9; i++) col += '<span>' + i + '</span>';
      return '<span class="rl-c" data-c="' + c + '"><span class="rl-b">' + col + '</span></span>';
    }).join('') + '</span>';
  }
  var CHIFFRES = [
    ['1,6', 'mm', 'La sculpture minimale d’un pneu, en France. On conseille souvent de changer avant 3 mm.'],
    ['110', 'N·m', 'Le couple de serrage d’une roue de voiture, souvent. Il se règle à la clé dynamométrique.'],
    ['4', 'ans', 'Le premier contrôle technique d’une voiture. Ensuite, tous les 2 ans.'],
    ['2,2', 'bar', 'Une pression de pneu courante. La bonne est écrite sur la portière ou la trappe à carburant.']
  ];
  var chiffres = '<section class="bloc s-acc chf-b"><div class="l"><div class="chf-tete">' + kick('Les bons chiffres') + titre('h2', 'Repères d’atelier.', 'h2') + '</div><ul class="chf">' +
    CHIFFRES.map(function (c, i) { return '<li class="ap" style="--d:' + i + '"><p class="chf-v">' + rouleaux(c[0]) + '<span class="chf-u">' + c[1] + '</span></p><p class="chf-t">' + c[2] + '</p></li>'; }).join('') + '</ul></div></section>';

  /* ---------- accueil : l'atelier en photos ---------- */
  var MUR = MUR_PRO.slice();
  var murPex = (PH.mur || []).slice(0, Math.max(0, 5 - MUR.length));
  var LEG = { pont: 'Le pont', mains: 'Les mains', cle: 'L’établi', atelier: 'L’atelier', diagnostic: 'La valise', moteur: 'Le moteur', pneus: 'Les pneus', roue: 'La roue', huile: 'La vidange' };
  var tuiles = MUR.map(function (p) { return { pro: p }; }).concat(murPex.map(function (k) { return { k: k, leg: LEG[k.split('-')[0]] || 'L’atelier' }; }));
  var mur = '<section class="bloc s-clair mur-b"><div class="l"><div class="mur-tete">' + kick(MUR.length ? 'Chez ' + e(NOM) : 'L’atelier') + titre('h2', MUR.length ? 'L’atelier, en vrai.' : 'Ici, on se salit les mains.', 'h2') +
    '<p class="chapo ap">' + (MUR.length ? 'Les photos du garage, telles quelles.' : 'Vos photos prendront ces places : l’atelier, l’équipe, les voitures qui repartent.') + '</p></div>' +
    '<div class="mur n' + Math.min(tuiles.length, 9) + '">' + tuiles.map(function (t, i) {
      return '<figure class="tuile ap" style="--d:' + (i % 5) + '">' + (t.pro ? img(t.pro, '', 'Photo de ' + NOM, '(max-width: 800px) 100vw, 40vw') : img(t.k, '', t.leg, '(max-width: 800px) 100vw, 40vw') + '<figcaption>' + e(t.leg) + '</figcaption>') + '</figure>';
    }).join('') + '</div>' + (MUR.length ? '' : '<p class="note ap">Photos d’illustration, à remplacer par les vôtres.</p>') + '</div></section>';

  /* ---------- accueil : le mot et les tarifs affichés ---------- */
  var mot = F.description
    ? '<blockquote class="mot-q ap"><p>« ' + e(F.description) + ' »</p><footer>' + (F.prenom ? e(F.prenom) + ', ' : '') + e(NOM) + '</footer></blockquote>'
    : '<div class="mot-q vide ap"><p>' + ici('Ici, quelques mots sur votre garage : depuis quand il existe, qui est à l’atelier, ce qui compte pour vous.') + '</p></div>';
  var TARIFS = [['Taux horaire de main-d’œuvre', 'TTC'], ['Vidange et filtre à huile', 'à partir de']].concat(
    KEYS.indexOf('pneus') >= 0 ? [['Montage et équilibrage d’un pneu', 'par pneu']] : [],
    KEYS.indexOf('freins') >= 0 ? [['Plaquettes avant', 'pose comprise']] : [],
    KEYS.indexOf('diagnostic') >= 0 ? [['Diagnostic électronique', 'forfait']] : [],
    KEYS.indexOf('climatisation') >= 0 ? [['Recharge de climatisation', 'forfait']] : [],
    KEYS.indexOf('geometrie') >= 0 ? [['Réglage du parallélisme', 'forfait']] : [],
    KEYS.indexOf('carrosserie') >= 0 ? [['Carrosserie', 'sur devis']] : []).slice(0, 6);
  var tarifs = '<section class="bloc s-fond tm-b"><div class="l tm">' +
    '<div class="tm-mot">' + kick(F.creation ? 'Depuis ' + e(F.creation) : 'Le mot du garage') + titre('h2', F.creation ? 'Depuis ' + F.creation + '.' : 'Un garage, des gens.', 'h2') + mot + '</div>' +
    '<div class="tableau ap"><div class="tb-tete"><span>Tarifs affichés</span><b>à l’accueil</b></div><ul>' +
    TARIFS.map(function (t) { return '<li><span class="tb-n">' + t[0] + '<small>' + t[1] + '</small></span><span class="tb-p">' + ici('Ici, votre prix') + '</span></li>'; }).join('') +
    '</ul><p class="tb-pied">' + (AT.devis ? '<b>Devis gratuit</b> avant toute intervention.' : 'Un devis avant les travaux, sur simple demande.') + '</p></div></div></section>';

  /* ---------- accueil : le compteur qui mène au carnet ---------- */
  var odo = '<section class="bloc s-sombre odo-b"><div class="l odo-g"><div>' + kick('Le carnet d’entretien') + titre('h2', 'Combien de kilomètres au compteur ?', 'h2') +
    '<p class="chapo ap">Entrez le kilométrage : le carnet vous dit ce qui arrive, et votre demande de rendez-vous se remplit toute seule.</p></div>' +
    '<div class="odo ap"><label class="odo-l" for="odo-in">Kilométrage</label><div class="odo-c">' + rouleaux('098000') + '<span class="odo-u">km</span></div>' +
    '<input id="odo-in" class="odo-in" type="text" inputmode="numeric" autocomplete="off" value="98000" aria-describedby="odo-aide"><p class="odo-aide" id="odo-aide">Tapez vos kilomètres, puis ouvrez le carnet.</p>' +
    '<a class="btn" href="#carnet" id="odo-go">Ouvrir mon carnet' + FLECHE + '</a></div></div></section>';

  /* ---------- la voiture et le pont ---------- */
  var VOITURE = '<svg class="vt" viewBox="0 0 1000 304" aria-hidden="true">' +
    '<path class="vt-c" d="M70 236L46 232Q24 228 24 212L26 190Q28 172 48 166L170 146Q240 134 318 128Q380 98 438 72Q470 60 520 58L712 58Q756 60 790 80L872 124L930 132Q962 138 968 160L972 204Q972 230 948 236L866 236A76 76 0 0 0 714 236L286 236A76 76 0 0 0 134 236Z"/>' +
    '<path class="vt-v" d="M336 126Q392 98 444 76Q474 66 520 66L602 66L602 126Z"/><path class="vt-v" d="M616 66L708 66Q748 68 778 86L846 124L616 126Z"/>' +
    '<path class="vt-s" d="M286 236L286 218L714 218L714 236Z"/><path class="vt-s" d="M26 206L120 200L118 214L28 220Z"/>' +
    '<path class="vt-j" d="M330 134L330 222M609 70L609 222M832 128L828 222" fill="none"/>' +
    '<rect class="vt-s" x="520" y="148" width="36" height="7" rx="3"/><rect class="vt-s" x="726" y="148" width="36" height="7" rx="3"/>' +
    '<path class="vt-p" d="M30 186Q32 174 50 170L122 158L120 176Q70 184 30 192Z"/><path class="vt-f" d="M934 140Q958 144 962 160L964 176L934 172Z"/>' +
    '<path class="vt-s" d="M350 122L372 110L386 124L360 132Z"/>' +
    [210, 790].map(function (x) { return '<g class="vt-r" transform="translate(' + x + ' 236)"><circle r="64" class="vt-pn"/><circle r="42" class="vt-ja"/><g class="vt-tr">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse rx="9" ry="14" cy="-25" transform="rotate(' + a + ')"/>'; }).join('') + '</g><circle r="11" class="vt-mo"/></g>'; }).join('') +
    '</svg>';
  // étiquettes sous la caisse : x et y d'accroche en % de la voiture, rang de chute
  var ACCROCHE = { entretien: [27, .84], freins: [21, .9], distribution: [11, .64], embrayage: [37, .86], diagnostic: [50, .56], climatisation: [4, .7], echappement: [74, .9], amortisseurs: [79, .74], batterie: [16, .62], 'controle-technique': [56, .9], pneus: [79, .92], geometrie: [21, .97], carrosserie: [50, .6], peinture: [62, .3], 'pare-brise': [40, .28], utilitaires: [60, .8], motos: [66, .8] };
  function etiquettes(keys) {
    var l = keys.filter(function (k) { return ACCROCHE[k]; }).slice(0, 6);
    l.sort(function (a, b) { return ACCROCHE[a][0] - ACCROCHE[b][0]; });
    return '<ul class="etq" aria-hidden="true">' + l.map(function (k, i) {
      var a = ACCROCHE[k];
      return '<li style="--x:' + a[0] + '%;--ay:' + a[1] + ';--rg:' + (i % 3) + '" data-k="' + k + '"><span>' + e(PREST[k].c) + '</span></li>';
    }).join('') + '</ul>';
  }
  function pont(keys, titreP, chapo) {
    return '<section class="pont" id="pont"><div class="pont-v">' +
      '<div class="pont-txt"><p class="kick">' + e(titreP[0]) + '</p><h2 class="titre-page">' + titreP[1] + '</h2><p class="chapo">' + chapo + '</p>' +
      '<dl class="mesures"><div><dt>Hauteur</dt><dd><b id="pont-h">0</b> mm</dd></div><div><dt>Sous la caisse</dt><dd><b id="pont-n">0</b> / ' + Math.min(6, keys.filter(function (k) { return ACCROCHE[k]; }).length) + '</dd></div></dl>' +
      '<p class="pont-aide" aria-hidden="true">Défilez : le pont monte.</p></div>' +
      '<div class="scene" aria-hidden="true"><div class="sc-mot">' + e(titreP[2]) + '</div><i class="sol"></i><i class="ombre"></i>' +
      '<i class="colonne g"></i><i class="colonne d"></i>' +
      '<div class="charge"><i class="chariot g"></i><i class="chariot d"></i><i class="piste"></i><div class="vt-b">' + VOITURE + etiquettes(keys) + '</div></div></div>' +
      '</div></section>';
  }

  /* ---------- rangées de prestations (pages) ---------- */
  function rangees(keys, ph2) {
    return '<div class="rangs">' + keys.map(function (k, i) {
      var p = PREST[k];
      return '<article class="rang ap' + (i % 2 ? ' inv' : '') + '"><div class="rg-t"><h3 class="rg-n">' + e(p.n) + '</h3><p>' + p.t + '</p><p class="repere"><b>' + e(p.r[0]) + '</b><span>' + e(p.r[1]) + '</span></p>' +
        '<a class="btn petit" href="#carnet" data-ajoute="' + k + '">Ajouter à ma demande' + FLECHE + '</a></div>' +
        '<figure class="rg-ph ap">' + img((ph2 ? 'q-' : 'p-') + k, '', p.n, '(max-width: 800px) 100vw, 42vw') + illus((ph2 ? 'q-' : 'p-') + k) + '</figure></article>';
    }).join('') + '</div>';
  }
  function bandeRdv(t) {
    return '<section class="bloc s-acc bande"><div class="l bande-g"><p class="bande-t">' + t + '</p><div class="bande-a">' + boutonRdv('Ouvrir le carnet', 'noir') + boutonTel('creux-n') + '</div></div></section>';
  }

  /* ---------- page mécanique ---------- */
  function pageMeca() {
    var k = MECA.length ? MECA : KEYS;
    return (PAGE_PONT === 'mecanique' ? pont(k, ['Mécanique', 'Le pont<br>monte.', '4 colonnes'], 'Dessous, tout ce qui s’use : freins, distribution, échappement, suspension. On lève, on regarde, on vous explique.') : '') +
      '<section class="bloc s-fond"><div class="l">' + kick('Sous le capot, sous la caisse') + titre('h2', 'Ce qu’on répare.', 'h2 gros') + rangees(k, true) +
      (DEFAUT ? '<p class="note ap">Prestations courantes d’un garage, à confirmer avec vous. ' + ici('Ici, vos autres prestations.') + '</p>' : '') + '</div></section>' +
      '<section class="bloc s-clair garantie"><div class="l g2"><div>' + kick('Bon à savoir') + titre('h2', 'Votre garantie reste valable.', 'h2') + '</div>' +
      '<div class="ap"><p class="chapo">L’entretien chez un garage indépendant ne fait pas perdre la garantie du constructeur, tant que le programme du carnet est suivi avec des pièces de qualité équivalente.</p><p>Le carnet est tamponné, la facture détaille les pièces et les opérations. Gardez-les : ce sont les preuves de l’entretien, utiles aussi le jour où vous vendez la voiture.</p></div></div></section>' +
      bandeRdv('Un bruit, un voyant, une révision ? Dites-le au carnet.');
  }

  /* ---------- page pneus : la clé, lire son pneu, l'usure ---------- */
  function roueSvg() {
    var s = '<svg class="roue" viewBox="-340 -340 680 680" aria-hidden="true"><circle r="300" class="rp-pn"/><circle r="292" class="rp-fl"/><circle r="206" class="rp-ja"/>';
    for (var i = 0; i < 6; i++) s += '<path class="rp-tr" d="M-30 -186L30 -186L44 -96Q0 -80 -44 -96Z" transform="rotate(' + (i * 60 + 30) + ')"/>';
    s += '<circle r="84" class="rp-mo"/><circle r="70" class="rp-mo2"/><circle r="22" class="rp-ce"/>';
    for (var k = 0; k < 5; k++) { var a = (-90 + 72 * k) * Math.PI / 180; s += '<g class="ecrou" data-k="' + k + '" transform="translate(' + (Math.cos(a) * 50).toFixed(1) + ' ' + (Math.sin(a) * 50).toFixed(1) + ')"><polygon points="13,0 6.5,11.3 -6.5,11.3 -13,0 -6.5,-11.3 6.5,-11.3"/><circle r="5"/></g>'; }
    s += '<g class="cle" id="cle"><rect x="-6" y="-11" width="300" height="22" rx="8" class="cl-m"/><rect x="190" y="-15" width="118" height="30" rx="12" class="cl-p"/><rect x="70" y="-7" width="78" height="14" rx="3" class="cl-f"/>' +
      '<rect x="76" y="-3" width="4" height="6"/><rect x="88" y="-3" width="4" height="6"/><rect x="100" y="-3" width="4" height="6"/><rect x="112" y="-3" width="4" height="6"/><rect x="124" y="-3" width="4" height="6"/><rect x="136" y="-3" width="4" height="6"/>' +
      '<circle r="24" class="cl-t"/><rect x="-9" y="-9" width="18" height="18" class="cl-c"/></g></svg>';
    return s;
  }
  var PNEU_PARTS = [
    ['205', 'Largeur', 'La largeur du pneu, en millimètres, d’un flanc à l’autre.'],
    ['/55', 'Hauteur', 'La hauteur du flanc : 55 % de la largeur. Plus le chiffre est bas, plus le flanc est fin.'],
    [' R', 'Structure', 'R pour radiale : la structure de presque tous les pneus de voiture aujourd’hui.'],
    ['16', 'Jante', 'Le diamètre de la jante, en pouces. Il doit correspondre exactement à la vôtre.'],
    [' 91', 'Charge', 'L’indice de charge : 91 veut dire 615 kg au maximum, par pneu.'],
    ['V', 'Vitesse', 'L’indice de vitesse : V veut dire 240 km/h au maximum.'],
    ['DOT 2423', 'Âge', 'Les quatre derniers chiffres : la semaine et l’année de fabrication. Ici, la 24e semaine de 2023.']
  ];
  function pagePneus() {
    var k = PNEU.length ? PNEU : ['pneus'];
    var html = (PAGE_PONT === 'pneus' ? pont(KEYS, ['Pneus', 'Le pont<br>monte.', '4 colonnes'], 'Roues en l’air, on voit tout : l’usure, les freins, le train avant.') : '') +
      '<section class="cle-s" id="cle-s"><div class="cle-v">' +
      '<div class="cle-txt"><p class="kick">Pneus' + (KEYS.indexOf('geometrie') >= 0 ? ' et géométrie' : '') + '</p><h2 class="titre-page">Serré au couple.<br>En étoile.</h2>' +
      '<p class="chapo">Le dernier serrage d’une roue se donne à la main, à la clé dynamométrique, dans un ordre précis : en étoile, pour que la jante porte bien à plat.</p>' +
      '<dl class="mesures"><div><dt>Écrou</dt><dd><b id="cle-n">0</b> / 5</dd></div><div><dt>Couple</dt><dd><b id="cle-c">0</b> N·m</dd></div></dl>' +
      '<p class="ordre" aria-label="Ordre de serrage : 1, 3, 5, 2, 4"><span>1</span><span>3</span><span>5</span><span>2</span><span>4</span></p></div>' +
      '<div class="cle-scene">' + roueSvg() + '</div></div></section>' +
      '<section class="bloc s-clair flanc-b"><div class="l">' + kick('Lire son pneu') + titre('h2', 'Tout est écrit sur le flanc.', 'h2') +
      '<p class="chapo ap">Touchez chaque partie du marquage. La vôtre se lit au même endroit, sur le flanc de vos pneus.</p>' +
      '<div class="flanc ap"><div class="fl-gomme" role="group" aria-label="Marquage d’un pneu">' + PNEU_PARTS.map(function (p, i) {
        return '<button type="button" class="fl-b' + (i === 6 ? ' dot' : '') + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + e(p[0].trim()) + '</button>';
      }).join('') + '</div>' +
      '<div class="fl-exp" aria-live="polite"><b id="fl-n">' + PNEU_PARTS[0][1] + '</b><p id="fl-t">' + PNEU_PARTS[0][2] + '</p></div></div>' +
      '<div class="fl-moi ap"><label for="fl-in">La dimension de vos pneus</label><input id="fl-in" type="text" placeholder="205/55 R16 91V" autocomplete="off"><p>Elle sera ajoutée à votre demande de rendez-vous.</p></div></div></section>' +
      '<section class="bloc s-sombre usure-b"><div class="l g2"><div>' + kick('L’usure') + titre('h2', 'Trois chiffres à connaître.', 'h2') +
      '<p class="chapo ap">Le témoin d’usure est un petit bloc de gomme au fond des rainures. Quand la bande de roulement l’atteint, il est temps.</p></div>' +
      '<ul class="sculpt">' + [[8, 'Neuf', 'souvent 7 à 8 mm'], [3, 'On prévoit', 'conseil courant'], [1.6, 'Minimum légal', 'en France']].map(function (s, i) {
        return '<li class="ap" style="--h:' + s[0] + ';--d:' + i + '"><div class="sc-pr" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p><b>' + String(s[0]).replace('.', ',') + ' mm</b><span>' + s[1] + '</span><small>' + s[2] + '</small></p></li>';
      }).join('') + '</ul></div></section>' +
      '<section class="bloc s-fond"><div class="l">' + kick('À l’atelier') + titre('h2', 'Pneus, roues, réglages.', 'h2 gros') + rangees(k, true) +
      '<p class="note ap">Pneus hiver : dans les communes de montagne concernées, des pneus hiver ou des chaînes sont obligatoires du 1er novembre au 31 mars.</p></div></section>';
    if (KEYS.indexOf('geometrie') >= 0) html += '<section class="bloc s-clair geo-b"><div class="l g2"><div>' + kick('Parallélisme') + titre('h2', 'Les roues, bien droites.', 'h2') +
      '<p class="chapo ap">Vu de dessus, les deux roues avant doivent regarder droit devant. Quelques dixièmes de degré de trop, et un pneu s’use d’un seul côté.</p></div>' +
      '<div class="geo ap" aria-hidden="true"><div class="geo-axe"></div><div class="geo-r g"><i></i></div><div class="geo-r d"><i></i></div><p class="geo-v"><span>Parallélisme</span><b id="geo-v">+0°48′</b></p></div></div></section>';
    return html + bandeRdv('Des pneus à changer, une voiture qui tire ? Le carnet prépare votre demande.');
  }

  /* ---------- page carrosserie ---------- */
  var GRAINS = [['P80', 'Mise à nu', 'On retire la peinture abîmée, on redresse la tôle.'], ['P180', 'Mastic', 'On comble, on ponce, on retrouve la ligne.'], ['P320', 'Apprêt', 'Une couche qui protège et prépare.'], ['P800', 'Teinte', 'La couleur d’origine, posée en cabine.'], ['P1500', 'Vernis', 'Le brillant, puis le polish.']];
  function pageCarro() {
    var k = CARRO.length ? CARRO : ['carrosserie'];
    return (PAGE_PONT === 'carrosserie' ? pont(KEYS, ['Carrosserie', 'Le pont<br>monte.', '4 colonnes'], 'On lève, on regarde la tôle, les fixations, le dessous.') : '') +
      '<section class="bloc s-fond carro-h"><div class="l carro-g"><div class="carro-t"><p class="kick ap">Carrosserie</p>' + titre('h2', 'La ligne revient.', 'titre-page') +
      '<p class="chapo ap">Un choc, une rayure, un impact : on redresse, on prépare, on peint, et ça ne se voit plus.</p>' + boutonRdv('Demander un devis', '') + '</div>' +
      '<figure class="carro-ph ap"><i class="scotch s1" aria-hidden="true"></i><i class="scotch s2" aria-hidden="true"></i><i class="scotch s3" aria-hidden="true"></i>' + img('carro-h', '', 'Préparation d’une carrosserie', '(max-width: 800px) 100vw, 50vw') + illus('carro-h') + '</figure></div></section>' +
      '<section class="bloc s-sombre grains-b"><div class="l">' + kick('Du gros grain au brillant') + titre('h2', 'Cinq grains, une surface.', 'h2') +
      '<ol class="grains">' + GRAINS.map(function (g, i) {
        return '<li class="ap" style="--d:' + i + ';--g:' + (5 - i) + '"><span class="disque" aria-hidden="true"><b>' + g[0] + '</b></span><h3>' + g[1] + '</h3><p>' + g[2] + '</p></li>';
      }).join('') + '</ol></div></section>' +
      '<section class="bloc s-fond"><div class="l">' + kick('À l’atelier') + titre('h2', 'Tôle, teinte, vitrage.', 'h2 gros') + rangees(k, true) + '</div></section>' +
      '<section class="bloc s-clair garantie"><div class="l g2"><div>' + kick('Bon à savoir') + titre('h2', 'Le garage, c’est vous qui le choisissez.', 'h2') + '</div>' +
      '<div class="ap"><p class="chapo">Même si votre assurance vous propose un réparateur, vous restez libre de confier votre voiture au garage de votre choix.</p><p>Faites constater les dégâts, gardez les photos et le constat, et parlons-en : le devis part à l’assurance avec le dossier.</p></div></div></section>' +
      bandeRdv('Une rayure, un choc, un pare-brise fendu ? Décrivez-le, on vous rappelle.');
  }

  /* ---------- page carnet : le carnet d'entretien et l'ordre de réparation ---------- */
  var ENERGIES = [['essence', 'Essence'], ['diesel', 'Diesel'], ['hybride', 'Hybride'], ['electrique', 'Électrique']];
  var DERNIERE = [['1', 'Moins d’un an'], ['2', '1 à 2 ans'], ['3', 'Plus de 2 ans'], ['0', 'Je ne sais pas']];
  function segments(nom, liste, val) {
    return '<div class="seg" role="radiogroup" aria-label="' + e(nom) + '">' + liste.map(function (x) {
      return '<label class="seg-b"><input type="radio" name="' + e(nom) + '" value="' + x[0] + '"' + (x[0] === val ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
    }).join('') + '</div>';
  }
  var anneesOpt = ''; for (var y = AN; y >= AN - 30; y--) anneesOpt += '<option value="' + y + '"' + (y === AN - 7 ? ' selected' : '') + '>' + y + '</option>';
  function pageCarnet() {
    return '<section class="bloc s-fond carnet-h"><div class="l">' + kick('Carnet d’entretien') + titre('h2', 'Ce qui arrive sur votre voiture.', 'titre-page') +
      '<p class="chapo ap">Trois réponses, et le carnet coche ce qui est à prévoir. Les repères sont ceux qu’on retrouve sur la plupart des voitures : votre carnet constructeur fait foi.</p>' +
      '<div class="carnet ap"><form class="tableau-bord" id="tdb" onsubmit="return false">' +
      '<div class="td-km"><label for="c-km">Kilométrage</label><div class="odo-c petit">' + rouleaux('098000') + '<span class="odo-u">km</span></div>' +
      '<input type="range" id="c-km" min="0" max="300000" step="1000" value="98000" aria-valuetext="98 000 km"></div>' +
      '<div class="td-l"><label for="c-an">Mise en circulation</label><select id="c-an">' + anneesOpt + '</select></div>' +
      '<div class="td-l"><span class="td-lab">Énergie</span>' + segments('energie', ENERGIES, 'essence') + '</div>' +
      '<div class="td-l"><span class="td-lab">Dernière révision</span>' + segments('derniere', DERNIERE, '0') + '</div></form>' +
      '<div class="feuille" id="feuille"><div class="fe-tete"><span>Carnet</span><b id="fe-resume">À prévoir : 0</b></div><ul id="lignes"></ul>' +
      '<p class="fe-pied">Repères généraux, pas un diagnostic : à l’atelier, on vérifie sur votre voiture.</p></div></div></div></section>' +
      '<section class="bloc s-clair or-b" id="demande"><div class="l or-g"><div class="or-t">' + kick('Votre demande') + titre('h2', 'L’ordre de réparation se remplit.', 'h2') +
      '<p class="chapo ap">Complétez ce qui manque. Le message s’ouvre ensuite sur votre téléphone' + (F.mail ? ' ou dans votre messagerie' : '') + ' : rien ne part sans vous.</p></div>' +
      '<form class="or" id="or" onsubmit="return false"><div class="or-tete"><span>Ordre de réparation</span><b>' + e(NOM) + '</b><small>Demande de rendez-vous</small></div>' +
      '<div class="or-champs">' +
      '<label class="ch large"><span>Véhicule</span><input name="vehicule" type="text" placeholder="Marque, modèle" autocomplete="off"></label>' +
      '<label class="ch"><span>Immatriculation <small>facultatif</small></span><input name="immat" type="text" placeholder="AA-123-AA" autocomplete="off"></label>' +
      '<div class="ch large"><span>Travaux demandés</span><div class="or-trav" id="or-trav"></div></div>' +
      '<div class="ch large"><span>Jour souhaité</span><div class="puces" id="or-jour">' + JOURS_RDV.map(function (j) { return '<button type="button" class="puce" data-v="' + j[1].toLowerCase() + '" aria-pressed="false">' + j[1] + '</button>'; }).join('') + '</div>' +
      '<div class="puces" id="or-moment"><button type="button" class="puce" data-v="matin" aria-pressed="false">Matin</button><button type="button" class="puce" data-v="après-midi" aria-pressed="false">Après-midi</button></div></div>' +
      (AT.pret ? '<label class="ch case large"><input name="pret" type="checkbox"><span>J’aurais besoin d’un véhicule de prêt</span></label>' : '') +
      '<label class="ch"><span>Votre nom</span><input name="nom" type="text" autocomplete="name" placeholder="Prénom et nom"></label>' +
      '<label class="ch"><span>Votre téléphone</span><input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="Pour vous rappeler"></label>' +
      '<label class="ch large"><span>Un mot <small>facultatif</small></span><textarea name="msg" rows="3" placeholder="Un bruit, un voyant, une question"></textarea></label></div>' +
      '<div class="or-envoi">' + (MOBILE ? '<a class="btn" id="env-sms" href="#">Envoyer par SMS' + FLECHE + '</a>' : '') + (F.mail ? '<a class="btn ' + (MOBILE ? 'creux-n' : '') + '" id="env-mail" href="#">Envoyer par mail' + FLECHE + '</a>' : '') +
      (!MOBILE && !F.mail ? (NUM ? '<a class="btn" href="' + TEL + '">Appeler le ' + e(NUM) + '</a><button type="button" class="btn creux-n" id="env-copie">Copier ma demande</button>' : '<p class="note">' + ici('Ici, votre numéro ou votre adresse mail.') + '</p>') : '') + '</div>' +
      '<p class="or-note">Le message est prêt : vous le relisez et vous l’envoyez vous-même.</p><p class="tampon" aria-hidden="true">Demande prête</p></form></div></section>';
  }

  /* ---------- page venir ---------- */
  function pageGarage() {
    var st = ST ? '<p class="statut ' + (ST.ouvert ? 'on' : '') + '"><i></i><b>' + ST.txt + '</b><span>' + e(ST.sous) + '</span></p>' : '';
    var jours = JOURS.map(function (j, i) {
      var pl = HOR ? HOR[j[0]] : null, auj = (new Date().getDay() + 6) % 7 === i;
      var v = HOR ? (pl.length ? pl.map(function (p) { return '<span>' + hm(p[0]) + '</span><span>' + hm(p[1]) + '</span>'; }).join('') : '<span class="ferme">Fermé</span>') : (i < 6 ? '<span class="ici">Ici, vos horaires</span>' : '<span class="ici">Ici</span>');
      return '<li class="' + (auj ? 'auj' : '') + '"><b>' + j[1] + '</b><div class="pl">' + v + '</div></li>';
    }).join('');
    var mapsQ = encodeURIComponent((ADR ? ADR + ', ' : '') + (F.cp ? F.cp + ' ' : '') + VILLE);
    var Q = [
      ['L’entretien hors de la marque, ça fait perdre la garantie ?', 'Non. Tant que le programme du carnet constructeur est suivi, avec des pièces de qualité équivalente, la garantie reste valable. Le carnet est tamponné et la facture détaille tout.'],
      ['Vous prenez toutes les marques ?', 'Oui : voitures particulières de toutes marques' + (KEYS.indexOf('utilitaires') >= 0 ? ', et utilitaires légers' : '') + (KEYS.indexOf('motos') >= 0 ? ', motos et scooters' : '') + '. Essence, diesel, hybride : dites-nous ce que vous avez.'],
      ['On peut passer sans rendez-vous ?', ici('Ici, votre réponse : par exemple sur rendez-vous pour l’entretien, en passant pour un contrôle rapide.')],
      ['Un devis avant les travaux ?', AT.devis ? 'Oui, et il est gratuit. On chiffre avant de commencer, et rien ne se fait sans votre accord.' : 'Demandez-le : on chiffre avant de commencer, et rien ne se fait sans votre accord. ' + ici('Ici, vos conditions de devis.')],
      ['Combien de temps garde-t-on ma voiture ?', 'Ça dépend de l’intervention et des pièces. Une vidange se fait souvent dans la journée ; pour le reste, on vous donne un délai avant de commencer.' + (AT.pret ? ' Besoin de rouler ? Un véhicule de prêt peut vous dépanner.' : '')],
      ['Mon assurance m’impose un garage ?', 'Non. Vous restez libre de choisir votre réparateur, même si l’assurance en propose un.']
    ];
    return '<section class="bloc s-fond venir-h"><div class="l venir-g"><div class="venir-t">' + kick('Venir au garage') + titre('h2', VILLE ? 'À ' + VILLE + '.' : 'Venir.', 'titre-page') +
      '<div class="plaque-rue ap"><span class="pr-n">' + (ADR ? e(ADR) : ici('Ici, votre adresse')) + '</span><span class="pr-v">' + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) + '</span></div>' +
      '<div class="h-act ap"><a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=' + mapsQ + '" target="_blank" rel="noopener">Itinéraire' + FLECHE + '</a>' + boutonTel() + '</div>' +
      (F.communes && F.communes.length ? '<p class="communes ap">On vient aussi de ' + F.communes.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.</p>' : (F.dans ? '<p class="communes ap">' + e(VILLE) + ' et alentours, ' + e(F.dans) + '.</p>' : '')) + '</div>' +
      '<div class="pointeuse ap"><div class="pt-tete"><span>Horaires</span>' + st + '</div><ul>' + jours + '</ul>' + (HOR ? '' : '<p class="pt-pied">Vos horaires prendront ces cases.</p>') + '</div></div></section>' +
      '<section class="bloc s-clair faq-b"><div class="l g2"><div>' + kick('Questions') + titre('h2', 'Ce qu’on nous demande au comptoir.', 'h2') + '</div><div class="faq">' +
      Q.map(function (q) { return '<details class="ap"><summary><span>' + q[0] + '</span><i aria-hidden="true"></i></summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div></section>' +
      '<section class="bloc s-acc appel"><div class="l appel-g">' + kick('Le plus simple') + (NUM ? '<a class="gros-tel" href="' + TEL + '">' + e(NUM) + '</a>' : '<p class="gros-tel">' + ici('Ici, votre numéro') + '</p>') +
      '<div class="bande-a">' + (MOBILE ? '<a class="btn noir" href="sms:' + telIntl(MOBILE) + '">Écrire un SMS' + FLECHE + '</a>' : '') + (F.mail ? '<a class="btn creux-n" href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') + boutonRdv('Ouvrir le carnet', 'creux-n') + '</div></div></section>';
  }

  var CONSTR = {
    atelier: function () { return heros + servante + chiffres + mur + tarifs + odo; },
    mecanique: pageMeca, pneus: pagePneus, carrosserie: pageCarro, carnet: pageCarnet, garage: pageGarage
  };

  /* ---------- pied de page ---------- */
  var credits = (F.credits || []).map(e).join(', ');
  var pied = '<footer class="pied"><div class="pd-rideau" aria-hidden="true"><i></i></div><div class="pd-in"><a class="pd-nom" href="#atelier" data-p="atelier">' + e(NOM) + '</a>' +
    '<div class="pd-g"><div><p class="pd-t">' + e(TYPE) + (VILLE ? ' à ' + e(VILLE) : '') + '</p><p>' + (ADR ? e(ADR) + '<br>' : '') + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) + '</p>' + (NUM ? '<p><a href="' + TEL + '">' + e(NUM) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
    (F.facebook || F.instagram ? '<p class="pd-rs">' + (F.facebook ? '<span>Facebook : ' + e(F.facebook) + '</span>' : '') + (F.instagram ? '<span>Instagram : ' + e(F.instagram) + '</span>' : '') + '</p>' : '') + '</div>' +
    '<nav aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="pd-plus"><p class="pd-t">Autant de pages que vous voulez</p><p>Par exemple :</p><ul><li>Occasions à vendre</li><li>Avis de vos clients</li><li>Vos réparations en photos</li><li>Pneus en stock</li><li>Offres du moment</li><li>On recrute</li></ul></div></div>' +
    '<p class="pd-cr">Photos d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + credits + ' (Pexels)' : '') + '.' + (F.siret ? ' SIRET ' + e(F.siret) + '.' : '') + '</p>' +
    '<div class="pd-bas"><p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<br><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a></div></div></footer>';

  /* ---------- le rideau des changements de page, et celui de l'ouverture (07/12 : plus de volet Bonjour) ---------- */
  var rideau = '<div class="rideau" id="rideau" aria-hidden="true"><div class="rd-lames"></div>' +
    '<div class="rd-page"><small id="rd-num">Baie 1</small><b id="rd-t">Atelier</b></div><div class="rd-barre"><i class="rd-poignee"></i></div></div>' +
    (H.classList.contains('ouverture') ? '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-lum"></div><div class="ouv-r"><div class="rd-lames"></div><div class="ouv-reflet"></div><div class="ouv-nom"></div>' +
    '<div class="rd-barre"><i class="rd-poignee"></i></div></div></div>' : '');

  B.insertAdjacentHTML('afterbegin', typo(tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page" id="p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied) + rideau);

  /* ================= MÉCANIQUE DE LA PAGE ================= */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.3 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  // apparitions au défilement
  var vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); if (x.target.classList.contains('rl')) rouler(x.target); } });
  }, { rootMargin: '0px 0px -7% 0px' });
  // animations sans fin mises en pause hors écran
  var veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); }); }, { rootMargin: '80px 0px' });
  function observer(page) {
    page.querySelectorAll('.ap, .tt, .rl, .grains li').forEach(function (el) { if (!el.classList.contains('vu')) vigie.observe(el); });
    page.querySelectorAll('.heros, .bloc').forEach(function (s) { veille.observe(s); });
  }

  // compteurs à rouleaux
  function rouler(rl, valeur) {
    var cols = rl.querySelectorAll('.rl-c');
    if (valeur != null) {
      var s = String(valeur); while (s.length < cols.length) s = '0' + s; s = s.slice(-cols.length);
      for (var i = 0; i < cols.length; i++) cols[i].dataset.c = s.charAt(i);
    }
    for (var k = 0; k < cols.length; k++) cols[k].firstChild.style.transform = 'translateY(' + (-10 * +cols[k].dataset.c) + '%)';
  }

  // titres : la taille baisse jusqu'à ce que le mot le plus long tienne (une mesure au chargement et au redimensionnement)
  function ajuster(racine) {
    (racine || D).querySelectorAll('.h-nom, .titre-page, .gros-tel, .pd-nom, .rd-nom').forEach(function (h) {
      if (!h.offsetParent && !h.closest('.rideau')) return;
      h.style.fontSize = '';
      var dispo = h.clientWidth; if (!dispo) return;
      var plus = 0;
      h.querySelectorAll('.mot').forEach(function (m) { plus = Math.max(plus, m.scrollWidth); });
      if (!h.querySelector('.mot')) plus = h.scrollWidth;
      if (plus > dispo) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * dispo / plus * .97) + 'px';
    });
  }

  /* ---------- pages et rideau ---------- */
  var courante = null, enRideau = false;
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });
  var rd = D.getElementById('rideau');
  function montrer(id) {
    D.querySelectorAll('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    D.querySelectorAll('[data-p]').forEach(function (a) { if (a.dataset.p === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id; H.dataset.page = id;
    enHaut();
    var pg = D.getElementById('p-' + id);
    ajuster(pg); observer(pg); mesurer();
    if (id === 'carnet') { majCarnet(); majOR(); }
    surDefile();
  }
  function aller(id, sans) {
    if (!NOMS[id]) id = 'atelier';
    fermerMenu();
    if (id === courante) { enHaut(); return; }
    if (sans || CALME || !courante) { montrer(id); return; }
    if (enRideau) return;
    enRideau = true;
    D.getElementById('rd-t').textContent = NOMS[id];
    D.getElementById('rd-num').textContent = 'Baie ' + (IDS.indexOf(id) + 1) + ' / ' + IDS.length;
    rd.className = 'rideau page-v';
    void rd.offsetWidth;
    rd.className = 'rideau page-v descend';
    setTimeout(function () { montrer(id); rd.className = 'rideau page-v pose'; }, 520);
    setTimeout(function () { rd.className = 'rideau page-v remonte'; }, 900);
    setTimeout(function () { rd.className = 'rideau'; enRideau = false; }, 1600);
  }
  function lireAncre() { var h = location.hash.replace('#', ''); return NOMS[h] ? h : (h === 'demande' ? 'carnet' : null); }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (a.dataset.ajoute) { ajouterTravaux(a.dataset.ajoute); }
    if (a.id === 'odo-go') { var v = parseInt(String(D.getElementById('odo-in').value).replace(/\D/g, ''), 10); if (v >= 0) ETAT.km = clamp(Math.round(v / 1000) * 1000, 0, 300000); }
    if (NOMS[id]) { ev.preventDefault(); if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); aller(id); }
    else if (id === '' || id === '#') ev.preventDefault();
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'atelier'); });

  /* ---------- menu du téléphone ---------- */
  var burger = D.querySelector('.burger'), menu = D.getElementById('menu');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Ouvrir le menu'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden;
    if (o) menu.style.top = Math.max(0, D.querySelector('.tete').getBoundingClientRect().bottom) + 'px';
    menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- la servante ---------- */
  var tiroirs = [].slice.call(D.querySelectorAll('.tiroir'));
  function ouvrir(i, focus) {
    tiroirs.forEach(function (t, k) { var on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; t.classList.toggle('ouvert', on); });
    D.querySelectorAll('.sv-p').forEach(function (p, k) { p.hidden = k !== i; if (k === i) { p.classList.remove('entre'); void p.offsetWidth; p.classList.add('entre'); } });
    if (focus) tiroirs[i].focus();
  }
  tiroirs.forEach(function (t, i) {
    t.addEventListener('click', function () { ouvrir(i); });
    t.addEventListener('keydown', function (ev) {
      var n = tiroirs.length, j = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? (i + n - 1) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
      if (j >= 0) { ev.preventDefault(); ouvrir(j, true); }
    });
  });
  if (tiroirs.length) tiroirs[0].classList.add('ouvert');

  /* ---------- compteur de l'accueil ---------- */
  var odoIn = D.getElementById('odo-in');
  if (odoIn) odoIn.addEventListener('input', function () {
    var v = String(odoIn.value).replace(/\D/g, '').slice(0, 6);
    if (odoIn.value !== v) odoIn.value = v;
    rouler(D.querySelector('.odo .rl'), v || '0');
  });
  if (odoIn) odoIn.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); D.getElementById('odo-go').click(); } });

  /* ---------- le pont et la clé : progression au défilement (mesures au redimensionnement seulement) ---------- */
  var ZONES = [];
  function mesurer() {
    ZONES = [];
    var pg = D.getElementById('p-' + courante); if (!pg) return;
    var vh = window.innerHeight, sy = window.scrollY;
    var pt = pg.querySelector('.pont');
    if (pt) {
      var vt = pt.querySelector('.vt-b'), sc = pt.querySelector('.scene');
      var ch = vt.offsetHeight, sh = sc.offsetHeight;
      sc.style.setProperty('--ch', ch + 'px');
      var course = Math.max(60, sh * .9 - ch - Math.max(sh * .12, 40));
      sc.style.setProperty('--course', course + 'px');
      ZONES.push({ t: 'pont', el: pt, haut: pt.getBoundingClientRect().top + sy, long: pt.offsetHeight - vh, course: course, charge: pt.querySelector('.charge'), ombre: pt.querySelector('.ombre'), roues: pt.querySelectorAll('.vt-tr'), etq: pt.querySelectorAll('.etq li'), h: D.getElementById('pont-h'), n: D.getElementById('pont-n'), der: -1 });
    }
    var cs = pg.querySelector('.cle-s');
    if (cs) ZONES.push({ t: 'cle', el: cs, haut: cs.getBoundingClientRect().top + sy, long: cs.offsetHeight - vh, cle: D.getElementById('cle'), ecrous: cs.querySelectorAll('.ecrou'), n: D.getElementById('cle-n'), c: D.getElementById('cle-c'), ordre: cs.querySelectorAll('.ordre span'), der: '' });
    var geo = pg.querySelector('.geo');
    if (geo) ZONES.push({ t: 'geo', el: geo, haut: geo.getBoundingClientRect().top + sy - vh, long: vh * .9, v: D.getElementById('geo-v'), der: -1 });
  }
  var ETOILE = [0, 2, 4, 1, 3];
  var ECR = [0, 1, 2, 3, 4].map(function (k) { var a = (-90 + 72 * k) * Math.PI / 180; return [Math.cos(a) * 50, Math.sin(a) * 50, -90 + 72 * k]; });
  function lisse(t) { return t * t * (3 - 2 * t); }
  function surDefile() {
    var sy = window.scrollY;
    for (var z = 0; z < ZONES.length; z++) {
      var Z = ZONES[z], p = clamp((sy - Z.haut) / Math.max(1, Z.long), 0, 1);
      if (Z.t === 'pont') {
        var m = lisse(clamp((p - .04) / .5, 0, 1));
        var y = -m * Z.course;
        Z.charge.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
        Z.ombre.style.opacity = (1 - m * .75).toFixed(3);
        Z.ombre.style.transform = 'scaleX(' + (1 - m * .3).toFixed(3) + ')';
        var nb = 0, q = clamp((p - .44) / .42, 0, 1);
        for (var i = 0; i < Z.etq.length; i++) { var on = q > (i + .3) / Z.etq.length * .96; if (on) nb++; if (Z.etq[i].classList.contains('on') !== on) Z.etq[i].classList.toggle('on', on); }
        var hmm = Math.round(m * 1850 / 10) * 10;
        if (hmm !== Z.der) { Z.der = hmm; Z.h.textContent = km(hmm); Z.n.textContent = nb; }
        else if (+Z.n.textContent !== nb) Z.n.textContent = nb;
        for (var r = 0; r < Z.roues.length; r++) Z.roues[r].style.transform = 'rotate(' + (m * 40 * (r ? 1 : -1)).toFixed(1) + 'deg)';
      } else if (Z.t === 'cle') {
        var u = clamp((p - .06) / .86, 0, .99999) * 5, s = Math.floor(u), t = u - s;
        var cible = ECR[ETOILE[s]], prec = s ? ECR[ETOILE[s - 1]] : [cible[0] + 150, cible[1] + 120, cible[2] - 40];
        var mv = lisse(clamp(t / .22, 0, 1)), sr = clamp((t - .22) / .6, 0, 1);
        var x = prec[0] + (cible[0] - prec[0]) * mv, yy = prec[1] + (cible[1] - prec[1]) * mv;
        var base = (prec[2] + (cible[2] - prec[2]) * mv) + 120, ang = base - 14 + sr * 26;
        Z.cle.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + yy.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
        var couple = Math.round(110 * Math.pow(sr, 1.6)), cl = s + ':' + (t > .82 ? 1 : 0) + ':' + couple;
        if (cl !== Z.der) {
          Z.der = cl;
          Z.n.textContent = p < .06 ? 0 : s + 1; Z.c.textContent = p < .06 ? 0 : couple;
          for (var k2 = 0; k2 < 5; k2++) { var idx = ETOILE.indexOf(k2); Z.ecrous[k2].classList.toggle('serre', idx < s || (idx === s && t > .82)); }
          for (var o = 0; o < 5; o++) Z.ordre[o].classList.toggle('on', o === s && p >= .06);
          Z.el.classList.toggle('clic', t > .82 && t < .97);
        }
      } else if (Z.t === 'geo') {
        var g = lisse(clamp(p, 0, 1)), deg = Math.round((48 - 43 * g));
        if (deg !== Z.der) { Z.der = deg; Z.v.textContent = '+0°' + (deg < 10 ? '0' : '') + deg + '′'; Z.el.style.setProperty('--a', (deg / 60 * 6).toFixed(2) + 'deg'); }
      }
    }
  }
  if (lenis) lenis.on('scroll', surDefile); else window.addEventListener('scroll', surDefile, { passive: true });
  var tRs; window.addEventListener('resize', function () { clearTimeout(tRs); tRs = setTimeout(function () { ajuster(); mesurer(); surDefile(); }, 140); });

  /* ---------- lire son pneu ---------- */
  D.querySelectorAll('.fl-b').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = PNEU_PARTS[+b.dataset.i];
      D.querySelectorAll('.fl-b').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      D.getElementById('fl-n').textContent = p[1]; D.getElementById('fl-t').textContent = typo(p[2]);
      var ex = D.querySelector('.fl-exp'); ex.classList.remove('flash'); void ex.offsetWidth; ex.classList.add('flash');
    });
  });
  var flIn = D.getElementById('fl-in');
  if (flIn) flIn.addEventListener('input', function () { ETAT.dim = flIn.value.trim().slice(0, 40); });

  /* ================= LE CARNET ================= */
  var ETAT = { km: 98000, an: AN - 7, en: 'essence', der: '0', aj: {}, jour: '', moment: '', dim: '' };
  function ajouterTravaux(k) { ETAT.aj[k] = true; }
  function lignesCarnet() {
    var age = Math.max(0, AN - ETAT.an), k = ETAT.km, el = ETAT.en === 'electrique', L = [];
    function a(cle, n, s, t, offre) { L.push({ k: cle, n: n, s: s, t: t, offre: offre !== false }); }
    var der = ETAT.der;
    if (KEYS.indexOf('entretien') >= 0) {
      if (el) a('entretien', 'Entretien', der === '1' ? 'ok' : 'prevoir', 'Pas de vidange sur une électrique, mais un entretien quand même : freins, filtre d’habitacle, liquides, selon le carnet.');
      else a('entretien', 'Vidange et filtres', der === '1' ? 'ok' : 'prevoir', der === '1' ? 'Faite il y a moins d’un an : la prochaine selon le carnet, souvent tous les 15 000 à 30 000 km.' : 'Selon le carnet : souvent une fois par an, ou tous les 15 000 à 30 000 km.' + (der === '0' ? ' Dans le doute, on regarde.' : ''));
    }
    if (KEYS.indexOf('freins') >= 0) a('freins', 'Freins', (age >= 2 && der !== '1') ? 'prevoir' : k >= 30000 ? 'verifier' : 'ok', (age >= 2 && der !== '1') ? 'Liquide de frein : souvent à remplacer tous les 2 ans. Plaquettes et disques contrôlés au passage.' : 'Plaquettes et disques s’usent selon la conduite : un contrôle à chaque entretien.');
    if (KEYS.indexOf('distribution') >= 0 && !el) a('distribution', 'Distribution', (k >= 150000 || age >= 10) ? 'prevoir' : (k >= 90000 || age >= 6) ? 'verifier' : 'ok',
      (k >= 150000 || age >= 10) ? 'À ce kilométrage ou à cet âge, la courroie est souvent arrivée à échéance, si elle n’a pas déjà été changée.' : (k >= 90000 || age >= 6) ? 'L’échéance approche sur beaucoup de moteurs : regardez votre carnet, en kilomètres et en années.' : 'Rien à prévoir pour l’instant sur la plupart des moteurs. L’échéance est dans le carnet.');
    if (KEYS.indexOf('pneus') >= 0) a('pneus', 'Pneus', k >= 40000 ? 'verifier' : 'ok', 'Usure (1,6 mm au minimum), pression une fois par mois, et l’âge : un pneu de plus de 5 ans se surveille.');
    var ct = AN - ETAT.an;
    a('controle-technique', 'Contrôle technique', ct === 4 ? 'prevoir' : ct >= 3 ? 'verifier' : 'ok',
      ct < 3 ? 'Premier contrôle avant les 4 ans de la voiture : en ' + (ETAT.an + 4) + '.' : ct === 3 ? 'Le premier contrôle arrive : avant les 4 ans de la voiture, en ' + (ETAT.an + 4) + '.' : ct === 4 ? 'Premier contrôle technique cette année, dans les 6 mois avant les 4 ans de la voiture.' : 'Tous les 2 ans : la date limite est inscrite sur votre carte grise et sur le dernier procès-verbal.', KEYS.indexOf('controle-technique') >= 0);
    if (KEYS.indexOf('climatisation') >= 0) a('climatisation', 'Climatisation', age >= 3 ? 'verifier' : 'ok', 'Une recharge et un contrôle souvent tous les 2 à 3 ans, et le filtre d’habitacle chaque année.');
    if (KEYS.indexOf('batterie') >= 0) a('batterie', 'Batterie', age >= 5 ? 'verifier' : 'ok', el ? 'La petite batterie de 12 volts s’use aussi : un test prend quelques minutes.' : 'Une batterie dure souvent 4 à 6 ans : un test prend quelques minutes.');
    if (KEYS.indexOf('amortisseurs') >= 0) a('amortisseurs', 'Amortisseurs', k >= 80000 ? 'verifier' : 'ok', 'Un contrôle est souvent conseillé vers 80 000 km, plus tôt sur routes abîmées.');
    if (KEYS.indexOf('embrayage') >= 0 && !el) a('embrayage', 'Embrayage', k >= 150000 ? 'verifier' : 'ok', 'Il s’use selon la conduite : rien à faire sans symptôme (pédale haute, patinage, bruit).');
    if (KEYS.indexOf('diagnostic') >= 0 && (el || ETAT.en === 'hybride')) a('diagnostic', 'Batterie de traction', age >= 5 ? 'verifier' : 'ok', 'Un bilan de l’état de la batterie, utile aussi avant de vendre la voiture.');
    if (KEYS.indexOf('geometrie') >= 0) a('geometrie', 'Parallélisme', 'ok', 'À refaire après un choc de trottoir, ou avec des pneus neufs.');
    return L;
  }
  var STAMP = { prevoir: 'À prévoir', verifier: 'À vérifier', ok: 'Plus tard' };
  var LIGNES = [];
  function majCarnet() {
    var ul = D.getElementById('lignes'); if (!ul) return;
    LIGNES = lignesCarnet();
    var nP = 0;
    ul.innerHTML = typo(LIGNES.map(function (l, i) {
      if (l.s === 'prevoir') nP++;
      if (ETAT.aj[l.k] == null && l.s === 'prevoir' && l.offre) ETAT.aj[l.k] = true;
      var c = !!ETAT.aj[l.k];
      return '<li class="ln ' + l.s + '" style="--i:' + i + '"><div class="ln-t"><b>' + e(l.n) + '</b><p>' + e(l.t) + '</p>' + (l.offre ? '<label class="ln-aj"><input type="checkbox" data-k="' + l.k + '"' + (c ? ' checked' : '') + '><span>Ajouter à ma demande</span></label>' : '') + '</div><span class="cachet">' + STAMP[l.s] + '</span></li>';
    }).join(''));
    D.getElementById('fe-resume').textContent = 'À prévoir : ' + nP;
    ul.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.addEventListener('change', function () { ETAT.aj[c.dataset.k] = c.checked; majOR(); }); });
    var km6 = String(ETAT.km); D.querySelectorAll('.td-km .rl').forEach(function (r) { rouler(r, km6); });
    var rg = D.getElementById('c-km'); if (rg) { rg.value = ETAT.km; rg.setAttribute('aria-valuetext', km(ETAT.km) + ' km'); }
    majOR();
  }
  var tdb = D.getElementById('tdb');
  if (tdb) {
    D.getElementById('c-km').addEventListener('input', function (ev) { ETAT.km = +ev.target.value; majCarnet(); });
    D.getElementById('c-an').addEventListener('change', function (ev) { ETAT.an = +ev.target.value; resetAuto(); majCarnet(); });
    tdb.addEventListener('change', function (ev) {
      if (ev.target.name === 'energie') { ETAT.en = ev.target.value; resetAuto(); majCarnet(); }
      if (ev.target.name === 'derniere') { ETAT.der = ev.target.value; resetAuto(); majCarnet(); }
    });
  }
  // quand la situation change, les cases cochées d'office sont recalculées (celles cochées à la main restent)
  var MAIN = {};
  function resetAuto() { for (var k in ETAT.aj) if (!MAIN[k]) delete ETAT.aj[k]; }
  D.addEventListener('change', function (ev) { if (ev.target.matches && ev.target.matches('#lignes input')) MAIN[ev.target.dataset.k] = true; });

  /* ---------- l'ordre de réparation ---------- */
  var OR = D.getElementById('or');
  function travaux() {
    var t = [];
    LIGNES.forEach(function (l) { if (ETAT.aj[l.k] && l.offre) t.push(l.n); });
    for (var k in ETAT.aj) if (ETAT.aj[k] && !LIGNES.some(function (l) { return l.k === k; }) && PREST[k]) t.push(PREST[k].n);
    return t;
  }
  function message() {
    var f = OR.elements, t = travaux(), L = [];
    L.push('Bonjour, je souhaite prendre rendez-vous au garage ' + NOM.replace(/^garage\s+/i, '') + '.');
    var veh = f.vehicule.value.trim();
    L.push('Véhicule : ' + (veh || 'à préciser') + ' (' + ETAT.an + ', ' + ENERGIES.filter(function (x) { return x[0] === ETAT.en; })[0][1].toLowerCase() + ', ' + km(ETAT.km).replace(/ /g, ' ') + ' km)' + (f.immat.value.trim() ? ', ' + f.immat.value.trim().toUpperCase() : '') + '.');
    if (t.length) L.push('À faire : ' + t.join(', ') + '.');
    if (ETAT.dim) L.push('Pneus : ' + ETAT.dim + '.');
    if (ETAT.jour || ETAT.moment) L.push('Jour souhaité : ' + [ETAT.jour, ETAT.moment].filter(Boolean).join(' ') + '.');
    if (f.pret && f.pret.checked) L.push('J’aurais besoin d’un véhicule de prêt.');
    if (f.msg.value.trim()) L.push(f.msg.value.trim());
    var qui = [f.nom.value.trim(), f.tel.value.trim()].filter(Boolean).join(', ');
    if (qui) L.push(qui);
    return L.join('\n');
  }
  function majOR() {
    if (!OR) return;
    var t = travaux(), box = D.getElementById('or-trav');
    box.innerHTML = t.length ? t.map(function (x) { return '<span class="trav">' + e(x) + '</span>'; }).join('') : '<span class="trav vide">Cochez des lignes dans le carnet, ou décrivez votre besoin plus bas.</span>';
    var msg = message(), s = D.getElementById('env-sms'), m = D.getElementById('env-mail');
    if (s) s.href = 'sms:' + telIntl(MOBILE) + '?&body=' + encodeURIComponent(msg);
    if (m) m.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(msg);
    var pret = !!(OR.elements.nom.value.trim() && (OR.elements.tel.value.trim() || OR.elements.vehicule.value.trim()) && (t.length || OR.elements.msg.value.trim()));
    OR.classList.toggle('prete', pret);
  }
  if (OR) {
    OR.addEventListener('input', majOR);
    OR.addEventListener('change', majOR);
    ['or-jour', 'or-moment'].forEach(function (id) {
      var g = D.getElementById(id);
      g.addEventListener('click', function (ev) {
        var b = ev.target.closest('.puce'); if (!b) return;
        var deja = b.getAttribute('aria-pressed') === 'true';
        g.querySelectorAll('.puce').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (!deja) b.setAttribute('aria-pressed', 'true');
        ETAT[id === 'or-jour' ? 'jour' : 'moment'] = deja ? '' : b.dataset.v;
        majOR();
      });
    });
    var cp = D.getElementById('env-copie');
    if (cp) cp.addEventListener('click', function () { try { navigator.clipboard.writeText(message()); cp.textContent = 'Demande copiée'; } catch (x) { } });
  }

  /* ================= DÉPART ================= */
  var depart = lireAncre() || 'atelier';
  if (location.hash === '#demande') history.replaceState(null, '', '#carnet');
  montrer(depart);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { ajuster(); mesurer(); surDefile(); });
  window.addEventListener('load', function () { ajuster(); mesurer(); surDefile(); });

  /* ================= L'OUVERTURE (07/12 : remplace le volet Bonjour) =================
     Le rideau métallique de l'atelier est baissé. Le nom du garage s'y peint au pochoir, lettre à lettre, exactement
     à l'endroit et à la taille du nom de l'accueil, pendant que le rideau se décolle du sol par à-coups (la lumière de
     l'atelier passe dessous). Quand les polices et la photo d'accueil sont prêtes (0,9 s au moins, 2,5 s au plus), le
     moteur l'enroule d'un trait : il découvre l'accueil, le vrai nom à la place du nom peint. Aucun écran intermédiaire.
     Tout est calculé à partir du temps ; ?ouverture=x fige une image (0 à 1 : le chargement, 1 à 2 : la transition). */
  var ouvEl = D.getElementById('ouv');
  if (ouvEl && depart === 'atelier') ouvrirRideau(); /* 10/12 : renommé, il écrasait ouvrir() des tiroirs de la servante (plus aucun tiroir ne s'ouvrait) */
  else { H.classList.remove('ouverture'); if (ouvEl) ouvEl.remove(); }

  function ouvrirRideau() {
    var T_MIN = 950, T_MAX = 2500, T_TR = 900;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var r = ouvEl.querySelector('.ouv-r'), peint = ouvEl.querySelector('.ouv-nom'), reflet = ouvEl.querySelector('.ouv-reflet');
    var hn = D.querySelector('#p-atelier .h-nom');
    hn.classList.add('vu');
    var LT = [];
    // le nom peint : une copie du vrai titre (mêmes mots, même taille, même place), lettre par lettre
    function peindre() {
      ajuster(D.getElementById('p-atelier'));
      var rc = hn.getBoundingClientRect(), cs = getComputedStyle(hn);
      var cl = hn.cloneNode(true);
      cl.removeAttribute('aria-label');
      cl.className = 'tt h-nom vu ouv-peint';
      cl.style.cssText = 'left:' + rc.left + 'px;top:' + rc.top + 'px;width:' + rc.width + 'px;font-size:' + cs.fontSize + ';line-height:' + cs.lineHeight + ';letter-spacing:' + cs.letterSpacing + ';text-align:' + cs.textAlign;
      cl.querySelectorAll('.mot>span').forEach(function (s) {
        s.innerHTML = s.textContent.split('').map(function (c) { return '<i>' + e(c) + '</i>'; }).join('');
      });
      peint.innerHTML = ''; peint.appendChild(cl);
      LT = [].slice.call(cl.querySelectorAll('.mot i'));
      // l'enseigne (métier, ville) peinte elle aussi au pochoir, à sa place (l'accueil la tient 26 px plus bas avant d'entrer)
      var en = D.querySelector('#p-atelier .heros .ens');
      ENS = null;
      if (en) {
        var re = en.getBoundingClientRect(), ce = en.cloneNode(true);
        ce.className = 'ens ouv-ens';
        ce.style.cssText = 'left:' + re.left + 'px;top:' + (re.top - 26) + 'px';
        peint.appendChild(ce); ENS = ce;
      }
    }
    var ENS = null, lum = ouvEl.querySelector('.ouv-lum');
    function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
    function ease3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function sortie(t) { return 1 - Math.pow(1 - t, 3); }
    function ressort(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
    // le rideau se décolle par trois à-coups pendant le chargement (le moteur force), d'un peu plus de 3 % de l'écran
    function decolle(t) {
      var vh = innerHeight, l = 0;
      [260, 540, 800].forEach(function (d, i) { l += vh * (i === 2 ? .016 : .011) * ressort(borne((t - d) / 190, 0, 1)); });
      return l;
    }
    function dessiner(t, k) {
      var n = LT.length || 1, pas = Math.min(60, 600 / n);
      LT.forEach(function (l, i) {
        var u = borne((t - 120 - i * pas) / 230, 0, 1), s = sortie(u);
        l.style.opacity = (s * .9).toFixed(3);
        l.style.textShadow = '0 0 ' + (0.02 + (1 - s) * .16).toFixed(3) + 'em rgba(20,22,25,' + (.15 + .5 * (1 - s)).toFixed(2) + ')';
      });
      if (ENS) { var ue = sortie(borne((t - 640) / 200, 0, 1)); ENS.style.opacity = (ue * .9).toFixed(3); ENS.style.transform = 'scale(' + (1.08 - .08 * ue).toFixed(4) + ')'; }
      var lv = decolle(t), y = lv;
      if (k != null) {
        // le moteur enroule le rideau : il part doucement, file, puis ralentit en haut
        var u2 = ease3(borne(k / .86, 0, 1));
        y = lv + (innerHeight * 1.04 - lv) * u2;
      }
      r.style.transform = 'translate3d(0,' + (-y).toFixed(1) + 'px,0)';
      // la lumière de l'atelier qui passe sous le rideau, sur le sol (elle s'efface quand il s'enroule)
      lum.style.transform = 'translate3d(0,' + (-y).toFixed(1) + 'px,0)';
      lum.style.opacity = (Math.min(1, lv / (innerHeight * .02)) * (k == null ? 1 : 1 - borne(k / .5, 0, 1))).toFixed(3);
      // le reflet de la lumière de l'atelier glisse sur les lames quand le rideau monte
      reflet.style.opacity = k == null ? (lv / innerHeight * 6).toFixed(3) : (.2 + .5 * Math.sin(Math.PI * borne(k, 0, 1))).toFixed(3);
    }
    var revele = false;
    function reveler() {
      if (revele) return; revele = true;
      H.classList.remove('ouverture');
      D.querySelectorAll('#p-atelier .heros .ap, #p-atelier .heros .tt').forEach(function (el) { el.classList.add('vu'); });
    }
    function finir() {
      reveler();
      ouvEl.remove();
      if (lenis) lenis.start();
      ajuster(); mesurer(); surDefile();
    }
    function attendre(max) {
      var l = [D.fonts && D.fonts.ready ? D.fonts.ready.catch(function () {}) : Promise.resolve()];
      var im = D.querySelector('#p-atelier .h-ph img');
      if (im) { try { im.loading = 'eager'; } catch (x) {} l.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    peindre();
    dessiner(0, null);
    if (fige != null) {
      attendre(T_MAX).then(function () {
        peindre();
        if (fige <= 1) dessiner(fige * T_MIN, null);
        else { reveler(); dessiner(T_MIN, Math.min(1, fige - 1)); }
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; if (tOuv == null) peindre(); });
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR, 0, 1);
      if (k != null && k > .18) reveler();
      dessiner(tOuv == null ? t : Math.max(tOuv, T_MIN), k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
})();

/* ===== Passe qualité du 10/12 =====
   1. Espaces insécables avant ? ! : ; » et après « : plus de ponctuation seule en début de ligne au téléphone.
   2. Questions (details / summary) : la hauteur glisse à l'ouverture comme à la fermeture, jamais d'à-coup. */
(function () {
  var D = document, R = / ([?!:;»])/g;
  function passe() {
    if (!D.body) return;
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) { if ((/ [?!:;»]|« /).test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) l.push(n); }
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(R, '\u00a0$1').replace(/« /g, '«\u00a0'); });
  }
  var prevu = 0;
  function plus() { if (!prevu) prevu = setTimeout(function () { prevu = 0; passe(); }, 250); }
  function go() { passe(); new MutationObserver(plus).observe(D.body, { childList: true, subtree: true, characterData: true }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();

  D.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || ev.defaultPrevented) return;
    var d = s.parentNode;
    if (!d.animate || D.documentElement.classList.contains('calme')) return;
    ev.preventDefault();
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    var ouvre = !d.open, h0 = d.getBoundingClientRect().height, h1;
    d.style.overflow = 'hidden';
    if (ouvre) { d.open = true; h1 = d.getBoundingClientRect().height; }
    else { d.open = false; h1 = d.getBoundingClientRect().height; d.open = true; }
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvre ? 520 : 420, easing: 'cubic-bezier(.3,.7,.2,1)' });
    d._anim = a;
    a.onfinish = function () { if (!ouvre) d.open = false; d.style.overflow = ''; d._anim = null; };
    a.oncancel = function () { d.style.overflow = ''; };
  });
})();
