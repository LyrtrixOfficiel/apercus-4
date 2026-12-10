/* Garagistes, DA 3D « La vue éclatée » (famille garagistes--moteur-3d, 04/12/2026).
   Script classique (sans module) : la page entière est écrite à partir de window.FICHE. La scène 3D (scene.js, module ES)
   lit window.ECL.cible, la pose que cette page calcule au défilement : angle de caméra, éclatement de la voiture,
   pièce sortie, pièces allumées, repères affichés. Sans WebGL (ou ouverte en file://), un dessin technique prend le relais. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, F = W.FICHE || {}, Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function borne(x, a, b) { return Math.min(b == null ? 1 : b, Math.max(a || 0, x)); }
  function lisse(a, b, x) { var t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function mel(a, b, t) { return a + (b - a) * t; }
  function mob() { return W.innerWidth <= 900; }

  /* ================= la silhouette de la voiture (partagée avec scene.js) ================= */
  var PROFIL = {
    toit: [[0, 0.62], [0.012, 0.69], [0.035, 0.75], [0.08, 0.8], [0.16, 0.855], [0.24, 0.9], [0.265, 0.915], [0.3, 0.99], [0.36, 1.13], [0.42, 1.265], [0.47, 1.35], [0.53, 1.395], [0.6, 1.405], [0.7, 1.39], [0.79, 1.355], [0.86, 1.31], [0.905, 1.26], [0.935, 1.2], [0.955, 1.11], [0.975, 1.0], [0.99, 0.9], [1, 0.84]],
    bas: [[0, 0.32], [0.02, 0.24], [0.06, 0.2], [0.12, 0.18], [0.5, 0.17], [0.88, 0.18], [0.95, 0.21], [0.985, 0.27], [1, 0.34]],
    ceinture: [[0, 0.6], [0.03, 0.72], [0.1, 0.79], [0.2, 0.86], [0.27, 0.905], [0.35, 0.95], [0.55, 0.99], [0.75, 1.03], [0.88, 1.06], [0.93, 1.04], [0.97, 0.98], [1, 0.84]],
    largeur: [[0, 0.6], [0.015, 0.74], [0.045, 0.83], [0.1, 0.875], [0.17, 0.892], [0.24, 0.876], [0.4, 0.87], [0.6, 0.874], [0.79, 0.89], [0.86, 0.886], [0.94, 0.86], [0.98, 0.8], [1, 0.7]]
  };
  var S = W.ECL = { profil: PROFIL, cible: {}, pret3d: false };
  function courbe(t) {
    return function (u) {
      if (u <= t[0][0]) return t[0][1];
      if (u >= t[t.length - 1][0]) return t[t.length - 1][1];
      var i = 0; while (u > t[i + 1][0]) i++;
      var p0 = t[Math.max(0, i - 1)], p1 = t[i], p2 = t[i + 1], p3 = t[Math.min(t.length - 1, i + 2)];
      var h = p2[0] - p1[0], s = (u - p1[0]) / h;
      var m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * h, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * h;
      var s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * p1[1] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[1] + (s3 - s2) * m2;
    };
  }
  // l'élévation de côté, dessinée en SVG (l'ouverture, la scène de repli, le pied de page)
  function elevation(cls, cotes) {
    var T = courbe(PROFIL.toit), B = courbe(PROFIL.bas), C = courbe(PROFIL.ceinture);
    var X = function (u) { return 40 + u * 400; }, Y = function (y) { return 190 - y * 100; };
    var haut = [], bas = [], i, u;
    for (i = 0; i <= 120; i++) { u = i / 120; haut.push(X(u).toFixed(1) + ',' + Y(T(u)).toFixed(1)); }
    for (i = 120; i >= 0; i--) { u = i / 120; bas.push(X(u).toFixed(1) + ',' + Y(B(u)).toFixed(1)); }
    var caisse = 'M' + haut.join(' L') + ' L' + bas.join(' L') + 'Z';
    var vit = function (a, b, m) { var p = [], k; for (k = 0; k <= 20; k++) { u = a + (b - a) * k / 20; p.push(X(u).toFixed(1) + ',' + Y(T(u) - m).toFixed(1)); } for (k = 20; k >= 0; k--) { u = a + (b - a) * k / 20; p.push(X(u).toFixed(1) + ',' + Y(C(u) + 0.04).toFixed(1)); } return 'M' + p.join(' L') + 'Z'; };
    var ceint = []; for (i = 2; i <= 118; i++) { u = i / 120; ceint.push(X(u).toFixed(1) + ',' + Y(Math.min(C(u), T(u) - 0.02)).toFixed(1)); }
    var portes = [0.302, 0.558, 0.568, 0.772].map(function (u) { return '<line class="ev-t" x1="' + X(u) + '" y1="' + Y(Math.max(C(u) + 0.03, T(u) - 0.05)) + '" x2="' + X(u) + '" y2="' + Y(B(u) + 0.08) + '"/>'; }).join('');
    var roue = function (x) { var cx = 40 + (2 - x) / 4 * 400; return '<circle class="ev-r" cx="' + cx + '" cy="' + Y(0.335) + '" r="33.5"/><circle class="ev-j" cx="' + cx + '" cy="' + Y(0.335) + '" r="23"/><circle class="ev-a" cx="' + cx + '" cy="' + Y(0.335) + '" r="36.5"/>'; };
    var c = '';
    if (cotes) {
      c = '<g class="ev-cotes"><line x1="40" y1="212" x2="440" y2="212"/><line x1="40" y1="204" x2="40" y2="220"/><line x1="440" y1="204" x2="440" y2="220"/><text x="240" y="230">4 000</text>' +
        '<line x1="' + (40 + 0.68 / 4 * 400) + '" y1="244" x2="' + (40 + 3.3 / 4 * 400) + '" y2="244"/><line x1="' + (40 + 0.68 / 4 * 400) + '" y1="236" x2="' + (40 + 0.68 / 4 * 400) + '" y2="252"/><line x1="' + (40 + 3.3 / 4 * 400) + '" y1="236" x2="' + (40 + 3.3 / 4 * 400) + '" y2="252"/><text x="240" y="262">2 620</text>' +
        '<line x1="462" y1="' + Y(0) + '" x2="462" y2="' + Y(1.405) + '"/><line x1="454" y1="' + Y(0) + '" x2="470" y2="' + Y(0) + '"/><line x1="454" y1="' + Y(1.405) + '" x2="470" y2="' + Y(1.405) + '"/><text x="482" y="' + Y(0.72) + '" transform="rotate(90 482 ' + Y(0.72) + ')">1 410</text></g>';
    }
    return '<svg class="elevation ' + (cls || '') + '" viewBox="0 0 500 ' + (cotes ? 270 : 200) + '" aria-hidden="true">' +
      '<line class="ev-sol" x1="10" y1="190" x2="490" y2="190"/>' +
      '<path class="ev-c" d="' + caisse + '"/><path class="ev-v" d="' + vit(0.296, 0.548, 0.07) + '"/><path class="ev-v" d="' + vit(0.578, 0.762, 0.07) + '"/><path class="ev-v" d="' + vit(0.786, 0.885, 0.07) + '"/>' +
      '<polyline class="ev-t" points="' + ceint.join(' ') + '"/>' + portes + roue(1.32) + roue(-1.30) + c + '</svg>';
  }

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre garage', ville = F.ville || '', prenom = F.prenom || '';
  var genre = F.genre || (/pneu/i.test(F.metier || '') && !/garage/i.test(F.metier || '') ? 'pneus' : (/carross/i.test(F.metier || '') && !/garage|m[ée]cani/i.test(F.metier || '') ? 'carrosserie' : 'general'));
  var metierCourt = genre === 'pneus' ? 'Pneus et géométrie' : genre === 'carrosserie' ? 'Carrosserie' : 'Garage';
  var aVille = ville ? ' à ' + ville : '';
  var tel = F.mobile || F.fixe || '', telNu = tel.replace(/[^\d+]/g, '');
  var sms = (F.mobile || '').replace(/[^\d+]/g, '');
  var PH = F.ph || {}, PRO = F.photos || [];
  var CREDITS = F.credits || [];
  function src(k, petit) { return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }

  /* ================= les prestations : ce que le garage répare, et la pièce qui s'allume ================= */
  var PREST = {
    entretien: { nom: 'Entretien et vidange', court: 'Vidange, filtres, niveaux, révision', g: 'entretien', rep: 'Vidange et filtres',
      voir: ['L’huile moteur et son filtre', 'Les filtres à air et d’habitacle', 'Les niveaux : refroidissement, freins, lave-glace', 'Les points prévus au carnet d’entretien'],
      quand: 'Souvent une fois par an, ou tous les 15 000 à 30 000 km : c’est le carnet de la voiture qui le dit.', vue: { az: 18, el: 30 } },
    freins: { nom: 'Freinage', court: 'Plaquettes, disques, liquide de frein', g: 'freins', rep: 'Disques et plaquettes',
      voir: ['L’épaisseur des plaquettes', 'L’état des disques', 'Le liquide de frein', 'Le frein de stationnement'],
      quand: 'Les plaquettes s’usent selon la conduite ; le liquide de frein se change souvent tous les 2 ans.', vue: { az: 52, el: 12 } },
    pneus: { nom: 'Pneus', court: 'Montage, équilibrage, réparation', g: 'pneus', rep: 'Pneus',
      voir: ['L’usure des sculptures (1,6 mm au minimum)', 'La pression', 'L’âge et l’état des flancs', 'L’équilibrage au montage'],
      quand: 'La pression se vérifie chaque mois, l’usure à chaque entretien.', vue: { az: 62, el: 9 } },
    geometrie: { nom: 'Géométrie', court: 'Parallélisme, direction', g: 'geometrie', rep: 'Direction',
      voir: ['Le parallélisme', 'Le jeu de la direction', 'Les rotules et les biellettes'],
      quand: 'Quand la voiture tire d’un côté, ou qu’un pneu s’use d’un seul côté.', vue: { az: 40, el: 5 } },
    distribution: { nom: 'Distribution', court: 'Courroie ou chaîne, galets, pompe à eau', g: 'distribution', rep: 'Distribution',
      voir: ['La courroie ou la chaîne', 'Les galets tendeurs', 'La pompe à eau, souvent changée en même temps'],
      quand: 'Selon le moteur, en kilomètres et en années : l’échéance est dans le carnet.', vue: { az: -64, el: 16 } },
    embrayage: { nom: 'Embrayage', court: 'Disque, mécanisme, butée, volant moteur', g: 'embrayage', rep: 'Embrayage',
      voir: ['Le disque et le mécanisme', 'La butée', 'Le volant moteur', 'La commande, câble ou hydraulique'],
      quand: 'Quand il patine, que la pédale durcit ou que les vitesses passent mal.', vue: { az: 74, el: 22 } },
    diagnostic: { nom: 'Diagnostic électronique', court: 'Lecture des défauts, voyants', g: 'diagnostic', rep: 'Calculateur',
      voir: ['La lecture des codes défaut à la valise', 'Le capteur ou le circuit concerné', 'Un essai, puis l’effacement du défaut une fois réparé'],
      quand: 'Dès qu’un voyant s’allume au tableau de bord.', vue: { az: -36, el: 30 } },
    climatisation: { nom: 'Climatisation', court: 'Recharge, recherche de fuite, filtre', g: 'climatisation', rep: 'Climatisation',
      voir: ['La pression et la charge du circuit', 'L’étanchéité, pour trouver une éventuelle fuite', 'Le filtre d’habitacle', 'Le compresseur et le condenseur'],
      quand: 'Quand elle refroidit moins bien, ou avant l’été.', vue: { az: 14, el: 22 } },
    batterie: { nom: 'Batterie et démarrage', court: 'Test, remplacement, alternateur', g: 'batterie', rep: 'Batterie',
      voir: ['La tension et l’état de la batterie', 'La charge de l’alternateur', 'Le démarreur'],
      quand: 'Souvent après 4 à 5 ans, et avant l’hiver.', vue: { az: 34, el: 36 } },
    echappement: { nom: 'Échappement', court: 'Silencieux, catalyseur, filtre à particules', g: 'echappement', rep: 'Échappement',
      voir: ['Les fuites et les fixations', 'Le catalyseur', 'Le filtre à particules sur les diesels'],
      quand: 'Quand le bruit change, ou avant le contrôle technique.', vue: { az: 152, el: 6 } },
    amortisseurs: { nom: 'Amortisseurs et suspension', court: 'Amortisseurs, ressorts, coupelles', g: 'amortisseurs', rep: 'Suspension',
      voir: ['L’efficacité des amortisseurs', 'Les ressorts et les coupelles', 'Les silentblocs'],
      quand: 'Souvent contrôlés vers 80 000 km, ou quand la voiture rebondit et tangue.', vue: { az: 104, el: 14 } },
    'controle-technique': { nom: 'Contrôle technique préparé', court: 'On vérifie tout avant le passage', g: 'feux', autres: ['freins', 'pneus', 'echappement', 'geometrie'], rep: 'Points de contrôle',
      voir: ['L’éclairage et la signalisation', 'Le freinage', 'Les pneus et la direction', 'Les fuites et l’échappement'],
      quand: 'Après ses 4 ans, une voiture passe le contrôle technique tous les 2 ans.', vue: { az: 28, el: 16 } },
    carrosserie: { nom: 'Carrosserie', court: 'Chocs, rayures, éléments', g: 'carrosserie', rep: 'Carrosserie', E: 0.5,
      voir: ['Le débosselage et le redressage', 'Le remplacement d’un élément', 'La préparation et la peinture'],
      quand: 'Après un choc : vous êtes libre de choisir votre réparateur, même avec l’assurance.', vue: { az: 30, el: 15 } },
    peinture: { nom: 'Peinture', court: 'Teinte d’origine, vernis', g: 'carrosserie', rep: 'Peinture', E: 0.35,
      voir: ['La recherche de la teinte d’origine', 'La préparation du support', 'La peinture et le vernis'],
      quand: 'Une rayure qui atteint la tôle se traite avant que la rouille s’y installe.', vue: { az: -30, el: 16 } },
    'pare-brise': { nom: 'Pare-brise et vitrage', court: 'Impacts, remplacement, balais', g: 'pare-brise', rep: 'Pare-brise',
      voir: ['Les impacts et les fissures', 'La réparation ou le remplacement', 'Les balais d’essuie-glace'],
      quand: 'Un petit impact, loin du bord, peut souvent se réparer s’il est traité vite.', vue: { az: 8, el: 26 } },
    utilitaires: { nom: 'Utilitaires', court: 'Fourgons et camionnettes aussi', g: null, rep: 'Utilitaires', voir: ['Les mêmes soins que pour une voiture', 'Adaptés à un véhicule qui travaille'], quand: 'Selon le kilométrage et l’usage du véhicule.', vue: { az: 30, el: 14 } },
    motos: { nom: 'Motos et scooters', court: 'Deux-roues', g: null, rep: 'Deux-roues', voir: ['Entretien, freins, pneus', 'Selon les modèles'], quand: 'Avant la saison, et selon le carnet.', vue: { az: 30, el: 14 } }
  };
  var RE = [['entretien', /entretien|vidange|r[ée]vision|huile|filtre/i], ['freins', /frein|plaquette|disque/i], ['distribution', /distribution|courroie/i],
    ['embrayage', /embrayage|bo[iî]te|volant moteur/i], ['diagnostic', /diagnos|valise|voyant|[ée]lectroni/i], ['climatisation', /clim/i],
    ['echappement', /[ée]chappement|silencieux|catalyseur|\bfap\b|particules/i], ['amortisseurs', /amorti|suspension|train avant|rotule|silent/i],
    ['batterie', /batterie|d[ée]marr|alternateur/i], ['controle-technique', /contr[ôo]le technique|\bct\b|pr[ée].?contr/i],
    ['utilitaires', /utilitaire|fourgon|camionnette/i], ['motos', /moto|scooter|deux.roues/i], ['pneus', /pneu|montage|[ée]quilibrage|jante|valve/i],
    ['geometrie', /g[ée]om[ée]trie|parall[ée]lisme|alignement/i], ['carrosserie', /carross|t[ôo]lerie|d[ée]bossel/i], ['peinture', /peinture|vernis|teinte/i],
    ['pare-brise', /pare.?brise|vitrage|vitre|optique/i]];
  var DEFAUT = ['entretien', 'freins', 'pneus', 'distribution', 'diagnostic', 'climatisation', 'batterie'];
  var CLES = [], LIBRES = [];
  ((F.prestations || []).concat(F.specialites || [])).forEach(function (x) {
    var s = String(x || '').trim(), k = s.toLowerCase();
    if (!s) return;
    if (PREST[k]) { CLES.push(k); return; }
    if (/devis|pr[eê]t|courtoisie|d[ée]pann|remorqu/i.test(s)) return;
    for (var i = 0; i < RE.length; i++) if (RE[i][1].test(s)) { CLES.push(RE[i][0]); return; }
    LIBRES.push(s);
  });
  CLES = CLES.filter(function (k, i) { return CLES.indexOf(k) === i; });
  var A_CONFIRMER = !CLES.length && !LIBRES.length;
  if (!CLES.length) CLES = DEFAUT.slice();
  if (genre === 'pneus') CLES.sort(function (a, b) { return (b === 'pneus' || b === 'geometrie') - (a === 'pneus' || a === 'geometrie'); });
  var CARRO = CLES.indexOf('carrosserie') >= 0 || CLES.indexOf('peinture') >= 0;
  var LETTRES = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  var NOMENC = CLES.map(function (k, i) { return { k: k, p: PREST[k], l: LETTRES[i] }; })
    .concat(LIBRES.map(function (t, i) { return { k: 'libre' + i, p: { nom: t, court: 'Ici, quelques mots sur cette prestation', g: null, rep: t, voir: [], quand: '', vue: { az: 30, el: 14 } }, l: LETTRES[CLES.length + i], libre: true }; }));
  // les étapes de la vue éclatée de l'accueil : une par ensemble de pièces (8 au plus)
  var ETAPES = NOMENC.filter(function (n) { return n.p.g && n.k !== 'peinture' && !(n.k === 'geometrie' && CLES.indexOf('pneus') >= 0); }).slice(0, 8);
  function groupesDe(p) { return p.g ? [p.g].concat(p.autres || []) : []; }

  /* ================= les symptômes : « Qu'est-ce qui ne va pas ? » ================= */
  var SYMPT = [
    { k: 'freinage', t: 'Un bruit en freinant', g: 'freins', zone: 'les freins', voir: ['Les plaquettes et leur témoin d’usure', 'Les disques', 'Le liquide de frein'], conseil: 'Un grincement ou un frottement métallique au freinage se fait regarder vite : il ne disparaît pas tout seul.' },
    { k: 'voyant', t: 'Un voyant est allumé', g: 'diagnostic', zone: 'l’électronique', voir: ['La lecture des codes défaut à la valise', 'Le capteur ou le circuit concerné', 'Un essai après réparation'], conseil: 'Notez sa couleur et sa forme, ou prenez-le en photo. Orange : on prend rendez-vous. Rouge : on s’arrête dès que c’est possible.' },
    { k: 'entretien', t: 'C’est l’heure de l’entretien', g: 'entretien', zone: 'le moteur', voir: ['La vidange et les filtres', 'Les niveaux', 'Les points prévus au carnet'], conseil: 'Gardez le carnet d’entretien sous la main : il dit ce qui est prévu à votre kilométrage.' },
    { k: 'clim', t: 'La clim ne refroidit plus', g: 'climatisation', zone: 'la climatisation', voir: ['La pression et la charge du circuit', 'L’étanchéité du circuit', 'Le filtre d’habitacle'], conseil: 'Une clim perd un peu de gaz chaque année : le contrôle dit s’il faut une recharge ou s’il y a une fuite.' },
    { k: 'vibre', t: 'Ça vibre, ça tire d’un côté', g: 'pneus', autres: ['geometrie', 'amortisseurs'], zone: 'les roues et la direction', voir: ['L’équilibrage des roues', 'Le parallélisme', 'Les pneus, les rotules et les amortisseurs'], conseil: 'Le volant tremble à une certaine vitesse : c’est souvent l’équilibrage. Elle tire d’un côté : souvent le parallélisme ou un pneu.' },
    { k: 'demarrage', t: 'Elle démarre mal', g: 'batterie', zone: 'la batterie', voir: ['La batterie', 'La charge de l’alternateur', 'Le démarreur'], conseil: 'Une batterie fatiguée se remarque d’abord les matins froids.' },
    { k: 'embrayage', t: 'L’embrayage patine', g: 'embrayage', zone: 'l’embrayage', voir: ['Le disque et le mécanisme', 'La butée', 'La commande d’embrayage'], conseil: 'Le moteur monte dans les tours sans que la voiture accélère : c’est le signe le plus courant.' },
    { k: 'echappement', t: 'Un bruit à l’échappement', g: 'echappement', zone: 'l’échappement', voir: ['Les fuites et les fixations', 'Le silencieux', 'Le catalyseur'], conseil: 'Un bruit plus fort qu’avant, ou une odeur de gaz dans l’habitacle, se fait regarder rapidement.' },
    { k: 'courroie', t: 'Un sifflement sous le capot', g: 'distribution', zone: 'les courroies', voir: ['La courroie d’accessoires et ses galets', 'La distribution, si l’échéance approche'], conseil: 'Un sifflement au démarrage vient souvent de la courroie d’accessoires.' },
    { k: 'choc', t: 'Une bosse, une rayure', g: 'carrosserie', zone: 'la carrosserie', voir: ['L’élément touché', 'Ce qui se répare, ce qui se remplace', 'La teinte d’origine'], conseil: 'Prenez la zone en photo et joignez-la au message : c’est plus simple pour en parler.', carro: true },
    { k: 'autre', t: 'Autre chose', g: null, zone: '', voir: ['Une description avec vos mots', 'Un essai sur route si besoin', 'Un diagnostic si nécessaire'], conseil: 'Décrivez simplement ce que vous entendez, sentez ou voyez, et depuis quand.' }
  ].filter(function (s) { return !s.carro || CARRO; });
  var SY = {}; SYMPT.forEach(function (s) { SY[s.k] = s; });
  var PAR_PIECE = { freins: 'freinage', diagnostic: 'voyant', moteur: 'voyant', entretien: 'entretien', climatisation: 'clim', pneus: 'vibre', geometrie: 'vibre', amortisseurs: 'vibre', batterie: 'demarrage', embrayage: 'embrayage', echappement: 'echappement', distribution: 'courroie', carrosserie: CARRO ? 'choc' : null, 'pare-brise': CARRO ? 'choc' : null, feux: null };

  /* ================= les repères d'entretien au kilométrage (page Rendez-vous) ================= */
  var ANNEE = new Date().getFullYear();
  var REPERES = [
    { g: 'entretien', p: 'entretien', km: 15000, t: 'Vidange et filtres', d: 'souvent tous les 15 000 à 30 000 km, ou une fois par an' },
    { g: 'freins', p: 'freins', km: 30000, t: 'Plaquettes de frein', d: 'à contrôler à chaque entretien, l’usure dépend de la conduite' },
    { g: 'pneus', p: 'pneus', km: 30000, t: 'Pneus', d: 'souvent entre 30 000 et 60 000 km pour les pneus avant' },
    { g: 'distribution', p: 'distribution', km: 60000, t: 'Distribution', d: 'selon le moteur, de 60 000 à 180 000 km ou en années : le carnet fait foi' },
    { g: 'amortisseurs', p: 'amortisseurs', km: 80000, t: 'Amortisseurs', d: 'souvent contrôlés vers 80 000 km' },
    { g: 'embrayage', p: 'embrayage', km: 150000, t: 'Embrayage', d: 'sa durée dépend beaucoup de la conduite' },
    { g: 'climatisation', p: 'climatisation', ans: 2, t: 'Climatisation', d: 'un contrôle tous les 2 ans environ' },
    { g: 'batterie', p: 'batterie', ans: 4, t: 'Batterie', d: 'à surveiller après 4 à 5 ans' },
    { g: 'feux', p: 'controle-technique', ans: 4, t: 'Contrôle technique', d: 'tous les 2 ans après les 4 ans de la voiture' }
  ];

  /* ================= les noms des groupes (repères posés sur la voiture) ================= */
  var NOMS_G = { carrosserie: 'Carrosserie', 'pare-brise': 'Pare-brise', feux: 'Éclairage', entretien: 'Vidange, filtres', moteur: 'Moteur', distribution: 'Distribution', embrayage: 'Embrayage', freins: 'Freins', pneus: 'Pneus', geometrie: 'Direction', amortisseurs: 'Suspension', climatisation: 'Climatisation', batterie: 'Batterie', diagnostic: 'Électronique', echappement: 'Échappement' };

  /* ================= le Kazura ================= */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<svg class="fl" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  /* ================= les photos ================= */
  // pro : photos du prospect (en premier partout) ; sinon les photos d'illustration choisies par generer.py
  function fig(k, cls, alt, petit) {
    if (!k) return '<figure class="ph vide ' + (cls || '') + '"><span>Ici, une photo de votre atelier</span></figure>';
    return '<figure class="ph ' + (cls || '') + '"><img src="' + src(k, petit) + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async"><span class="illu">Photo d’illustration</span></figure>';
  }
  function figPro(p, cls) { return '<figure class="ph pro ' + (cls || '') + '"><img src="' + e(p.f) + '" alt="' + e(nom) + '" loading="lazy" decoding="async"></figure>'; }
  function photoDe(cle, cls, alt, i) {
    if (PRO.length && i != null && PRO[i]) return figPro(PRO[i], cls);
    return fig(PH[cle], cls, alt, true);
  }

  /* ================= les heures d'ouverture ================= */
  var JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'], JOURS_L = { lun: 'Lundi', mar: 'Mardi', mer: 'Mercredi', jeu: 'Jeudi', ven: 'Vendredi', sam: 'Samedi', dim: 'Dimanche' };
  function plages(s) { return String(s || '').split(/\s+/).filter(Boolean).map(function (p) { var m = p.split('-'); var a = m[0].split(':'), b = (m[1] || '').split(':'); return [+a[0] * 60 + (+a[1] || 0), +b[0] * 60 + (+b[1] || 0), m[0], m[1]]; }); }
  function statut() {
    var h = F.horaires; if (!h) return null;
    var d = new Date(), j = JOURS[d.getDay()], m = d.getHours() * 60 + d.getMinutes(), p = plages(h[j]);
    for (var i = 0; i < p.length; i++) if (m >= p[i][0] && m < p[i][1]) return { ouvert: true, t: 'Ouvert, ferme à ' + p[i][3] };
    for (i = 0; i < p.length; i++) if (m < p[i][0]) return { ouvert: false, t: 'Fermé, ouvre à ' + p[i][2] };
    for (var k = 1; k < 8; k++) { var jj = JOURS[(d.getDay() + k) % 7], pp = plages(h[jj]); if (pp.length) return { ouvert: false, t: 'Fermé, ouvre ' + (k === 1 ? 'demain' : JOURS_L[jj].toLowerCase()) + ' à ' + pp[0][2] }; }
    return null;
  }

  /* ================= l'en-tête, les pages ================= */
  var PAGES = [['accueil', 'Le garage'], ['atelier', 'Ce qu’on répare'], ['panne', 'Qu’est-ce qui ne va pas ?'], ['rdv', 'Rendez-vous'], ['venir', 'Nous trouver']];
  if (genre === 'pneus') PAGES[0][1] = 'L’atelier';
  var NUM = {}; PAGES.forEach(function (p, i) { NUM[p[0]] = i; });
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('');
  var bande = '<p class="bande"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<b>Kazura</b></a><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>';
  var telA = tel ? '<a class="tel" href="tel:' + e(telNu) + '"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2h3l1.5 4-2 1.5a10 10 0 0 0 5 5L14 10.5l4 1.5v3a2 2 0 0 1-2 2A14 14 0 0 1 3 4a2 2 0 0 1 2-2z" fill="currentColor"/></svg>' + e(tel) + '</a>' : '';

  /* ---------- l'accueil ---------- */
  var st = statut();
  var disp = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
  var kicker = '<p class="kicker"><span class="kc-m">' + e(metierCourt) + '</span><span class="kc-v">' + e(ville) + '</span>' + (st ? '<span class="kc-s' + (st.ouvert ? ' ouvert' : '') + '">' + e(st.t) + '</span>' : '') + '</p>';
  var phrase = genre === 'pneus' ? 'Pneus, géométrie, freins et entretien' : (CLES.slice(0, 4).map(function (k) { return PREST[k].nom.split(' et ')[0].toLowerCase(); }).join(', ').replace(/^./, function (c) { return c.toUpperCase(); }));
  var accroche = phrase + (ville ? ', à ' + ville + (F.communes && F.communes.length ? ' et alentours' : '') : '') + '.';
  var boutons = '<div class="bts"><a class="bt plein" href="#panne" data-aller="panne">Qu’est-ce qui ne va pas ?' + FL + '</a>' + (tel ? '<a class="bt" href="tel:' + e(telNu) + '">' + e(tel) + '</a>' : '<a class="bt" href="#rdv" data-aller="rdv">Rendez-vous</a>') + '</div>';
  var nomH = '<h1 class="nom-g">' + e(nom).split(' ').map(function (m) { return '<span class="mot">' + m + '</span>'; }).join(' ') + '</h1>';
  var cartePhoto = PRO.length ? figPro(PRO[0], 'hc-ph') : fig(PH.heros, 'hc-ph', 'Atelier de garage');
  var heros = '<section class="sec scene-sec heros" data-z="heros"><div class="hz">' +
    (disp === 'c' ? '<div class="h-carte">' + cartePhoto + '<div class="hc-txt">' + kicker + nomH + '<p class="accroche">' + e(accroche) + '</p>' + boutons + '</div></div>'
      : '<div class="h-txt">' + kicker + nomH + '<p class="accroche">' + e(accroche) + '</p>' + boutons + '</div>') +
    '<p class="h-aide"><span>Faites défiler : la voiture s’ouvre</span></p></div></section>';

  var etapes = '<section class="sec scene-sec eclate"><div class="etape ec-intro" data-z="ec0"><div class="carte col"><p class="lbl">Vue éclatée</p><h2 class="t2">Chaque pièce,<br>un savoir-faire.</h2><p>Faites défiler : la voiture se démonte sous vos yeux, ensemble par ensemble. Chacun est un travail que ' + e(nom) + ' fait à l’atelier.</p></div></div>' +
    ETAPES.map(function (n, i) {
      var p = n.p;
      return '<div class="etape" data-z="ec" data-i="' + i + '"><div class="carte col"><p class="lbl"><b class="repere">' + n.l + '</b>' + e(p.rep) + '</p><h3 class="t3">' + e(p.nom) + '</h3><p class="court">' + e(p.court) + '.</p>' +
        '<ul class="voir">' + p.voir.slice(0, 3).map(function (v) { return '<li>' + e(v) + '</li>'; }).join('') + '</ul>' +
        '<a class="lien" href="#atelier" data-aller="atelier" data-sel="' + n.k + '">Le détail' + FL + '</a></div></div>';
    }).join('') + '<div class="etape ec-fin" data-z="ecfin"><div class="carte col"><p class="lbl">Et tout se remonte</p><h2 class="t2">' + (A_CONFIRMER ? 'Toutes ces pièces,<br>un seul atelier.' : 'Toutes marques,<br>un seul atelier.') + '</h2>' + (A_CONFIRMER ? '<p class="attente">Prestations courantes d’un garage, à confirmer avec vous.</p>' : '') + '</div></div></section>';

  var nbPhotos = Math.max(PRO.length, 0);
  var murPh = [];
  PRO.slice(0, 12).forEach(function (p) { murPh.push(figPro(p, 'm')); });
  (PH.mur || []).forEach(function (k) { if (murPh.length < 7) murPh.push(fig(k, 'm', 'Atelier de garage', true)); });
  var mur = '<section class="sec opaque mur" data-z="plein"><div class="mur-tete"><p class="lbl">' + (PRO.length ? 'Chez ' + e(nom) : 'L’atelier, en vrai') + '</p><h2 class="t2">' + (PRO.length ? 'Les pièces en 3D,<br>l’atelier en photos.' : 'Ici, les photos<br>de votre atelier.') + '</h2>' +
    (PRO.length ? '' : '<p class="note">Photos d’illustration, à remplacer par les vôtres.</p>') + '</div><div class="mur-grille n' + Math.min(7, murPh.length) + '">' + murPh.join('') + '</div></section>';

  var faits = [];
  if (F.devis_gratuit) faits.push(['Devis', 'gratuit, avant toute réparation']);
  if (F.pret_vehicule) faits.push(['Véhicule de prêt', 'sur demande, pendant les travaux']);
  if (F.depannage) faits.push(['Dépannage', 'appelez-nous']);
  faits.push(['Toutes marques', 'sans perdre la garantie constructeur, si l’entretien suit le carnet']);
  if (F.creation) faits.push(['Depuis ' + F.creation, ville ? 'à ' + ville : '']);
  var desc = F.description ? '<blockquote class="mot-txt">« ' + e(F.description) + ' »</blockquote><p class="sign">' + e(prenom ? prenom + ', ' + nom : nom) + '</p>'
    : '<p class="mot-txt vide">Ici, quelques mots ' + (prenom ? 'de ' + e(prenom) : 'du garage') + ' : depuis quand, pour qui, la façon de travailler. Ce que vos clients disent de vous au comptoir.</p>';
  var mot = '<section class="sec opaque motg" data-z="plein"><div class="mot-g"><p class="lbl">Le mot du garage</p>' + desc + '</div><dl class="faits">' + faits.map(function (f) { return '<div><dt>' + e(f[0]) + '</dt><dd>' + e(f[1]) + '</dd></div>'; }).join('') + '</dl></section>';

  var appel = '<section class="sec scene-sec appel" data-z="appel"><div class="col"><p class="lbl">Un bruit, un voyant ?</p><h2 class="t2">Montrez-le<br>sur la voiture.</h2><p>Touchez la pièce qui vous inquiète ou choisissez ce que vous constatez : votre message au garage s’écrit tout seul, il ne reste qu’à l’envoyer.</p><a class="bt plein" href="#panne" data-aller="panne">Qu’est-ce qui ne va pas ?' + FL + '</a></div></section>';
  var pAccueil = heros + etapes + mur + mot + appel;

  /* ---------- ce qu'on répare : la nomenclature ---------- */
  var nomenc = '<section class="sec scene-sec nomenc" data-z="nomenc"><div class="nm-liste col"><p class="lbl">Nomenclature</p><h1 class="t2">Pièce par pièce</h1>' +
    (A_CONFIRMER ? '<p class="attente">Prestations courantes, à confirmer avec vous.</p>' : '') +
    '<ol class="nm" role="listbox" aria-label="Prestations">' + NOMENC.map(function (n) {
      return '<li><button type="button" class="nm-l" data-sel="' + n.k + '" aria-selected="false"><b class="repere">' + n.l + '</b><span class="nm-n">' + e(n.p.nom) + '</span><span class="nm-c">' + e(n.p.court) + '</span></button></li>';
    }).join('') + '</ol></div><div class="nm-fiche col" aria-live="polite"></div></section>';
  var tarifs = '<section class="sec opaque tarifs" data-z="plein"><div class="tf-g"><p class="lbl">Bon à savoir</p><h2 class="t2">Votre garantie,<br>votre garage.</h2>' +
    '<p>Une voiture sous garantie peut être entretenue dans un garage indépendant sans perdre la garantie du constructeur, à condition de suivre le programme d’entretien du carnet, avec des pièces de qualité équivalente. La facture le prouve : gardez-la avec le carnet.</p>' +
    (CARRO ? '<p>Après un sinistre, c’est vous qui choisissez votre réparateur, même si l’assurance en propose un.</p>' : '') + '</div>' +
    '<div class="tf-d"><p class="lbl">Les tarifs</p><table class="tf"><tbody>' + NOMENC.slice(0, 7).map(function (n) { return '<tr><th>' + e(n.p.nom) + '</th><td><span class="trou">Ici, votre prix</span></td></tr>'; }).join('') + '</tbody></table><p class="note">Aucun prix n’est inventé : le tableau se remplit avec vous.</p></div></section>';
  var pAtelier = nomenc + tarifs;

  /* ---------- qu'est-ce qui ne va pas ? ---------- */
  var panne = '<section class="sec scene-sec panne" data-z="panne"><div class="pn-g col"><p class="lbl">Diagnostic</p><h1 class="t2">Un bruit,<br>un voyant ?</h1><p class="pn-aide">' + (mob() ? 'Touchez' : 'Cliquez sur') + ' la pièce qui vous inquiète, ou choisissez :</p>' +
    '<div class="sy" role="group" aria-label="Symptômes">' + SYMPT.map(function (s) { return '<button type="button" class="chip" data-sy="' + s.k + '" aria-pressed="false">' + e(s.t) + '</button>'; }).join('') + '</div></div>' +
    '<div class="pn-d col" aria-live="polite"><p class="pn-rien">Rien de choisi pour l’instant. La voiture est à moitié démontée : chaque pièce se touche.</p></div></section>';
  function composeur(id) {
    var quand = ['Dès que possible', 'Cette semaine', 'La semaine prochaine', 'Je suis souple'];
    return '<form class="demande" id="dm-' + id + '" onsubmit="return false">' +
      '<div class="dm-champs">' +
      '<label class="ch"><span>Votre voiture</span><input name="voiture" autocomplete="off" placeholder="Par exemple Clio diesel 2017"></label>' +
      '<label class="ch court"><span>Kilométrage</span><input name="km" inputmode="numeric" autocomplete="off" placeholder="85 000"></label>' +
      '<div class="ch"><span>Ce que vous demandez</span><div class="dm-objets"></div></div>' +
      '<label class="ch"><span>En quelques mots <small>(facultatif)</small></span><textarea name="mots" rows="2" placeholder="Depuis quand, à quel moment, ce que vous entendez..."></textarea></label>' +
      '<div class="ch"><span>Quand ?</span><div class="chips">' + quand.map(function (q) { return '<button type="button" class="chip" data-quand="' + e(q) + '" aria-pressed="false">' + e(q) + '</button>'; }).join('') + '</div></div>' +
      (F.pret_vehicule ? '<label class="coche"><input type="checkbox" name="pret"><span>J’aurais besoin d’un véhicule de prêt</span></label>' : '') +
      '<label class="ch"><span>Votre prénom</span><input name="prenom" autocomplete="given-name" placeholder="Prénom"></label>' +
      '</div><div class="dm-tel"><div class="tel-ecran"><p class="tel-a">' + e(nom) + (sms ? '<small>' + e(F.mobile) + '</small>' : '') + '</p><p class="bulle"></p><p class="tel-n">Le message s’ouvre sur votre téléphone : c’est vous qui l’envoyez.</p></div>' +
      '<div class="dm-bts">' + (sms ? '<a class="bt plein env-sms" href="#">Envoyer par SMS' + FL + '</a>' : '') + (F.mail ? '<a class="bt env-mail" href="#">Par mail</a>' : '') + (tel ? '<a class="bt" href="tel:' + e(telNu) + '">Appeler</a>' : '') +
      '<button type="button" class="bt copier">Copier le message</button></div></div></form>';
  }
  var pPanne = panne + '<section class="sec opaque dm-sec" data-z="plein" id="demande-panne"><p class="lbl">Votre demande</p><h2 class="t2">Prête à partir.</h2>' + composeur('panne') + '</section>';

  /* ---------- rendez-vous : le kilométrage ---------- */
  var annees = []; for (var a = ANNEE; a >= ANNEE - 30; a--) annees.push(a);
  var km = '<section class="sec scene-sec kmsec" data-z="km"><div class="km-g col"><p class="lbl">Entretien</p><h1 class="t2">Où en est<br>votre voiture ?</h1>' +
    '<label class="ch"><span>Kilométrage</span><input type="range" class="km-r" min="0" max="250000" step="5000" value="85000" aria-label="Kilométrage"><output class="km-o">85 000 km</output></label>' +
    '<label class="ch"><span>Mise en circulation</span><select class="km-a">' + annees.map(function (y) { return '<option' + (y === ANNEE - 7 ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></label>' +
    '<p class="note">Repères courants : le carnet d’entretien de votre voiture fait foi.</p></div><div class="km-d col"><p class="lbl">À regarder à ce kilométrage</p><ul class="km-l"></ul></div></section>';
  var pRdv = km + '<section class="sec opaque dm-sec" data-z="plein" id="demande-rdv"><p class="lbl">Rendez-vous</p><h2 class="t2">Votre demande.</h2>' + composeur('rdv') + '</section>';

  /* ---------- nous trouver ---------- */
  var hor = F.horaires ? '<table class="hor"><tbody>' + ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map(function (j) { var p = plages(F.horaires[j]); return '<tr' + (JOURS[new Date().getDay()] === j ? ' class="auj"' : '') + '><th>' + JOURS_L[j] + '</th><td>' + (p.length ? p.map(function (x) { return x[2] + ' à ' + x[3]; }).join(', ') : 'Fermé') + '</td></tr>'; }).join('') + '</tbody></table>'
    : '<p class="trou bloc">Ici, vos horaires d’ouverture</p>';
  var adr = F.adresse ? e(F.adresse) + '<br>' : '';
  var itin = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((F.adresse ? F.adresse + ', ' : '') + (F.cp ? F.cp + ' ' : '') + ville);
  var communes = (F.communes || []).length ? '<p class="communes"><span class="lbl">On vient aussi de</span>' + F.communes.map(e).join(', ') + '</p>' : '';
  var venir = '<section class="sec scene-sec venir" data-z="venir"><div class="vn-g col"><p class="lbl">Vue de dessus</p><h1 class="t2">Au garage</h1>' +
    '<p class="adr">' + adr + e((F.cp ? F.cp + ' ' : '') + ville) + (F.dans ? '<small>' + e(F.dans) + '</small>' : '') + '</p>' +
    '<div class="bts"><a class="bt plein" href="' + e(itin) + '" target="_blank" rel="noopener">Itinéraire' + FL + '</a>' + (tel ? '<a class="bt" href="tel:' + e(telNu) + '">' + e(tel) + '</a>' : '') + '</div>' + communes + '</div>' +
    '<div class="vn-d col"><p class="lbl">Horaires</p>' + (st ? '<p class="statut' + (st.ouvert ? ' ouvert' : '') + '">' + e(st.t) + '</p>' : '') + hor + '</div></section>';
  var QR = [
    ['Faut-il prendre rendez-vous ?', 'C’est plus simple pour vous recevoir à l’heure et prévoir les pièces. Pour une urgence, appelez.'],
    ['Combien de temps garde-t-on ma voiture ?', 'Une vidange ou des plaquettes se font souvent dans la journée. Pour une réparation plus longue, on vous le dit au moment du devis.'],
    ['Est-ce que je perds ma garantie constructeur ?', 'Non, si l’entretien suit le carnet avec des pièces de qualité équivalente. La facture en garde la trace.'],
    ['Que faut-il apporter ?', 'La voiture, ses clés, et si possible le carnet d’entretien. Pour un voyant, une photo du tableau de bord aide.'],
    ['Comment payer ?', 'Ici, les moyens de paiement acceptés au garage.']
  ];
  var faq = '<section class="sec opaque faq" data-z="plein"><p class="lbl">Au comptoir</p><h2 class="t2">Les questions qu’on nous pose</h2><div class="qr">' +
    QR.map(function (q, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + e(q[0]) + '</summary><p' + (/^Ici,/.test(q[1]) ? ' class="trou"' : '') + '>' + e(q[1]) + '</p></details>'; }).join('') + '</div>' +
    '<a class="gros-tel" ' + (tel ? 'href="tel:' + e(telNu) + '"' : 'href="#rdv" data-aller="rdv"') + '><span class="lbl">' + (tel ? 'Le plus simple' : 'Une question') + '</span>' + e(tel || 'Écrivez-nous') + '</a></section>';
  var pVenir = venir + faq;

  /* ---------- le pied de page ---------- */
  var plus = ['Occasions', 'Avis clients', 'Véhicule de prêt', 'Offres de saison', 'Carte grise', 'On recrute'];
  var pied = '<footer class="pied"><div class="pd-plan">' + elevation('pd-ev', true) + '</div>' +
    '<div class="pd-g"><p class="pd-nom">' + e(nom) + '</p><p class="pd-met">' + e(metierCourt + aVille) + (tel ? ' · <a href="tel:' + e(telNu) + '">' + e(tel) + '</a>' : '') + '</p>' +
    '<p class="pd-pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('') + '</p>' +
    '<p class="pd-plus"><b>Votre site peut avoir autant de pages que vous voulez.</b> Par exemple : ' + plus.map(e).join(', ') + '.</p></div>' +
    '<table class="cartouche"><tbody><tr><th>Garage</th><td>' + e(nom) + '</td><th>Planche</th><td>vue éclatée</td></tr><tr><th>Lieu</th><td>' + e(ville || 'à préciser') + '</td><th>Échelle</th><td>1 : 20</td></tr><tr><th>Dessin</th><td colspan="3"><a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + 'Kazura</a>, créateur de sites</td></tr></tbody></table>' +
    '<p class="pd-credits">Photos d’illustration, en attendant les vôtres : Pexels' + (CREDITS.length ? ' (' + CREDITS.map(e).join(', ') + ')' : '') + '. La voiture en 3D est un modèle générique dessiné par le site, sans marque. Les repères d’entretien sont indicatifs : le carnet de chaque voiture fait foi.</p>' +
    '<p class="pd-prospect">Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts. <b>Cette maquette vous plaît ? Répondez simplement au message.</b></p></footer>';

  /* ---------- l'ouverture (07/12 : plus de volet Bonjour) et la planche de transition ---------- */
  var planche = '<div class="planche" aria-hidden="true"><div class="pl-cadre"><p class="pl-num"></p><p class="pl-titre"></p><table class="cartouche pl-cart"><tbody><tr><th>Garage</th><td>' + e(nom) + '</td></tr><tr><th>Planche</th><td class="pl-n"></td></tr></tbody></table></div></div>';

  /* ---------- la scène : canvas, repères, cotes, repli ---------- */
  var reps = Object.keys(NOMS_G).map(function (k) { return '<div class="rep" data-k="' + k + '"><i></i><span>' + e(NOMS_G[k]) + '</span></div>'; }).join('');
  var cotes = '<svg class="cotes" aria-hidden="true">' + ['4 000', '2 620', '1 410'].map(function (t) { return '<g class="cote"><line/><line/><line/><text>' + t + '</text></g>'; }).join('') + '</svg>';
  var scene = '<div class="scene-cadre" aria-hidden="true"><div id="scene"></div><div class="reperes">' + reps + '</div>' + cotes + '<div class="repli">' + elevation('rp-ev', true) + '</div>' + (H.classList.contains('ouverture') ? '<div class="ouv" id="ouv">' + elevation('ouv-ev', true).replace(/<(path|line|polyline|circle) /g, '<$1 pathLength="1" ') + '</div>' : '') + '</div>';

  var menuTel = '<nav class="menu" aria-label="Menu" hidden><div class="mn-in">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '"><b class="repere">' + (i + 1) + '</b>' + e(p[1]) + '</a>'; }).join('') + (tel ? '<a class="mn-tel" href="tel:' + e(telNu) + '">' + e(tel) + '</a>' : '') + '</div></nav>';

  D.body.innerHTML = scene +
    '<header class="tete">' + bande + '<div class="barre"><a class="marque" href="#accueil" data-aller="accueil"><span class="m-nom">' + e(nom) + '</span><span class="m-met">' + e(metierCourt + aVille) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' + telA + '<a class="bt plein bt-rdv" href="#rdv" data-aller="rdv">Rendez-vous</a><button type="button" class="bt-menu" aria-expanded="false" aria-label="Menu"><i></i><i></i></button></div></header>' +
    menuTel + '<p class="bande bande-tel">' + bande.replace(/^<p class="bande">|<\/p>$/g, '') + '</p>' +
    '<main id="contenu">' +
    '<div class="page" id="p-accueil" data-page="accueil">' + pAccueil + '</div>' +
    '<div class="page" id="p-atelier" data-page="atelier">' + pAtelier + '</div>' +
    '<div class="page" id="p-panne" data-page="panne">' + pPanne + '</div>' +
    '<div class="page" id="p-rdv" data-page="rdv">' + pRdv + '</div>' +
    '<div class="page" id="p-venir" data-page="venir">' + pVenir + '</div>' +
    '</main>' + pied + planche;
  S.couche = $('.reperes'); S.cotes = $('.cotes');

  /* ================= la demande : un seul état, deux formulaires ================= */
  var DM = { voiture: '', km: '', objets: [], mots: '', quand: '', prenom: '', pret: false };
  function ajouter(t) { if (DM.objets.indexOf(t) < 0) DM.objets.push(t); rendreDemande(); }
  function retirer(t) { DM.objets = DM.objets.filter(function (x) { return x !== t; }); rendreDemande(); }
  function message() {
    var l = ['Bonjour, je souhaite un rendez-vous' + (nom ? ' chez ' + nom : '') + '.'];
    if (DM.voiture || DM.km) l.push('Voiture : ' + [DM.voiture, DM.km ? DM.km.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' km' : ''].filter(Boolean).join(', ') + '.');
    if (DM.objets.length) l.push('Pour : ' + DM.objets.join(', ').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + '.');
    if (DM.mots) l.push(DM.mots);
    if (DM.quand) l.push('Disponible : ' + DM.quand.toLowerCase() + '.');
    if (DM.pret) l.push('J’aurais besoin d’un véhicule de prêt.');
    l.push('Merci' + (DM.prenom ? ', ' + DM.prenom : '') + '.');
    return l.join('\n');
  }
  function rendreDemande() {
    var m = message();
    $$('form.demande').forEach(function (f) {
      ['voiture', 'km', 'mots', 'prenom'].forEach(function (n) { var i = f.elements[n]; if (i && D.activeElement !== i && i.value !== DM[n]) i.value = DM[n]; });
      if (f.elements.pret) f.elements.pret.checked = DM.pret;
      $$('[data-quand]', f).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.quand === DM.quand)); });
      $('.dm-objets', f).innerHTML = DM.objets.length ? DM.objets.map(function (o) { return '<button type="button" class="obj" data-obj="' + e(o) + '" aria-label="Retirer ' + e(o) + '">' + e(o) + '<i>×</i></button>'; }).join('')
        : '<span class="trou">Choisissez un souci ou une prestation, ou écrivez en quelques mots</span>';
      $('.bulle', f).textContent = m;
      var s = $('.env-sms', f); if (s) s.href = 'sms:' + sms + '?&body=' + encodeURIComponent(m);
      var ml = $('.env-mail', f); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(m);
    });
  }
  $$('form.demande').forEach(function (f) {
    f.addEventListener('input', function (ev) { var n = ev.target.name; if (n && n in DM) { DM[n] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; rendreDemande(); } });
    f.addEventListener('click', function (ev) {
      var q = ev.target.closest('[data-quand]'); if (q) { DM.quand = DM.quand === q.dataset.quand ? '' : q.dataset.quand; rendreDemande(); }
      var o = ev.target.closest('[data-obj]'); if (o) retirer(o.dataset.obj);
      var c = ev.target.closest('.copier'); if (c) { try { navigator.clipboard.writeText(message()); c.textContent = 'Message copié'; setTimeout(function () { c.textContent = 'Copier le message'; }, 1800); } catch (x) {} }
    });
  });

  /* ================= les poses de la scène ================= */
  var ZONES = [];   // { el, f(t, el) -> pose }
  function cadre() { return mob() ? { dx: 0, dy: -0.2, fw: 0.94, fh: 0.46 } : { dx: 0.14, dy: 0.03, fw: 0.6, fh: 0.86 }; }
  function pose(o) { var b = cadre(), k, ar = W.innerWidth / Math.max(1, W.innerHeight - TETE), zf = mob() ? 1 : borne(ar / 1.9, 1, 1.32); b.E = 0; b.fant = 0; b.cotes = 0; b.sway = 0; b.z = 1; b.ty = 0.62; b.foc = null; b.pick = false; b.lit = []; b.tags = []; for (k in o) b[k] = o[k]; b.z *= mel(zf, 1 + (zf - 1) * 0.35, borne(b.E)); if (!mob() && b.dx > 0.1 && ar > 2.2) b.dx -= 0.035; return b; }
  function zone(sel, f) { $$(sel).forEach(function (el) { ZONES.push({ el: el, f: f }); }); }
  var HAZ = disp === 'c' ? -34 : 32;
  zone('[data-z="heros"]', function (t, el, tt) {
    var p = { az: HAZ + tt * 14, el: 12 + tt * 8, E: 0, cotes: 1 - lisse(0.08, 0.4, tt), sway: mob() ? 4 : 7, z: mob() ? 1.05 : 1.12, lit: [], tags: [] };
    if (disp === 'b' && !mob()) { p.dx = 0; p.dy = 0.15; p.fh = 0.62; p.fw = 0.62; }
    if (disp === 'c' && !mob()) { p.dx = -0.15; }
    return pose(p);
  });
  function vueEtape(i) { var n = ETAPES[i]; return n ? n.p.vue : { az: 32, el: 14 }; }
  zone('[data-z="ec0"]', function (t) { var v = vueEtape(0); return pose({ az: mel(HAZ, v.az, lisse(0.2, 1, t)), el: mel(14, v.el, t), E: lisse(0.05, 0.95, t), sway: 0, cotes: 0, lit: [], tags: [] }); });
  zone('[data-z="ec"]', function (t, el) {
    var i = +el.dataset.i, n = ETAPES[i], a = vueEtape(i), b = vueEtape(i + 1), m = lisse(0.62, 1, t);
    var az = a.az, bz = b.az; while (bz - az > 180) bz -= 360; while (az - bz > 180) bz += 360;
    var gs = groupesDe(n.p);
    return pose({ z: mob() ? 1 : 1.1, az: mel(az, bz, m), el: mel(a.el, b.el, m), E: n.p.E != null ? mel(n.p.E, 1, m) : 1, foc: t < 0.75 ? n.p.g : null, lit: t < 0.8 ? gs : [], tags: t < 0.78 ? [n.p.g] : [], sway: 0 });
  });
  zone('[data-z="ecfin"]', function (t) { return pose({ az: mel(vueEtape(ETAPES.length - 1).az, 392, t) , el: mel(16, 12, t), E: 1 - lisse(0.1, 0.9, t), lit: [], tags: [] }); });
  zone('[data-z="appel"]', function (t) { return pose({ az: -28 + t * 20, el: 16, E: 0.3, sway: 0, lit: ['freins', 'batterie', 'climatisation'], tags: ['freins', 'batterie', 'climatisation', 'echappement'], fant: 0.6 }); });
  var SEL = null, SYM = null, SURV = null;
  zone('[data-z="nomenc"]', function () {
    var n = NOMENC.filter(function (x) { return x.k === SEL; })[0], p = n ? n.p : null, v = p ? p.vue : { az: 30, el: 18 };
    var b = mob() ? { dx: 0, dy: -0.14, fw: 0.94, fh: 0.4 } : { dx: 0.02, dy: 0.02, fw: 0.42, fh: 0.84 };
    return pose(Object.assign(b, { z: 0.92, ty: 0.55, az: v.az, el: v.el, E: p && p.E != null ? p.E : 0.85, foc: p ? p.g : null, lit: p ? groupesDe(p) : [], tags: p && p.g ? [p.g] : ['moteur', 'freins', 'climatisation', 'echappement'], sway: 0, pick: true }));
  });
  zone('[data-z="panne"]', function () {
    var s = SY[SYM], v = s && s.g && PREST[s.g] ? PREST[s.g].vue : (s && s.g === 'carrosserie' ? PREST.carrosserie.vue : { az: 30, el: 20 });
    var b = mob() ? { dx: 0, dy: -0.14, fw: 0.94, fh: 0.4 } : { dx: 0.03, dy: 0.02, fw: 0.42, fh: 0.84 };
    var touch = ['freins', 'batterie', 'climatisation', 'echappement', 'pneus', 'diagnostic', 'entretien', 'distribution', 'embrayage'];
    return pose(Object.assign(b, { z: 0.9, ty: 0.55, az: v.az, el: v.el, E: s && s.g === 'carrosserie' ? 0.15 : 0.55, foc: s ? s.g : null, lit: s && s.g ? [s.g].concat(s.autres || []) : (SURV ? [] : []), tags: s && s.g ? [s.g] : (mob() ? [] : touch.slice(0, 4)), sway: 0, pick: true }));
  });
  var KM_LIT = [];
  zone('[data-z="km"]', function () {
    var b = mob() ? { dx: 0, dy: -0.14, fw: 0.94, fh: 0.4 } : { dx: 0.02, dy: 0.02, fw: 0.42, fh: 0.84 };
    return pose(Object.assign(b, { az: 34, el: 24, E: 0, fant: 1, lit: KM_LIT, tags: KM_LIT.slice(0, mob() ? 2 : 3), sway: 0 }));
  });
  zone('[data-z="venir"]', function (t) { return pose({ az: 90, el: 82, E: 0, z: 1.08, lit: [], tags: [], sway: 0, ty: 0.5 }); });

  /* ================= le défilement : Lenis, mesures, pose courante ================= */
  var lenis = null;
  if (!CALME && W.Lenis) lenis = new W.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  var MES = [], PLEINS = [], vh = W.innerHeight, sale = true, TETE = 0, BJ_POSE = null;
  function mesurer() {
    vh = W.innerHeight; TETE = parseFloat(getComputedStyle(H).getPropertyValue('--tete')) || 0;
    var y0 = W.scrollY;
    MES = ZONES.filter(function (z) { return z.el.offsetParent !== null; }).map(function (z) { var r = z.el.getBoundingClientRect(); return { z: z, top: r.top + y0, h: Math.max(1, r.height) }; });
    PLEINS = $$('.page.active .opaque, .pied').map(function (el) { var r = el.getBoundingClientRect(); return { top: r.top + y0, bas: r.bottom + y0 }; });
    sale = true;
  }
  var derY = -1;
  function suivre() {
    var y = W.scrollY, c = y + vh * 0.5, m = null, i;
    for (i = 0; i < MES.length; i++) if (c >= MES[i].top && c < MES[i].top + MES[i].h) { m = MES[i]; break; }
    if (!m) { // entre deux zones : la plus proche
      var best = 1e9; for (i = 0; i < MES.length; i++) { var d = Math.min(Math.abs(c - MES[i].top), Math.abs(c - MES[i].top - MES[i].h)); if (d < best) { best = d; m = MES[i]; } }
    }
    if (BJ_POSE) S.cible = BJ_POSE;
    else if (m) S.cible = m.z.f(borne((c - m.top) / m.h), m.z.el, borne((y + TETE - m.top) / m.h));
    // la scène est-elle couverte par une section pleine ?
    var couvert = false;
    for (i = 0; i < PLEINS.length; i++) if (PLEINS[i].top <= y + TETE + 2 && PLEINS[i].bas >= y + vh - 2) { couvert = true; break; }
    S.pause = couvert;
    if (S.reveil) S.reveil();
  }
  function boucle(t) {
    if (lenis) lenis.raf(t);
    if (W.scrollY !== derY || sale) { derY = W.scrollY; sale = false; suivre(); }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  W.addEventListener('resize', function () { mesurer(); });

  /* ================= apparitions au défilement ================= */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function guetter() { $$('.page.active .col, .page.active .ph, .page.active .t2, .page.active .faits > div, .page.active details, .pied .pd-g, .pied .cartouche').forEach(function (el) { if (!el.classList.contains('vu')) { if (io && !FIXE) io.observe(el); else el.classList.add('vu'); } }); }

  /* ================= les pages : une planche qui passe ================= */
  var PAGE = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-aller]').forEach(function (a) { if (a.closest('.nav, .menu')) a.classList.toggle('ici', a.dataset.aller === id); });
    PAGE = id; H.dataset.pageActive = id;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); W.scrollTo(0, 0);
    mesurer(); guetter(); suivre();
    setTimeout(mesurer, 400);
  }
  var PL = $('.planche');
  function aller(id, sel) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    var apres = function () { if (sel) choisir(id, sel); };
    if (id === PAGE) { if (lenis) lenis.scrollTo(0); else W.scrollTo({ top: 0, behavior: 'smooth' }); apres(); return; }
    if (enCours) return; enCours = true;
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    if (CALME) { montrer(id); apres(); enCours = false; return; }
    $('.pl-num', PL).textContent = 'Planche ' + (NUM[id] + 1) + ' sur ' + PAGES.length;
    $('.pl-titre', PL).textContent = PAGES[NUM[id]][1];
    $('.pl-n', PL).textContent = (NUM[id] + 1) + ' / ' + PAGES.length;
    PL.classList.remove('sort'); PL.classList.add('entre');
    setTimeout(function () { montrer(id); apres(); PL.classList.add('sort'); }, 560);
    setTimeout(function () { PL.classList.remove('entre', 'sort'); enCours = false; }, 1250);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (a) { ev.preventDefault(); aller(a.dataset.aller, a.dataset.sel); return; }
  });
  W.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if ($('#p-' + h) && h !== PAGE) aller(h); });

  function enHaut() { if (lenis) lenis.scrollTo(0, { duration: 0.9 }); else W.scrollTo({ top: 0, behavior: 'smooth' }); }

  /* ================= le menu du téléphone ================= */
  var MN = $('.menu'), BM = $('.bt-menu');
  function fermerMenu() { if (MN.hidden) return; MN.classList.remove('on'); BM.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); setTimeout(function () { MN.hidden = true; }, 320); if (lenis) lenis.start(); }
  BM.addEventListener('click', function () {
    if (!MN.hidden) { fermerMenu(); return; }
    MN.hidden = false; requestAnimationFrame(function () { MN.classList.add('on'); }); BM.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); if (lenis) lenis.stop();
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= ce qu'on répare : choisir une ligne ================= */
  var FICHE_NM = $('.nm-fiche');
  function ficheNomenc(k) {
    var n = NOMENC.filter(function (x) { return x.k === k; })[0]; if (!n) return;
    var p = n.p, i = NOMENC.indexOf(n);
    FICHE_NM.innerHTML = '<div class="nf"><div class="nf-ph">' + (PRO.length > 1 ? figPro(PRO[(i % (PRO.length - 1)) + 1], '') : fig(PH['p-' + k] || PH.libre, '', p.nom, true)) + '</div>' +
      '<p class="lbl"><b class="repere">' + n.l + '</b>' + e(p.rep) + '</p><h2 class="t3">' + e(p.nom) + '</h2>' +
      (p.voir.length ? '<p class="mini">Ce qu’on vérifie</p><ul class="voir">' + p.voir.map(function (v) { return '<li>' + e(v) + '</li>'; }).join('') + '</ul>' : '<p class="trou bloc">Ici, quelques mots sur cette prestation</p>') +
      (p.quand ? '<p class="mini">Quand y penser</p><p>' + e(p.quand) + '</p>' : '') +
      '<p class="prix"><span class="mini">Prix</span><span class="trou">Ici, votre prix</span></p>' +
      '<button type="button" class="bt plein aj" data-aj="' + e(p.nom) + '">Ajouter à ma demande' + FL + '</button></div>';
  }
  function choisir(page, k) {
    if (page === 'atelier') {
      SEL = k; $$('.nm-l').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.sel === k)); });
      ficheNomenc(k);
    } else if (page === 'panne') choisirSy(k);
    sale = true;
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('.nm-l'); if (b) { choisir('atelier', b.dataset.sel); if (mob()) enHaut(); }
    var aj = ev.target.closest('[data-aj]'); if (aj) { ajouter(aj.dataset.aj); aj.innerHTML = 'Ajouté à votre demande, page Rendez-vous'; aj.classList.add('fait'); }
  });
  if (NOMENC.length) choisir('atelier', NOMENC[0].k);

  /* ================= qu'est-ce qui ne va pas ? ================= */
  var PN = $('.pn-d');
  function choisirSy(k) {
    var s = SY[k]; if (!s) return;
    var ancien = SYM && SY[SYM] ? SY[SYM].t : null;
    if (ancien && ancien !== s.t) retirer(ancien);
    SYM = k; sale = true;
    $$('[data-sy]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.sy === k)); });
    var ph = PH['sy-' + k] || PH['p-' + (s.g || '')] || PH.libre;
    PN.innerHTML = '<div class="pf"><p class="lbl">' + (s.zone ? 'On regardera ' + e(s.zone) : 'On en parle') + '</p><h2 class="t3">' + e(s.t) + '</h2>' +
      '<div class="pf-ph">' + fig(ph, '', s.t, true) + '</div>' +
      '<ul class="voir anim">' + s.voir.map(function (v, i) { return '<li style="--i:' + i + '">' + e(v) + '</li>'; }).join('') + '</ul><p class="conseil">' + e(s.conseil) + '</p>' +
      '<a class="bt plein" href="#demande-panne" data-vers="demande-panne">Écrire au garage' + FL + '</a></div>';
    if (s.k !== 'autre') ajouter(s.t);
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-sy]'); if (b) { choisirSy(b.dataset.sy); if (mob()) enHaut(); }
    var v = ev.target.closest('[data-vers]'); if (v) { ev.preventDefault(); var c = D.getElementById(v.dataset.vers); if (c) { var top = c.getBoundingClientRect().top + W.scrollY - TETE; if (lenis) lenis.scrollTo(top); else W.scrollTo({ top: top, behavior: 'smooth' }); } }
  });
  S.ciblable = function (g) { if (PAGE === 'atelier') return NOMENC.some(function (x) { return x.p.g === g || (x.p.autres || []).indexOf(g) >= 0; }); return !!PAR_PIECE[g] && !!SY[PAR_PIECE[g]]; };
  S.pick = function (g) {
    if (PAGE === 'panne') { var k = PAR_PIECE[g]; if (k && SY[k]) choisirSy(k); }
    else if (PAGE === 'atelier') { var n = NOMENC.filter(function (x) { return x.p.g === g || (x.p.autres || []).indexOf(g) >= 0; })[0]; if (n) choisir('atelier', n.k); }
  };
  S.survol = function (g) { SURV = g; };

  /* ================= rendez-vous : le kilométrage allume les pièces ================= */
  var KR = $('.km-r'), KA = $('.km-a'), KO = $('.km-o'), KL = $('.km-l');
  function kmRendre() {
    var v = +KR.value, age = ANNEE - (+KA.value);
    KO.textContent = (v ? v.toLocaleString('fr-FR').replace(/ | /g, ' ') : '0') + ' km';
    var a = REPERES.filter(function (r) { return r.km != null ? v >= r.km : age >= r.ans; });
    KM_LIT = a.map(function (r) { return r.g; });
    KL.innerHTML = a.length ? a.map(function (r) { var dans = DM.objets.indexOf(r.t) >= 0; return '<li><span class="kl-t">' + e(r.t) + '</span><span class="kl-d">' + e(r.d) + '</span><button type="button" class="kl-aj' + (dans ? ' fait' : '') + '" data-kaj="' + e(r.t) + '" aria-pressed="' + dans + '">' + (dans ? 'Dans la demande' : 'Ajouter') + '</button></li>'; }).join('')
      : '<li class="vide">Une voiture presque neuve : l’entretien suit simplement le carnet.</li>';
    DM.km = String(v); rendreDemande(); sale = true;
  }
  KR.addEventListener('input', kmRendre); KA.addEventListener('change', kmRendre);
  KL.addEventListener('click', function (ev) { var b = ev.target.closest('[data-kaj]'); if (!b) return; var t = b.dataset.kaj; if (DM.objets.indexOf(t) >= 0) retirer(t); else ajouter(t); kmRendre(); });
  kmRendre(); DM.km = ''; rendreDemande();

  /* ================= la scène 3D, ou le dessin de repli ================= */
  S.repli = function () { H.classList.add('sans3d'); };
  S.surPret = function () { H.classList.add('a3d'); };
  if (/[?&]sans3d/.test(Q) || location.protocol === 'file:') S.repli('demande');
  else {
    var sc = D.createElement('script'); sc.type = 'module'; sc.src = '../_commun/scene.js';
    sc.onerror = function () { S.repli('chargement'); };
    D.body.appendChild(sc);
    setTimeout(function () { if (!S.pret3d) S.repli('lent'); }, 14000);
  }

  /* ================= départ : l'ouverture, puis la page demandée ================= */
  var dep = (location.hash || '#accueil').slice(1).split('/');
  montrer($('#p-' + dep[0]) ? dep[0] : 'accueil');
  if (dep[1]) choisir(dep[0], dep[1]);
  W.addEventListener('load', mesurer);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(mesurer);
  setTimeout(mesurer, 900);
  /* ================= L'OUVERTURE (07/12 : remplace le volet Bonjour) =================
     Pendant que la scène 3D se prépare, la voiture se trace à l'encre sur le sol de l'atelier, de côté, trait par trait
     (le sol, la caisse, les vitres, les portes, les roues, puis les cotes), à l'endroit même où elle sera. Quand la
     première image 3D est prête (et les polices, 1 s au moins, 2,5 s au plus), le dessin s'efface dans la vraie voiture,
     vue de côté en vue éclatée ; ses pièces se rassemblent pendant que la caméra tourne et se pose sur la vue de l'accueil,
     et le texte de l'accueil entre. Sans 3D, le dessin devient le dessin de repli, au même endroit. ?ouverture=x fige une image. */
  var OUV = $('#ouv');
  if (OUV && dep[0] === 'accueil' && !dep[1] && !CALME) ouvrir();
  else { H.classList.remove('ouverture'); if (OUV) OUV.parentNode.removeChild(OUV); }

  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1450;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var SC = $('#scene');
    // les traits dans l'ordre du dessinateur : sol, caisse, vitres, ceinture et portes, roues, cotes
    var ORD = { 'ev-sol': 0, 'ev-c': 1, 'ev-v': 2, 'ev-t': 3, 'ev-a': 4, 'ev-r': 4, 'ev-j': 4 };
    var TR = $$('#ouv path, #ouv line, #ouv polyline, #ouv circle').map(function (el) {
      var cl = el.getAttribute('class') || '', o = el.closest('.ev-cotes') ? 5 : (ORD[cl] != null ? ORD[cl] : 3);
      return { el: el, o: o, plein: /ev-(c|v|r|j)$/.test(cl), v: cl === 'ev-v' };
    });
    var TX = $$('#ouv text');
    var hz = ZONES.filter(function (z) { return z.el.getAttribute('data-z') === 'heros'; })[0];
    function poseHeros() { return hz ? hz.f(0, hz.el, 0) : pose({ az: 32, el: 12 }); }
    var CLES = ['az', 'el', 'E', 'cotes', 'z', 'dx', 'dy', 'fw', 'fh', 'ty', 'sway'];
    // la pose de la caméra à l'avancée k de la transition : de côté et éclatée, puis la vue de l'accueil
    function poseA(k) {
      var b = poseHeros(), r = {}, n;
      for (n in b) r[n] = b[n];
      var a = { az: 90, el: 3, E: 1, cotes: 0, sway: 0 };
      var u = lisse(0, 1, k), uE = lisse(0.05, 0.85, k);
      CLES.forEach(function (c) { if (a[c] != null && typeof b[c] === 'number') r[c] = mel(a[c], b[c], c === 'E' ? uE : c === 'cotes' ? lisse(0.75, 1, k) : u); });
      return r;
    }
    function tracer(p) {
      TR.forEach(function (x) {
        var d = borne((p - x.o * 0.11) / 0.42), dd = d * d * (3 - 2 * d);
        x.el.style.strokeDashoffset = (1 - dd).toFixed(4);
        if (x.plein) x.el.style.fillOpacity = (lisse(0.55, 1, d) * (x.v ? 0.82 : 1)).toFixed(3);
      });
      TX.forEach(function (x) { x.style.opacity = lisse(0.82, 1, p).toFixed(3); });
    }
    var revele = false;
    function dessiner(p, k) {
      tracer(p);
      if (k == null) { OUV.style.opacity = 1; SC.style.opacity = 0; BJ_POSE = poseA(0); }
      else {
        SC.style.opacity = lisse(0, 0.22, k).toFixed(3);
        OUV.style.opacity = (1 - lisse(0.06, 0.34, k)).toFixed(3);
        BJ_POSE = poseA(k);
        if (k > 0.42 && !revele) { revele = true; H.classList.remove('ouverture'); }
      }
      sale = true;
    }
    function finir() {
      if (OUV.parentNode) OUV.parentNode.removeChild(OUV);
      SC.style.opacity = ''; BJ_POSE = null; sale = true;
      H.classList.remove('ouverture');
      if (lenis) lenis.start();
      mesurer();
    }
    // sans 3D (repli) : le dessin est déjà le dessin de repli, au même endroit
    function sansScene() { return H.classList.contains('sans3d'); }
    function attendre(max) {
      var l = [D.fonts && D.fonts.ready ? D.fonts.ready.catch(function () {}) : Promise.resolve(), new Promise(function (ok) {
        (function v() { if (S.pret3d || sansScene()) ok(); else setTimeout(v, 50); })();
      })];
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    dessiner(0, null);
    if (fige != null) {
      attendre(6000).then(function () {
        if (fige <= 1) dessiner(fige, null);
        else dessiner(1, Math.min(1, fige - 1));
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; });
    requestAnimationFrame(function image(now) {
      var t = now - t0, p = 1 - Math.pow(1 - borne(t / T_MIN), 2);
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) {
        if (sansScene() || !S.pret3d) { tracer(1); finir(); return; }
        tOuv = t; W.OUVERTURE = { debut: now };
      }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR);
      dessiner(tOuv == null ? p : 1, k);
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
