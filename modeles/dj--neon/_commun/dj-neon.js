/* Famille « DJ, la piste » (dj--neon, 01/12/2026) : toute la maquette est écrite ici à partir de window.FICHE.
   Nuit noire, néon fin, lasers, ondes, platines. Trois sous-métiers (FICHE.genre) : club, mariage, evenement.
   Script classique (sans module) : la page s'ouvre aussi depuis le disque en file://. Ne lit jamais prefers-reduced-motion :
   tout bouge toujours, sauf avec ?calme=1 (classe calme sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var CALME = H.classList.contains('calme');

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function hache(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(g) { var s = (g >>> 0) || 7; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

  var GENRE = /^(club|mariage|evenement)$/.test(F.genre) ? F.genre : 'club';
  var BPM = { club: 124, mariage: 120, evenement: 122 }[GENRE];
  H.style.setProperty('--temps', (60 / BPM).toFixed(4) + 's');
  H.classList.add('g-' + GENRE);
  var GRAINE = hache(F.slug || F.nom || 'dj');
  var NOM = F.nom || 'Votre nom de DJ';
  var VILLE = F.ville || '';
  var METIER = maj(F.metier || 'DJ');
  if (!/\bDJ\b/i.test(METIER)) METIER = 'DJ, ' + METIER.charAt(0).toLowerCase() + METIER.slice(1);
  var JE_F = F.sexe === 'F';

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------- téléphone, mail ---------- */
  var MOBILE = F.mobile || F.fixe || '';
  function telIntl(n) { n = String(n).replace(/[^0-9+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var TEL = MOBILE ? 'tel:' + telIntl(MOBILE) : '';
  var SMS_OK = !!F.mobile;

  /* ---------- photos : celles du prospect d'abord, puis Pexels ---------- */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();               // [{f, l, h}] photos du prospect, chemins relatifs à la page
  var PRISES = {};
  function prendrePro(slot, paysage) {
    if (!PRO.length) return null;
    var k = 0;
    if (paysage) { for (var i = 0; i < PRO.length; i++) if (PRO[i].l >= PRO[i].h) { k = i; break; } }
    var p = PRO.splice(k, 1)[0]; PRISES[slot] = p; return p;
  }
  // ordre d'importance : la photo du héros, celle « derrière les platines », puis le mur
  prendrePro('heros', true); prendrePro('qui', false);
  var MUR_PRO = PRO.splice(0, 15);
  function img(cle, cls, alt, tailles) {
    var p = PRISES[cle] || (cle && typeof cle === 'object' ? cle : null);
    if (p) return '<img class="' + (cls || '') + '" src="' + e(p.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '" loading="lazy" decoding="async" width="' + (p.l || 1200) + '" height="' + (p.h || 800) + '">';
    var k = PH[cle] || cle;
    if (!k) return '';
    var b = '../_commun/photos/' + k;
    return '<img class="' + (cls || '') + '" src="' + b + '.webp" srcset="' + b + '-800.webp 800w, ' + b + '.webp 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async">';
  }
  function estPro(cle) { return !!PRISES[cle]; }
  function illus(cle) { return estPro(cle) ? '' : '<small class="illus">photo d’illustration</small>'; }

  /* ---------- contenus par sous-métier ---------- */
  var PAGES = {
    club: [['accueil', 'La piste'], ['dates', 'Les dates'], ['musique', 'Le son'], ['lumiere', 'La cabine'], ['reserver', 'Booker']],
    mariage: [['accueil', 'La piste'], ['soiree', 'La soirée'], ['musique', 'Vos morceaux'], ['lumiere', 'Son et lumière'], ['reserver', 'Réserver']],
    evenement: [['accueil', 'La piste'], ['fetes', 'Vos fêtes'], ['musique', 'L’animation'], ['lumiere', 'Son et lumière'], ['reserver', 'Réserver']]
  }[GENRE];
  var P2 = PAGES[1][0];
  var CHAPO = {
    club: 'Des sets qui tiennent la piste du premier au dernier morceau. Clubs, bars, festivals, soirées privées.',
    mariage: 'La fête que vous imaginez, réglée avec vous, du vin d’honneur au dernier slow. Vos invités sur la piste, et vous au milieu.',
    evenement: 'Anniversaires, soirées d’entreprise, galas : la musique, le micro et l’ambiance, de l’apéritif à la dernière chanson.'
  }[GENRE];
  var MANIFESTE = {
    club: 'Une piste, ça se lit. On regarde la salle, on sent quand elle décroche, et on la ramène avant qu’elle ne s’en aperçoive.',
    mariage: 'Le plus beau compliment après un mariage : personne n’a vu l’heure passer. Ni les mariés, ni les grands-parents, ni le témoin qui avait promis de partir tôt.',
    evenement: 'Une fête réussie, c’est quand ceux qui ne dansent jamais finissent au milieu de la piste. Le micro sert à ça : faire entrer tout le monde dans la soirée.'
  }[GENRE];
  var SPE = {
    mariage: ['Mariages', 'Du vin d’honneur au dernier slow, une soirée réglée avec les mariés.', 'mariage'],
    'vin-dhonneur': ['Vins d’honneur', 'Une musique qui accompagne sans couvrir les conversations.', 'mariage'],
    anniversaire: ['Anniversaires', '18, 30, 50 ans : la musique de chaque époque, et les amis au micro.', 'evenement'],
    entreprise: ['Soirées d’entreprise', 'Le cocktail, les discours au micro, puis une vraie piste.', 'evenement'],
    gala: ['Galas et dîners', 'Musique de fond, annonces, remises de prix, puis le bal.', 'evenement'],
    club: ['Clubs et bars', 'Des sets pensés pour la salle, l’heure et le public.', 'foule'],
    festival: ['Festivals', 'Le plein air, les grandes scènes, la nuit qui ne finit pas.', 'foule'],
    prive: ['Soirées privées', 'Chez vous ou dans une salle louée, la piste d’un club.', 'foule'],
    karaoke: ['Karaoké', 'Les paroles à l’écran, deux micros, et les classiques.', 'evenement'],
    'blind-test': ['Blind test', 'Des équipes, des extraits, et une salle qui crie les réponses.', 'evenement'],
    ceremonie: ['Sono de cérémonie', 'Les entrées, les lectures au micro, la sortie en musique.', 'mariage'],
    lumieres: ['Lumières et effets', 'Projecteurs, lasers, fumée lourde : la piste se voit de loin.', 'lasers']
  };
  var SPE_DEF = { club: ['club', 'prive', 'festival'], mariage: ['mariage', 'vin-dhonneur', 'lumieres'], evenement: ['anniversaire', 'entreprise', 'gala'] }[GENRE];
  var SPES = (F.specialites || []).filter(function (s) { return SPE[s]; });
  if (!SPES.length) SPES = SPE_DEF;

  var STYLES = {
    'annees-80': ['Années 80', 118, 'Les refrains que trois générations connaissent par cœur.'],
    disco: ['Disco et funk', 116, 'Basses rondes, cuivres, et une piste qui ne s’arrête plus.'],
    variete: ['Variété française', 110, 'Ceux qu’on chante à tue-tête, bras dessus, bras dessous.'],
    'annees-2000': ['Années 2000', 104, 'La nostalgie des trentenaires, qui remplit une piste en un refrain.'],
    pop: ['Pop actuelle', 120, 'Les titres du moment, ceux qui tournent cette saison.'],
    rap: ['Rap et RnB', 94, 'Pour ceux qui connaissent tous les mots, et les autres qui suivent.'],
    latino: ['Afro et latino', 102, 'Afrobeat, reggaeton, salsa : ça ondule, ça se mélange.'],
    rock: ['Rock', 136, 'Guitares et refrains à crier, pour une fin de soirée qui saute.'],
    house: ['House', 124, 'Le battement régulier qui tient une piste pendant des heures.'],
    techno: ['Techno', 132, 'Plus sombre, plus rapide, pour les nuits qui finissent au matin.'],
    electro: ['Électro', 128, 'Les montées, les retombées, les bras en l’air au bon moment.'],
    dnb: ['Drum and bass', 174, 'Deux fois plus vite, pour ceux qui ne s’arrêtent jamais.']
  };
  var STY_GENRE = {
    club: ['house', 'techno', 'disco', 'electro', 'latino', 'rap', 'dnb', 'annees-2000'],
    mariage: ['annees-80', 'disco', 'variete', 'annees-2000', 'pop', 'rap', 'latino', 'rock'],
    evenement: ['annees-80', 'disco', 'variete', 'pop', 'annees-2000', 'latino', 'rap', 'rock']
  }[GENRE];
  var MES_STYLES = (F.styles || []).filter(function (s) { return STYLES[s]; });
  var STY = MES_STYLES.concat(STY_GENRE.filter(function (s) { return MES_STYLES.indexOf(s) < 0; })).slice(0, 10);

  var ARTICLE = { 'Club': 'une soirée en club', 'Bar': 'une soirée dans un bar', 'Festival': 'un festival', 'Soirée privée': 'une soirée privée', 'Autre': 'une soirée',
    'Mariage': 'un mariage', 'Vin d’honneur': 'un vin d’honneur', 'Fiançailles': 'des fiançailles', 'Anniversaire': 'un anniversaire',
    'Soirée d’entreprise': 'une soirée d’entreprise', 'Gala': 'un gala', 'Fête de village': 'une fête de village' };

  /* la soirée en « hot cues » (pads) : mariage et fêtes */
  var CUES = {
    mariage: [
      ['Vin d’honneur', 'vers 18 h', 'Une musique d’ambiance qui laisse parler : on se retrouve, on trinque, personne ne crie pour s’entendre.', 2, 'mariage'],
      ['Entrée des mariés', 'vers 20 h', 'Votre morceau, lancé à la seconde où la porte s’ouvre. On répète le moment avant, avec le lieu.', 6, 'mariage'],
      ['Le repas', '20 h à 23 h', 'Le son baisse, les discours passent au micro sans fil, les surprises des proches sont calées à l’avance.', 3, 'evenement'],
      ['Ouverture de bal', 'vers 23 h', 'Votre morceau, coupé où vous voulez, puis enchaîné avec un titre qui fait venir tout le monde.', 7, 'mariage'],
      ['La piste', 'jusqu’au bout', 'Toutes les générations, dans l’ordre qui marche : d’abord ceux qui ont envie, puis tous les autres.', 10, 'foule'],
      ['Le gâteau', 'vers 1 h', 'Une pause lumineuse : la pièce montée, les cierges magiques, un morceau pour son entrée.', 6, 'mariage'],
      ['Les slows', 'quand il faut', 'Un moment pour souffler et pour les couples, puis on repart plus fort qu’avant.', 4, 'mariage'],
      ['Dernier morceau', 'à la fin', 'Celui qu’on chante tous ensemble. Vous le choisissez, ou on vous en propose trois.', 8, 'foule']
    ],
    evenement: [
      ['Anniversaire', '18, 30, 50 ans', 'La musique de l’année de naissance, les copains au micro, l’entrée du gâteau en lumière.', 7, 'evenement'],
      ['Soirée d’entreprise', 'après le travail', 'Une ambiance soignée pour le cocktail, les discours au micro, puis une vraie piste.', 6, 'evenement'],
      ['Gala', 'dîner et bal', 'Musique de fond pendant le dîner, annonces, remises de prix rythmées, puis le bal.', 5, 'evenement'],
      ['Blind test', 'en équipes', 'Des extraits choisis pour votre public, les réponses criées, les scores au micro.', 8, 'evenement'],
      ['Karaoké', 'deux micros', 'Les paroles à l’écran et les classiques que tout le monde connaît, du timide au chanteur.', 7, 'evenement'],
      ['Fête de village', 'en plein air', 'De l’apéritif au bal, pour toutes les générations, sous les étoiles.', 6, 'foule'],
      ['Soirée à thème', 'années 80, disco', 'La musique, la lumière et les mots au micro vont tous dans le même sens.', 9, 'lasers'],
      ['Départ, pot, fin d’année', 'entre collègues', 'Un son discret pour parler, puis la piste quand les verres sont levés.', 5, 'evenement']
    ]
  }[GENRE];

  var QUESTIONS = {
    club: [
      ['Quel est votre style ?', 'Un set se construit pour une salle et une heure. ' + ici('Ici, votre style en deux phrases, et les artistes qui vous ont donné envie.')],
      ['Vous jouez aussi en soirée privée ?', 'Un set se prépare avec le lieu : la taille de la salle, le public, l’horaire, le son déjà en place. On en parle avant, et la musique suit.'],
      ['Combien de temps dure un set ?', 'D’une heure à toute la nuit selon la soirée. On le cale avec l’organisateur, warm up compris.'],
      ['Avez-vous une fiche technique ?', ici('Ici, votre fiche technique : platines, table de mixage, retours, ce que le lieu doit prévoir.')],
      ['Combien ça coûte ?', 'Le prix dépend de la date, de la durée et du lieu. ' + ici('Ici, vos tarifs ou une fourchette.')]
    ],
    mariage: [
      ['Et si personne ne danse ?', 'Ça arrive moins qu’on le croit, et jamais longtemps. On commence avec ceux qui ont envie, on mélange les générations, et on change de registre dès que la piste hésite.'],
      ['Peut-on vous donner nos morceaux ?', 'Oui : ceux à passer absolument et ceux à bannir. Entre vos choix, le DJ garde la main pour enchaîner et lire la salle.'],
      ['Et si un invité réclame une chanson ?', 'Si elle va dans le sens de votre soirée, elle passe au bon moment. Si elle est sur votre liste à bannir, elle ne passe pas.'],
      ['Et le limiteur de son de la salle ?', 'Beaucoup de salles en ont un. C’est un réglage, pas un problème : un son bien réparti vaut mieux qu’un son fort.'],
      ['Jusqu’à quelle heure ?', 'Tant que la salle l’autorise et que la piste en redemande. ' + ici('Ici, vos horaires habituels.')],
      ['Combien ça coûte ?', 'Le prix dépend de la date, de la durée et du matériel. ' + ici('Ici, vos tarifs ou vos formules.')]
    ],
    evenement: [
      ['Vous animez au micro ?', 'Le micro sert à lancer les moments, présenter un jeu, appeler le gâteau. Juste ce qu’il faut, sans transformer la soirée en émission de télé.'],
      ['Pour des enfants aussi ?', 'La musique et les jeux changent selon l’âge et le nombre. On en parle avant, et la soirée suit votre public.'],
      ['Et si la salle est petite ?', 'Le son se règle à la pièce : une enceinte bien placée vaut mieux que quatre trop fortes.'],
      ['On peut mélanger repas et piste ?', 'C’est le cas le plus courant : musique douce pendant le repas, le micro pour les mots, puis la lumière baisse et la piste s’ouvre.'],
      ['Combien ça coûte ?', 'Le prix dépend de la date, de la durée et des animations. ' + ici('Ici, vos tarifs ou vos formules.')]
    ]
  }[GENRE];

  var AUTRES_PAGES = {
    club: ['Mixes', 'Agenda complet', 'Presse', 'Fiche technique', 'Galerie', 'Résidences'],
    mariage: ['Avis des mariés', 'Galerie', 'Tarifs', 'Cérémonie', 'Matériel', 'Partenaires'],
    evenement: ['Avis', 'Galerie', 'Tarifs', 'Animations', 'Entreprises', 'Karaoké']
  }[GENRE];

  /* ---------- formes d'onde (dessinées une fois, déterministes) ---------- */
  function envMorceau(t) {
    if (t < .1) return .25 + t * 2;
    if (t < .22) return .45 + (t - .1) * 3;
    if (t < .5) return .95;
    if (t < .58) return .3;
    if (t < .66) return .3 + (t - .58) * 8;
    if (t < .92) return 1;
    return Math.max(.2, 1 - (t - .92) * 9);
  }
  function onde(n, graine, env, cls) {
    var r = rnd(graine), b = '', c = '', w = n * 4;
    for (var i = 0; i < n; i++) {
      var t = i / n, v = env ? env(t) : envMorceau(t);
      var kick = i % 8 === 0 ? 1 : (i % 4 === 0 ? .82 : .52);
      var a = Math.max(2.5, Math.min(48, v * 48 * (kick * .72 + r() * .42)));
      var a2 = a * (.3 + r() * .32), x = i * 4 + 1.5;
      b += 'M' + x + ' ' + (50 - a).toFixed(1) + 'V' + (50 + a).toFixed(1);
      c += 'M' + x + ' ' + (50 - a2).toFixed(1) + 'V' + (50 + a2).toFixed(1);
    }
    return '<svg class="onde ' + (cls || '') + '" viewBox="0 0 ' + w + ' 100" preserveAspectRatio="none" aria-hidden="true"><path class="o-b" d="' + b + '"/><path class="o-h" d="' + c + '"/></svg>';
  }
  // lasers : des projecteurs au plafond (un tous les 3 traits), chacun lance un éventail de 3 traits nets ;
  // seul l'éventail tourne (une animation par projecteur), les traits gardent leur écart
  function lasers(n, cls, g) {
    var r = rnd(g || GRAINE), s = '', m = Math.max(2, Math.round(n / 3));
    for (var i = 0; i < m; i++) {
      var x = 6 + (88 * i / Math.max(1, m - 1)) + (r() * 8 - 4);
      var a1 = i % 2 ? 6 + r() * 26 : -32 + r() * 26, e = 9 + r() * 9;
      s += '<i style="--x:' + x.toFixed(1) + '%;--a1:' + a1.toFixed(0) + 'deg;--d:' + (i * 2.5).toFixed(1) + '"><b>' +
        [-e, 0, e].map(function (k) { return '<u style="--r:' + k.toFixed(1) + 'deg"></u>'; }).join('') + '</b></i>';
    }
    return '<div class="lasers ' + (cls || '') + '" aria-hidden="true">' + s + '</div>';
  }
  // le spectre : n barres réparties en 4 groupes ; seuls les 4 groupes sont animés (4 animations au lieu de n)
  function spectre(n, cls) {
    var r = rnd(GRAINE + n), g = ['', '', '', ''], l = 100 / n;
    for (var i = 0; i < n; i++) g[i % 4] += '<i style="left:' + (i * l).toFixed(3) + '%;width:calc(' + l.toFixed(3) + '% - 3px);height:' + (35 + r() * 65).toFixed(0) + '%"></i>';
    return '<div class="spectre ' + (cls || '') + '" aria-hidden="true">' + g.map(function (x, k) { return '<span class="sg sg' + k + '">' + x + '</span>'; }).join('') + '</div>';
  }
  function titreMots(t) {
    return t.split(' ').map(function (m) { return '<span class="m">' + m + '</span>'; }).join(' ');
  }

  /* ================= EN-TÊTE ================= */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var tete =
    '<p class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<header class="tete"><a class="marque" href="#accueil"><b>' + e(NOM) + '</b><small>DJ' + (VILLE ? ', ' + e(VILLE) : '') + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<a class="bt-resa" href="#reserver">' + e(PAGES[4][1]) + '</a>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a>' +
    '<button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu"><i></i><i></i><i></i></button></header>' +
    '<div class="menu" id="menu" hidden><nav aria-label="Pages">' + PAGES.map(function (p) {
      return '<a href="#' + p[0] + '" data-p="' + p[0] + '"><span>' + p[1] + '</span></a>';
    }).join('') + '</nav>' + (TEL ? '<a class="menu-tel" href="' + TEL + '">' + e(MOBILE) + '</a>' : '') +
    '<a class="kz kz-menu" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div>';

  /* ================= 1. ACCUEIL ================= */
  var heros =
    '<section class="bloc heros" aria-label="' + e(NOM) + '"><figure class="h-ph">' + img('heros', '', 'Une piste de danse sous les projecteurs', '100vw') + '</figure><i class="h-voile"></i>' +
    lasers(9, 'l-heros') +
    '<div class="h-txt"><p class="h-met"><span class="tag-dj">' + e(METIER) + '</span>' + (VILLE ? '<span class="h-ville">' + e(VILLE) + (F.dans ? ' <small>' + e(F.dans) + '</small>' : '') + '</span>' : '') + '</p>' +
    '<h1 class="h-nom ajuste"><span class="neon-t bat" data-t="' + e(NOM) + '">' + e(NOM) + '</span></h1>' +
    '<p class="h-chapo">' + e(CHAPO) + '</p>' +
    '<div class="h-bts"><a class="bt" href="#reserver">' + (GENRE === 'club' ? 'Booker une date' : 'Réserver ma date') + '</a><a class="bt ligne" href="#' + P2 + '">' + e(PAGES[1][1]) + '</a></div></div>' +
    '<div class="h-piste" aria-hidden="true"><div class="hp-defile">' + onde(260, GRAINE, null, 'o-heros') + onde(260, GRAINE, null, 'o-heros') + '</div>' +
    '<i class="hp-tete"></i><span class="hp-bpm"><b>' + BPM + '</b> BPM</span><span class="hp-led"></span></div>' + illus('heros') + '</section>';

  var diamant =
    '<section class="bloc diamant" id="diamant"><div class="large dm-g">' +
    '<div class="platine" id="platine"><div class="pl-socle"><div class="pl-plateau"><div class="vinyle" id="vinyle"><i class="v-sillons"></i><i class="v-reflet"></i>' +
    '<span class="v-etiquette"><b>' + e(NOM) + '</b><small>' + BPM + ' BPM</small></span></div></div>' +
    '<button type="button" class="bras" id="bras" aria-label="Poser le diamant sur le vinyle" aria-pressed="false"><i class="b-pivot"></i><i class="b-tige"></i><i class="b-tete"></i></button>' +
    '<i class="pl-led"></i><i class="pl-pitch"></i></div></div>' +
    '<div class="dm-salle"><figure class="dm-ph">' + img('diamant', '', 'La foule sous les lasers', '(max-width: 900px) 100vw, 50vw') + '</figure><i class="dm-noir"></i>' + lasers(6, 'l-dm', GRAINE + 3) + spectre(28, 'sp-dm') +
    '<div class="dm-txt"><p class="kicker">Lancez la soirée</p><h2 class="dm-t"><span class="dm-t1">Posez le diamant.</span><span class="dm-t2">La piste est ouverte.</span></h2>' +
    '<p class="dm-p">Un geste sur le bras de la platine, et la salle s’allume. Le son est court, et il se coupe d’un clic.</p>' +
    '<div class="dm-bts"><button type="button" class="bt" id="dm-go">Poser le diamant</button><button type="button" class="bt ligne son-off" id="dm-son" hidden aria-pressed="false">Couper le son</button></div></div></div>' +
    '</div></section>';

  var manifeste =
    '<section class="bloc manifeste" id="manifeste"><div class="large"><p class="kicker">' + (GENRE === 'club' ? 'Le métier' : 'Ce qui compte') + '</p>' +
    '<p class="mf-t">' + titreMots(MANIFESTE) + '</p>' + spectre(48, 'sp-mf') + '</div></section>';

  var desc = F.description ? '<blockquote class="q-desc">« ' + e(F.description) + ' »</blockquote>' :
    '<p class="q-desc vide">' + ici('Ici, quelques lignes à vous : vos débuts derrière les platines, ce que vous aimez faire danser, ce qui fait votre son.') + '</p>';
    var zone = [VILLE].concat(F.communes || []).filter(Boolean);
  var qui =
    '<section class="bloc qui"><div class="large qui-g"><figure class="qui-ph cadre-neon">' + img('qui', '', 'Derrière les platines', '(max-width: 900px) 100vw, 40vw') + illus('qui') + '</figure>' +
    '<div class="qui-txt"><p class="kicker">Derrière les platines</p><h2 class="t2">' + (F.prenom ? e(F.prenom) + ', <em>' + e(NOM) + '</em>' : e(NOM)) + '</h2>' + desc +
    '<div class="setlist"><p class="sl-t">Où je joue</p><ol>' + zone.map(function (c, i) { return '<li><span>' + (i === 0 ? 'Base' : 'Aussi') + '</span><b>' + e(c) + '</b></li>'; }).join('') +
    (zone.length < 3 ? '<li class="sl-ici"><span>Aussi</span>' + ici('Ici, les villes où vous vous déplacez') + '</li>' : '') + '</ol></div>' +
    (F.creation ? '<p class="qui-an">Depuis <b>' + e(F.creation) + '</b></p>' : '') + '</div></div></section>';

  var anime =
    '<section class="bloc anime" id="anime"><div class="large"><p class="kicker">' + (JE_F ? 'Ce que j’anime' : 'Ce que j’anime') + '</p>' +
    '<div class="an-g"><ul class="an-liste">' + SPES.map(function (s, i) {
      var d = SPE[s];
      return '<li><button type="button" class="an-l' + (i === 0 ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><span class="an-mot" data-t="' + e(d[0]) + '">' + e(d[0]) + '</span><small>' + e(d[1]) + '</small></button></li>';
    }).join('') + '</ul><div class="an-ecran">' + SPES.map(function (s, i) {
      return '<figure class="an-ph' + (i === 0 ? ' on' : '') + '">' + img('spe-' + s, '', SPE[s][0], '(max-width: 900px) 100vw, 45vw') + '</figure>';
    }).join('') + '<i class="an-scan"></i><small class="illus">photos d’illustration</small></div></div></div></section>';

  // la grille du mur selon le nombre de photos (6 colonnes) : [colonnes, rangées] de chaque photo
  var DALLES = {
    1: [[6, 2]], 2: [[3, 2], [3, 2]], 3: [[3, 2], [3, 1], [3, 1]], 4: [[3, 2], [3, 1], [3, 1], [6, 1]],
    5: [[3, 2], [3, 1], [3, 1], [3, 1], [3, 1]], 6: [[3, 2], [3, 1], [3, 1], [2, 1], [2, 1], [2, 1]],
    7: [[3, 2], [2, 1], [1, 1], [2, 1], [1, 1], [3, 1], [3, 1]], 8: [[3, 2], [3, 1], [3, 1], [2, 1], [2, 1], [2, 1], [3, 1], [3, 1]],
    9: [[3, 2], [3, 1], [3, 1], [2, 1], [2, 1], [2, 1], [2, 1], [2, 1], [2, 1]]
  };
  function mur() {
    var lst = MUR_PRO.length ? MUR_PRO.map(function (p) { return { p: p }; }) : [];
    var pex = (PH.mur || []).slice(0, Math.max(0, (MUR_PRO.length >= 6 ? 0 : 7 - MUR_PRO.length)));
    pex.forEach(function (k) { lst.push({ k: k }); });
    return '<section class="bloc mur"><div class="large"><div class="mur-tete"><p class="kicker">La piste en images</p><h2 class="t2">Les bras en l’air, <em>la nuit entière.</em></h2></div>' +
      '<div class="mur-g">' + lst.map(function (x, i) {
        var pr = !!x.p, sp = (DALLES[Math.min(lst.length, 9)] || [])[i] || [2, 1];
        return '<figure class="mur-ph' + (i === 0 ? ' m0' : '') + (pr ? ' pro' : '') + ' monte" style="grid-column:span ' + sp[0] + ';grid-row:span ' + sp[1] + '">' + (pr ? img(x.p, '', 'Photo de ' + NOM) : img(x.k, '', 'Une soirée', '(max-width: 700px) 50vw, 30vw')) + '</figure>';
      }).join('') + '</div>' +
      (MUR_PRO.length ? (pex.length ? '<p class="note">Vos photos d’abord ; les autres sont des photos d’illustration, à remplacer par les vôtres.</p>' : '') :
        '<p class="note">Photos d’illustration, à remplacer par les vôtres : vos soirées, votre cabine, vos pistes pleines.</p>') + '</div></section>';
  }

  function appel(t, sous) {
    return '<section class="bloc appel">' + lasers(7, 'l-appel', GRAINE + 11) + '<div class="large"><p class="ap-t"><span class="neon-t bat" data-t="' + e(t) + '">' + e(t) + '</span></p>' +
      '<p class="ap-p">' + e(sous) + '</p><a class="bt" href="#reserver">' + (GENRE === 'club' ? 'Booker une date' : 'Composer ma soirée') + '</a></div></section>';
  }

  var pAccueil = heros + diamant + manifeste + qui + anime + mur() +
    appel(GENRE === 'club' ? 'On joue quand ?' : 'On en parle ?', GENRE === 'mariage' ? 'Racontez votre mariage : la date, le lieu, vos morceaux. La réponse arrive par message.' : 'Une date, un lieu, une envie : la réponse arrive par message.');

  /* « À suivre » : la page suivante se charge comme le morceau suivant sur la platine B */
  function suite(id) {
    var t = ''; PAGES.forEach(function (p) { if (p[0] === id) t = p[1]; });
    var sous = { musique: GENRE === 'mariage' ? 'Les styles, vos morceaux, ceux à bannir.' : GENRE === 'club' ? 'Les styles, le tempo, les mixes.' : 'Les styles et les animations.',
      lumiere: 'Montez les faders, la piste s’allume.', reserver: 'Tout ce que vous avez choisi devient un message.' }[id] || '';
    return '<section class="bloc suite"><div class="large"><a class="su" href="#' + id + '"><span class="su-k"><i></i>À suivre, platine B</span>' +
      '<span class="su-t"><span class="su-mot" data-t="' + e(t) + '">' + e(t) + '</span></span><span class="su-p">' + e(sous) + '</span>' +
      '<span class="su-onde">' + onde(220, GRAINE + id.length * 13, null, 'o-su') + '<i class="su-tete"></i></span><span class="su-go">Charger la page</span></a></div></section>';
  }

  /* ================= tête de page (pages 2 à 5) ================= */
  function tetePage(id, titre, sous, ph, variante) {
    /* 10/12 : la coupe affiche déjà le nom de l'onglet en grand ; le titre de la page dit autre chose */
    titre = ({
      club: { dates: 'Prochains sets', musique: 'Ma couleur', lumiere: 'Le setup', reserver: 'Votre date' },
      mariage: { soiree: 'Toute la nuit', musique: 'Votre playlist', lumiere: 'Plein feux', reserver: 'Votre date' },
      evenement: { fetes: 'Chaque fête', musique: 'Le micro', lumiere: 'Plein feux', reserver: 'Votre date' }
    }[GENRE] || {})[id] || titre;
    return '<section class="bloc tp tp-' + variante + '"><figure class="tp-ph">' + img(ph, '', '', '100vw') + '</figure><i class="tp-voile"></i>' + lasers(5, 'l-tp', GRAINE + id.length) +
      '<div class="large"><p class="kicker">' + e(NOM) + (VILLE ? ', ' + e(VILLE) : '') + '</p><h1 class="tp-t ajuste"><span class="neon-t bat" data-t="' + e(titre) + '">' + e(titre) + '</span></h1>' +
      '<p class="tp-p">' + e(sous) + '</p></div><div class="tp-onde">' + onde(180, GRAINE + id.length * 7, null, 'o-tp') + '<i class="tp-tete"></i></div>' + illus(ph) + '</section>';
  }

  /* ================= 2. LES DATES (club) ================= */
  function pDates() {
    var j = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'], d = new Date(), rows = [];
    for (var k = 0; rows.length < 6 && k < 60; k++) {
      var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
      if (x.getDay() === 5 || x.getDay() === 6) rows.push(x);
    }
    var lieux = ['Ici, le nom du club', 'Ici, une soirée privée', 'Ici, un bar', 'Ici, un festival', 'Ici, le nom du club', 'Ici, une résidence'];
    var tableau = '<div class="tableau" role="table" aria-label="Prochaines dates"><div class="tb-tete" role="row"><span role="columnheader">Date</span><span role="columnheader">Lieu</span><span role="columnheader">Ville</span><span role="columnheader">Entrée</span></div>' +
      rows.map(function (x, i) {
        var dd = ('0' + x.getDate()).slice(-2) + '.' + ('0' + (x.getMonth() + 1)).slice(-2);
        return '<div class="tb-l monte" role="row" style="--i:' + i + '"><span class="tb-d" role="cell"><b>' + j[x.getDay()] + '</b> ' + dd + '</span><span role="cell">' + ici(lieux[i]) + '</span><span role="cell" class="tb-v">' + (i === 0 && VILLE ? e(VILLE) : '. . .') + '</span><span role="cell" class="tb-e">à annoncer</span></div>';
      }).join('') + '</div>';
    var ou = ['Clubs', 'Bars', 'Festivals', 'Soirées privées', 'Afterworks', 'Mariages'];
    return tetePage('dates', 'Les dates', 'Où l’entendre, et quand. Le tableau se remplit à chaque nouvelle date.', 'tp-dates', 'a') +
      '<section class="bloc dates"><div class="large dt-g"><div><p class="kicker">Prochainement</p><h2 class="t2">Le tableau <em>des nuits.</em></h2>' + tableau +
      '<p class="note">Vos vraies dates s’afficheront ici, avec le lien de chaque soirée. Rien n’est inventé sur cette maquette.</p></div>' +
      '<div class="dt-cote"><figure class="dt-ph cadre-neon">' + img('dates-ph', '', 'Un DJ en cabine', '(max-width: 900px) 100vw, 35vw') + '<small class="illus">photo d’illustration</small></figure>' +
      '<p class="dt-libre">Une date à proposer ?</p><a class="bt" href="#reserver">Booker ' + e(NOM) + '</a></div></div></section>' +
      '<section class="bloc ou"><div class="large"><p class="kicker">Où je joue</p><ul class="ou-liste">' + ou.map(function (o, i) {
        return '<li class="monte" style="--i:' + i + '"><span class="ou-mot" data-t="' + e(o) + '">' + e(o) + '</span></li>';
      }).join('') + '</ul></div>' + spectre(64, 'sp-ou') + '</section>' +
      suite('musique');
  }

  /* ================= 2. LA SOIRÉE (mariage) / VOS FÊTES (evenement) : les pads ================= */
  function pCues() {
    var mar = GENRE === 'mariage';
    var env = function (t) { var k = Math.min(CUES.length - 1, Math.floor(t * CUES.length)); return CUES[k][3] / 10; };
    return tetePage(P2, mar ? 'La soirée' : 'Vos fêtes', mar ? 'Du vin d’honneur au dernier morceau, chaque moment a sa musique. Touchez un pad.' : 'Chaque fête a sa musique, son micro et sa lumière. Touchez un pad.', 'tp-' + P2, 'b') +
      '<section class="bloc cues" id="cues"><div class="large"><div class="cu-tete"><p class="kicker">' + (mar ? 'La nuit, moment par moment' : 'Ce qu’on fête ensemble') + '</p>' +
      '<h2 class="t2">' + (mar ? 'Huit moments, <em>huit pads.</em>' : 'Choisissez <em>votre soirée.</em>') + '</h2></div>' +
      '<div class="cu-piste"><div class="cu-onde">' + onde(240, GRAINE + 5, env, 'o-cu') + '<i class="cu-tete-l" id="cu-tete"></i>' +
      CUES.map(function (c, i) { return '<button type="button" class="cu-mk" data-i="' + i + '" style="--p:' + ((i + .5) / CUES.length * 100).toFixed(2) + '%;--c:' + (i % 4) + '" aria-label="' + e(c[0]) + '"><b>' + (i + 1) + '</b></button>'; }).join('') + '</div></div>' +
      '<div class="cu-g"><div class="pads" role="group" aria-label="Moments">' + CUES.map(function (c, i) {
        return '<button type="button" class="pad' + (i === 0 ? ' on' : '') + '" data-i="' + i + '" style="--c:' + (i % 4) + '" aria-pressed="' + (i === 0) + '"><small>' + (i + 1) + '</small><b>' + e(c[0]) + '</b></button>';
      }).join('') + '</div>' +
      '<div class="ecran"><figure class="ec-ph">' + CUES.map(function (c, i) { return img('cue-' + i, 'ec-img' + (i === 0 ? ' on' : ''), c[0], '(max-width: 900px) 100vw, 50vw'); }).join('') + '<i class="ec-scan"></i></figure>' +
      '<div class="ec-txt" aria-live="polite"><p class="ec-h" id="ec-h">' + e(CUES[0][1]) + '</p><h3 class="ec-t" id="ec-t">' + e(CUES[0][0]) + '</h3><p class="ec-p" id="ec-p">' + e(CUES[0][2]) + '</p>' +
      '<div class="ec-nrj"><span>Énergie</span><i id="ec-nrj" style="--n:' + CUES[0][4 - 1] + '"></i></div></div><small class="illus">photos d’illustration</small></div></div>' +
      '<p class="note">' + (mar ? 'Le déroulé se règle avec vous, au rendez-vous de préparation : rien n’est imposé.' : 'Chaque fête se prépare avec vous : le public, la salle, le moment du gâteau ou des discours.') + '</p></div></section>' +
      (mar ? '<section class="bloc rassure"><div class="large rs-g">' +
        [['Avant', 'Un rendez-vous pour tout caler : le déroulé, vos morceaux, la liste à bannir, les surprises des proches.'],
         ['Le jour J', 'L’installation avant l’arrivée des invités, les essais de micro, la lumière réglée pour la salle.'],
         ['Pendant', 'Un seul interlocuteur pour le traiteur et le lieu, et quelqu’un qui regarde la piste toute la nuit.']].map(function (r, i) {
          return '<div class="rs monte" style="--i:' + i + '"><p class="rs-t"><span class="neon-t" data-t="' + r[0] + '">' + r[0] + '</span></p><p>' + r[1] + '</p></div>';
        }).join('') + '</div></section>' : '') +
      suite('musique');
  }

  /* ================= 3. LA MUSIQUE : la molette des styles + bloc propre au sous-métier ================= */
  function pMusique() {
    var n = STY.length;
    var jog = '<div class="jog-g"><div class="jog-zone"><div class="jog" id="jog" tabindex="0" role="listbox" aria-label="Les styles, tournez la molette" aria-activedescendant="sty-0">' +
      '<div class="jog-disque" id="jog-disque">' + STY.map(function (k, i) {
        return '<span class="jog-s" id="sty-' + i + '" role="option" aria-selected="' + (i === 0) + '" style="--a:' + (360 * i / n).toFixed(2) + 'deg"><b>' + e(STYLES[k][0]) + '</b></span>';
      }).join('') + '<i class="jog-trous"></i></div><i class="jog-centre"><b id="jog-bpm">' + STYLES[STY[0]][1] + '</b><small>BPM</small></i><i class="jog-repere"></i></div></div>' +
      '<div class="jog-txt"><p class="kicker">Tournez la molette</p><h2 class="jog-t" id="jog-t">' + e(STYLES[STY[0]][0]) + '</h2><p class="jog-p" id="jog-p">' + e(STYLES[STY[0]][2]) + '</p>' +
      '<p class="jog-mien" id="jog-mien"' + (MES_STYLES.indexOf(STY[0]) >= 0 ? '' : ' hidden') + '>Mon style</p>' +
      '<div class="jog-bts"><button type="button" class="bt ligne petit" id="jog-moins" aria-label="Style précédent">Précédent</button><button type="button" class="bt ligne petit" id="jog-plus" aria-label="Style suivant">Suivant</button>' +
      '<button type="button" class="bt" id="jog-garde" aria-pressed="false">Je veux ça dans ma soirée</button></div>' +
      '<p class="jog-choix" id="jog-choix">Aucun style choisi pour l’instant : ils rejoindront votre demande.</p>' +
      (MES_STYLES.length ? '' : '<p class="note">' + ici('Ici, vos styles à vous : la molette les met en premier.') + '</p>') + '</div></div>';
    var bloc = '';
    if (GENRE === 'mariage') {
      bloc = '<section class="bloc bacs" id="bacs"><div class="large"><p class="kicker">Vos morceaux</p><h2 class="t2">À passer absolument, <em>à ne jamais passer.</em></h2>' +
        '<div class="bacs-g">' + [['oui', 'À passer', 'Le titre de votre ouverture, les chansons de votre histoire'], ['non', 'À bannir', 'Celle que votre témoin réclame à chaque mariage']].map(function (b) {
          return '<div class="bac bac-' + b[0] + '"><h3>' + b[1] + '</h3><form class="bac-f" data-b="' + b[0] + '"><label class="vh" for="bac-' + b[0] + '">' + b[1] + '</label><input id="bac-' + b[0] + '" type="text" maxlength="80" placeholder="' + e(b[2]) + '" autocomplete="off"><button type="submit" class="bt petit">Ajouter</button></form>' +
            '<ol class="pistes" id="pistes-' + b[0] + '"><li class="vide">La liste est vide pour l’instant.</li></ol></div>';
        }).join('') + '</div>' +
        '<div class="ouv-bal"><label for="ouv">Votre ouverture de bal</label><input id="ouv" type="text" maxlength="80" placeholder="Le morceau, et où le couper" autocomplete="off"></div>' +
        '<p class="note">Ces listes rejoignent votre demande, page « Réserver ». Rien n’est envoyé sans vous.</p></div></section>';
    } else if (GENRE === 'club') {
      bloc = '<section class="bloc mixes"><div class="large"><p class="kicker">Les mixes</p><h2 class="t2">Écoutez <em>avant de booker.</em></h2><div class="mx-g">' +
        [0, 1, 2].map(function (i) {
          return '<div class="mx monte" style="--i:' + i + '"><div class="mx-l"><span class="mx-n">' + ['A', 'B', 'C'][i] + '</span>' + ici(['Ici, votre dernier mix', 'Ici, un set enregistré en club', 'Ici, un warm up'][i]) + '</div>' + onde(140, GRAINE + 40 + i, null, 'o-mx') +
            '<p class="mx-m"><span>' + ['House', 'Techno', 'Disco'][i] + '</span><span>' + [124, 130, 118][i] + ' BPM</span><span>. . : . .</span></p></div>';
        }).join('') + '</div>' +
        (F.instagram || F.soundcloud || F.mixcloud ? '<p class="mx-liens">' + (F.soundcloud ? '<a href="' + e(F.soundcloud) + '" target="_blank" rel="noopener">SoundCloud</a>' : '') + (F.mixcloud ? '<a href="' + e(F.mixcloud) + '" target="_blank" rel="noopener">Mixcloud</a>' : '') +
          (F.instagram ? '<a href="https://www.instagram.com/' + e(F.instagram) + '/" target="_blank" rel="noopener">Instagram</a>' : '') + '</p>' : '') +
        '<p class="note">Vos mixes s’écoutent ici, directement sur la page.</p></div></section>';
    } else {
      var AN = [['Le micro', 'Pour lancer les moments, présenter un jeu, appeler le gâteau, remercier. Juste ce qu’il faut.'],
        ['Le blind test', 'Des équipes, des extraits choisis pour votre public, les réponses criées, les scores au micro.'],
        ['Le karaoké', 'Les paroles à l’écran, deux micros, et les chansons que tout le monde connaît.'],
        ['Les jeux de piste', 'La chenille, le jerk, les danses en ligne : de quoi faire lever les plus timides.'],
        ['Les enfants', 'Des jeux et des chansons pour eux en début de soirée, avant que les grands prennent la piste.']];
      bloc = '<section class="bloc anim" id="anim"><div class="large"><p class="kicker">L’animation</p><h2 class="t2">Ce qu’on ajoute <em>à la musique.</em></h2><p class="anim-p">Touchez ce que vous voulez : ça rejoint votre demande.</p>' +
        '<ul class="anim-l">' + AN.map(function (a, i) {
          return '<li class="monte" style="--i:' + i + '"><button type="button" class="anim-b" data-a="' + e(a[0]) + '" aria-pressed="false"><span class="anim-mot" data-t="' + e(a[0]) + '">' + e(a[0]) + '</span><small>' + e(a[1]) + '</small><i class="anim-led"></i></button></li>';
        }).join('') + '</ul></div></section>';
    }
    var t = GENRE === 'mariage' ? 'Vos morceaux' : GENRE === 'club' ? 'Le son' : 'L’animation';
    return tetePage('musique', t, GENRE === 'club' ? 'Les styles, le tempo, les mixes. La molette se tourne.' : 'Les styles qui vous ressemblent, à régler d’un tour de molette.', 'tp-musique', 'c') +
      '<section class="bloc styles"><div class="large">' + jog + '</div></section>' + bloc +
      suite('lumiere');
  }

  /* ================= 4. SON ET LUMIÈRE : les faders qui allument la piste ================= */
  function pLumiere() {
    var FAD = [['lum', 'Lumière', 30], ['las', 'Lasers', 0], ['fum', 'Fumée', 0], ['boule', 'Boule', 0]];
    var SON = GENRE === 'club' ? [
      ['Les platines', 'Le matériel attendu en cabine, branché et réglé avant le set.'],
      ['Les retours', 'Entendre ce que la salle entend : sans retour, on mixe à l’aveugle.'],
      ['La table de mixage', 'Quatre voies, des effets, une sortie propre vers la sono du lieu.'],
      ['Le son de la salle', 'Un réglage à faire avec le lieu avant l’ouverture des portes.']
    ] : [
      ['Une sono à la taille de la salle', 'Une enceinte bien placée vaut mieux que quatre trop fortes : on entend la musique sans crier pour parler.'],
      ['Un micro sans fil', 'Pour les discours, les témoins, les surprises : il passe de main en main, sans larsen.'],
      ['La lumière de piste', 'Projecteurs, lasers, fumée : la piste se voit de loin, et elle attire.'],
      ['Une installation propre', 'Les câbles rangés, la cabine soignée : elle va sur toutes les photos.']
    ];
    return tetePage('lumiere', GENRE === 'club' ? 'La cabine' : 'Son et lumière', 'Montez les faders : la piste s’allume sous vos yeux.', 'tp-lumiere', 'a') +
      '<section class="bloc regie" id="regie"><div class="large rg-g"><div class="rg-salle" id="rg-salle"><figure class="rg-ph">' + img('regie', '', 'Une piste de danse', '(max-width: 900px) 100vw, 60vw') + '</figure>' +
      '<i class="rg-noir"></i><i class="rg-lave"></i>' + lasers(10, 'l-rg', GRAINE + 21) + '<div class="rg-fumee"><i></i><i></i><i></i></div>' +
      '<div class="rg-boule"><figure>' + img('boule', '', 'Une boule à facettes', '220px') + '</figure><i class="rg-eclats"></i></div><small class="illus">photos d’illustration</small></div>' +
      '<div class="rg-console"><p class="kicker">La régie</p><h2 class="t2">Allumez <em>la piste.</em></h2><div class="faders">' + FAD.map(function (f) {
        return '<div class="fd-c"><div class="fader" role="slider" tabindex="0" aria-label="' + f[1] + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + f[2] + '" data-k="' + f[0] + '" style="--v:' + f[2] / 100 + '"><i class="f-rail"></i><i class="f-niveau"></i><b class="f-bouton"></b></div><span>' + f[1] + '</span><output id="o-' + f[0] + '">' + f[2] + '</output></div>';
      }).join('') + '</div><button type="button" class="bt ligne petit" id="rg-tout">Tout à fond</button>' +
      '<p class="rg-p" id="rg-p">La lumière est réglée ; elle rejoint votre demande.</p></div></div></section>' +
      '<section class="bloc son"><div class="large"><p class="kicker">' + (GENRE === 'club' ? 'Ce qu’il faut en cabine' : 'Ce qu’une bonne installation doit vous garantir') + '</p><ol class="son-l">' + SON.map(function (s, i) {
        return '<li class="monte" style="--i:' + i + '"><span class="son-t">' + e(s[0]) + '</span><span class="son-p">' + e(s[1]) + '</span>' + onde(60, GRAINE + 90 + i, null, 'o-son') + '</li>';
      }).join('') + '</ol><p class="note">' + ici(GENRE === 'club' ? 'Ici, votre fiche technique précise.' : 'Ici, la liste exacte de votre matériel, avec vos photos.') + '</p></div></section>' +
      suite('reserver');
  }

  /* ================= 5. RÉSERVER : la table de mixage qui compose la demande ================= */
  function pReserver() {
    var TYPES = GENRE === 'club' ? ['Club', 'Bar', 'Festival', 'Soirée privée', 'Autre'] : GENRE === 'mariage' ? ['Mariage', 'Vin d’honneur', 'Fiançailles', 'Anniversaire', 'Autre'] : ['Anniversaire', 'Soirée d’entreprise', 'Gala', 'Fête de village', 'Autre'];
    var console_ =
      '<div class="table-m"><div class="tm-voies">' +
      '<div class="voie v-type"><p class="v-t">Quoi</p><div class="v-pads">' + TYPES.map(function (t, i) { return '<button type="button" class="vp' + (i === 0 ? ' on' : '') + '" data-t="' + e(t) + '" aria-pressed="' + (i === 0) + '" style="--c:' + (i % 4) + '">' + e(t) + '</button>'; }).join('') + '</div></div>' +
      '<div class="voie v-quand"><p class="v-t">Quand</p><label for="f-date">La date</label><input id="f-date" type="date"><label for="f-lieu">Le lieu</label><input id="f-lieu" type="text" maxlength="60" placeholder="Salle, ville" autocomplete="off">' +
      '<label for="f-nom">Votre prénom</label><input id="f-nom" type="text" maxlength="40" placeholder="Prénom" autocomplete="given-name"></div>' +
      [['inv', 'Invités', 20, 400, 120, 10], ['deb', 'Début', 14, 23, 19, 1], ['fin', 'Fin', 23, 30, 27, 1]].map(function (c) {
        return '<div class="voie v-f"><p class="v-t">' + c[1] + '</p><div class="fader petit" role="slider" tabindex="0" aria-label="' + c[1] + '" aria-valuemin="' + c[2] + '" aria-valuemax="' + c[3] + '" aria-valuenow="' + c[4] + '" data-k="' + c[0] + '" data-min="' + c[2] + '" data-max="' + c[3] + '" data-pas="' + c[5] + '" style="--v:' + ((c[4] - c[2]) / (c[3] - c[2])).toFixed(3) + '"><i class="f-rail"></i><i class="f-niveau"></i><b class="f-bouton"></b></div><output id="o-' + c[0] + '"></output></div>';
      }).join('') + '</div>' +
      '<div class="tm-ecran"><div class="tm-e-t"><span>Votre demande</span><div class="tm-vu">' + spectre(10, 'sp-vu') + '</div></div><pre class="tm-msg" id="tm-msg" aria-live="polite"></pre>' +
      '<div class="tm-bts">' + (SMS_OK ? '<a class="bt" id="env-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (SMS_OK ? ' ligne' : '') + '" id="env-mail" href="#">Envoyer par mail</a>' : '') +
      (!SMS_OK && !F.mail ? (TEL ? '<a class="bt" href="' + TEL + '">Appeler le ' + e(MOBILE) + '</a>' : ici('Ici, votre numéro de portable')) : '') + '</div>' +
      '<p class="tm-n">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous le relisez, vous l’envoyez.</p></div></div>';
    var contacts = [];
    if (F.mobile) contacts.push('<a href="' + TEL + '"><small>Portable</small><b>' + e(F.mobile) + '</b></a>');
    if (F.fixe) contacts.push('<a href="tel:' + telIntl(F.fixe) + '"><small>Fixe</small><b>' + e(F.fixe) + '</b></a>');
    if (F.mail) contacts.push('<a href="mailto:' + e(F.mail) + '"><small>Mail</small><b>' + e(F.mail) + '</b></a>');
    if (F.instagram) contacts.push('<a href="https://www.instagram.com/' + e(F.instagram) + '/" target="_blank" rel="noopener"><small>Instagram</small><b>@' + e(F.instagram) + '</b></a>');
    if (F.facebook) contacts.push('<a href="' + e(/^https?:/.test(F.facebook) ? F.facebook : 'https://www.facebook.com/' + F.facebook) + '" target="_blank" rel="noopener"><small>Facebook</small><b>' + e(NOM) + '</b></a>');
    return tetePage('reserver', PAGES[4][1], 'Composez votre soirée sur la table : elle devient un message, prêt à partir de votre téléphone.', 'tp-reserver', 'b') +
      '<section class="bloc compose" id="compose"><div class="large"><p class="kicker">La table de mixage</p><h2 class="t2">Composez <em>votre soirée.</em></h2>' + console_ + '</div></section>' +
      '<section class="bloc faq"><div class="large faq-g"><div><p class="kicker">Les questions</p><h2 class="t2">Avant <em>de réserver.</em></h2>' +
      '<div class="tarifs">' + ici('Ici, vos tarifs : une formule, un prix de départ, ou simplement « sur devis ».') + '</div></div>' +
      '<div class="qs">' + QUESTIONS.map(function (q, i) {
        return '<div class="q' + (i === 0 ? ' ouverte' : '') + '"><button type="button" aria-expanded="' + (i === 0) + '"><span class="q-n">' + (i + 1) + '</span><span>' + e(q[0]) + '</span><i></i></button><div class="q-r"><div><p>' + q[1] + '</p></div></div></div>';
      }).join('') + '</div></div></section>' +
      '<section class="bloc coord">' + lasers(6, 'l-coord', GRAINE + 31) + '<div class="large"><p class="kicker">' + e(NOM) + '</p><p class="co-t">' + (TEL ? '<a class="neon-t bat" data-t="' + e(MOBILE) + '" href="' + TEL + '">' + e(MOBILE) + '</a>' : '<span class="neon-t" data-t="' + e(NOM) + '">' + e(NOM) + '</span>') + '</p>' +
      '<p class="co-v">' + e(METIER) + (VILLE ? ' à ' + e(VILLE) : '') + (F.dans ? ', ' + e(F.dans) : '') + '</p>' +
      (contacts.length > 1 ? '<div class="co-l">' + contacts.join('') + '</div>' : '') + '</div></section>';
  }

  /* ================= PIED DE PAGE ================= */
  var pied =
    '<footer class="pied"><div class="large"><div class="pd-haut"><p class="pd-nom"><span class="neon-t" data-t="' + e(NOM) + '">' + e(NOM) + '</span></p>' +
    '<p class="pd-met">' + e(METIER) + (VILLE ? ', ' + e(VILLE) : '') + (TEL ? ' : <a href="' + TEL + '">' + e(MOBILE) + '</a>' : '') + '</p></div>' +
    '<nav class="pd-nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="pd-plus"><p>Ce site peut avoir autant de pages qu’il en faut. Par exemple :</p><ul>' + AUTRES_PAGES.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ul></div>' +
    (F.credits && F.credits.length ? '<p class="pd-cred">Photos d’illustration : ' + F.credits.map(e).join(', ') + ' (Pexels).</p>' : '') +
    '<div class="pd-bas"><p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<br><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a></div></div></footer>';

  /* ================= LA COUPE (l'ouverture du 07/12 remplace le volet Bonjour : voir « démarrage ») ================= */
  var coupe = '<div class="coupe" aria-hidden="true"><div class="cp-p"><i class="cp-trait"></i><p class="cp-t"><span class="neon-t" id="cp-t" data-t=""></span></p>' + spectre(24, 'sp-cp') + '</div></div>';

  var CONSTR = { accueil: function () { return pAccueil; }, dates: pDates, soiree: pCues, fetes: pCues, musique: pMusique, lumiere: pLumiere, reserver: pReserver };
  // typographie française : espaces insécables avant ? ! : ; » et après «, numéros de téléphone insécables
  function typo(h) { return h.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/\b(0\d) (\d\d) (\d\d) (\d\d) (\d\d)\b/g, '$1\u00a0$2\u00a0$3\u00a0$4\u00a0$5'); }
  B.insertAdjacentHTML('afterbegin', typo(tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page" id="p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied + coupe));

  /* ================= MÉCANIQUE ================= */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.4 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  // apparitions au défilement, et pause des animations sans fin hors écran
  var vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px' }); /* 10/12 : un peu plus haut dans l'écran */
  var veille = new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '120px 0px' });
  function observer(page) {
    page.querySelectorAll('.monte, .t2, .kicker, .mur-ph, .tb-l').forEach(function (el) { if (!el.classList.contains('vu')) vigie.observe(el); });
    page.querySelectorAll('.bloc').forEach(function (s) { veille.observe(s); });
  }
  veille.observe(D.querySelector('.pied'));

  // titres ajustés à leur largeur (une mesure au chargement et au redimensionnement)
  function ajuster(racine) {
    (racine || D).querySelectorAll('.ajuste').forEach(function (h) {
      var s = h.firstElementChild; if (!s || !h.offsetParent) return;
      s.style.fontSize = '';
      var dispo = h.clientWidth, w = s.scrollWidth;
      if (w > dispo && w > 0) s.style.fontSize = (parseFloat(getComputedStyle(s).fontSize) * dispo / w * .98) + 'px';
    });
  }
  var tAj; window.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(function () { ajuster(); }, 150); });

  /* ---------- pages et transition « coupe » ---------- */
  var courante = null, enCoupe = false;
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });
  function montrer(id) {
    D.querySelectorAll('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    D.querySelectorAll('[data-p]').forEach(function (a) { if (a.dataset.p === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id; enHaut();
    var pg = D.getElementById('p-' + id);
    ajuster(pg); observer(pg);
    H.dataset.page = id;
  }
  function aller(id, sansCoupe) {
    if (!NOMS[id]) id = 'accueil';
    fermerMenu();
    if (id === courante) { enHaut(); return; }
    if (sansCoupe || CALME || !courante) { montrer(id); return; }
    if (enCoupe) return;
    enCoupe = true;
    var cp = D.querySelector('.coupe'), t = D.getElementById('cp-t');
    t.textContent = NOMS[id]; t.setAttribute('data-t', NOMS[id]);
    cp.className = 'coupe entre';
    setTimeout(function () { montrer(id); cp.className = 'coupe tient'; }, 460);
    setTimeout(function () { cp.className = 'coupe sort'; }, 980);
    setTimeout(function () { cp.className = 'coupe'; enCoupe = false; }, 1500);
  }
  function lireAncre() { var h = location.hash.replace('#', ''); return NOMS[h] ? h : null; }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (NOMS[id]) { ev.preventDefault(); if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); aller(id); }
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'accueil'); });
  window.addEventListener('hashchange', function () { var h = lireAncre(); if (h && h !== courante) aller(h); });

  /* ---------- menu du téléphone ---------- */
  var burger = D.querySelector('.burger'), menu = D.getElementById('menu');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden; if (o) menu.style.top = Math.max(0, D.querySelector('.tete').getBoundingClientRect().bottom) + 'px'; menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- état de la demande ---------- */
  var ETAT = { styles: [], oui: [], non: [], ouv: '', lum: { lum: 30, las: 0, fum: 0, boule: 0 }, anim: [], type: '', date: '', lieu: '', nom: '', inv: 120, deb: 19, fin: 27 };

  /* ---------- le son (court, après un geste, coupable) ---------- */
  var AC = null, MASTER = null, sonCoupe = false, finSon = 0;
  function jouerBoucle() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      MASTER = AC.createGain(); MASTER.gain.value = sonCoupe ? 0 : .42; MASTER.connect(AC.destination);
      var t0 = AC.currentTime + .05, b = 60 / BPM, mesures = 8;
      var bruit = AC.createBuffer(1, AC.sampleRate * .2, AC.sampleRate), d = bruit.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var NOTES = [55, 55, 65.4, 49];
      for (var k = 0; k < mesures * 4; k++) {
        var t = t0 + k * b, fin = k >= mesures * 4 - 4 ? .5 : 1;
        // grosse caisse
        var o = AC.createOscillator(), g = AC.createGain();
        o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12);
        g.gain.setValueAtTime(.9 * fin, t); g.gain.exponentialRampToValueAtTime(.001, t + .32);
        o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + .34);
        // charleston sur le contretemps
        var s = AC.createBufferSource(), hp = AC.createBiquadFilter(), gh = AC.createGain();
        s.buffer = bruit; hp.type = 'highpass'; hp.frequency.value = 7000;
        gh.gain.setValueAtTime(.22 * fin, t + b / 2); gh.gain.exponentialRampToValueAtTime(.001, t + b / 2 + .06);
        s.connect(hp); hp.connect(gh); gh.connect(MASTER); s.start(t + b / 2); s.stop(t + b / 2 + .08);
        // basse
        if (k >= 8) {
          var ob = AC.createOscillator(), lp = AC.createBiquadFilter(), gb = AC.createGain();
          ob.type = 'sawtooth'; ob.frequency.value = NOTES[Math.floor(k / 4) % 4];
          lp.type = 'lowpass'; lp.frequency.value = 380;
          gb.gain.setValueAtTime(.0001, t + b / 2); gb.gain.exponentialRampToValueAtTime(.32 * fin, t + b / 2 + .02); gb.gain.exponentialRampToValueAtTime(.001, t + b - .02);
          ob.connect(lp); lp.connect(gb); gb.connect(MASTER); ob.start(t + b / 2); ob.stop(t + b);
        }
      }
      finSon = Date.now() + mesures * 4 * b * 1000;
      return mesures * 4 * b * 1000;
    } catch (x) { return 0; }
  }

  /* ---------- le diamant ---------- */
  var bras = D.getElementById('bras'), btGo = D.getElementById('dm-go'), btSon = D.getElementById('dm-son'), dm = D.getElementById('diamant');
  var joue = false, tFin = 0;
  function poser() {
    if (joue) { lever(); return; }
    joue = true; dm.classList.add('pose');
    bras.setAttribute('aria-pressed', 'true'); bras.setAttribute('aria-label', 'Lever le diamant');
    btGo.textContent = 'Lever le diamant';
    setTimeout(function () { if (!joue) return; dm.classList.add('joue'); var ms = jouerBoucle(); btSon.hidden = !ms; clearTimeout(tFin); if (ms) tFin = setTimeout(function () { btSon.hidden = true; }, ms + 400); }, 650);
  }
  function lever() {
    joue = false; dm.classList.remove('pose', 'joue');
    bras.setAttribute('aria-pressed', 'false'); bras.setAttribute('aria-label', 'Poser le diamant sur le vinyle');
    btGo.textContent = 'Poser le diamant'; btSon.hidden = true;
    if (MASTER) { try { MASTER.gain.setTargetAtTime(0, AC.currentTime, .05); } catch (x) { } }
  }
  bras.addEventListener('click', poser); btGo.addEventListener('click', poser);
  btSon.addEventListener('click', function () {
    sonCoupe = !sonCoupe; btSon.setAttribute('aria-pressed', String(sonCoupe)); btSon.textContent = sonCoupe ? 'Remettre le son' : 'Couper le son';
    if (MASTER) MASTER.gain.setTargetAtTime(sonCoupe ? 0 : .42, AC.currentTime, .03);
  });

  /* ---------- le manifeste qui s'allume mot à mot ---------- */
  var mf = D.querySelector('.manifeste'), mots = mf ? mf.querySelectorAll('.m') : [], mfVu = false, mfPas = -1;
  if (mf) new IntersectionObserver(function (es) { mfVu = es[0].isIntersecting; }).observe(mf);
  function surDefile() {
    if (!mfVu || !mots.length) return;
    var r = mf.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .9 + vh * .25)));
    var n = Math.round(p * mots.length);
    if (n === mfPas) return; mfPas = n;
    for (var i = 0; i < mots.length; i++) mots[i].classList.toggle('on', i < n);
  }
  if (lenis) lenis.on('scroll', surDefile); else window.addEventListener('scroll', surDefile, { passive: true });

  /* ---------- ce que j'anime : la ligne choisie allume l'écran ---------- */
  D.querySelectorAll('.an-l').forEach(function (b) {
    function choisir() {
      var i = +b.dataset.i;
      D.querySelectorAll('.an-l').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      D.querySelectorAll('.an-ph').forEach(function (f, k) { f.classList.toggle('on', k === i); });
    }
    b.addEventListener('click', choisir); b.addEventListener('mouseenter', choisir); b.addEventListener('focus', choisir);
  });

  /* ---------- les pads (hot cues) ---------- */
  function cue(i) {
    if (!CUES || !D.getElementById('ec-t')) return;
    var c = CUES[i];
    D.querySelectorAll('.pad').forEach(function (p, k) { var on = k === i; p.classList.toggle('on', on); p.setAttribute('aria-pressed', String(on)); });
    D.querySelectorAll('.cu-mk').forEach(function (p, k) { p.classList.toggle('on', k === i); });
    D.querySelectorAll('.ec-img').forEach(function (p, k) { p.classList.toggle('on', k === i); });
    D.getElementById('ec-h').textContent = c[1]; D.getElementById('ec-t').textContent = c[0]; D.getElementById('ec-p').textContent = c[2];
    D.getElementById('ec-nrj').style.setProperty('--n', c[3]);
    D.getElementById('cu-tete').style.transform = 'translateX(' + ((i + .5) / CUES.length * 100) + 'cqw)';
    var ecr = D.querySelector('.ecran'); ecr.classList.remove('flash'); void ecr.offsetWidth; ecr.classList.add('flash');
  }
  D.querySelectorAll('.pad, .cu-mk').forEach(function (p) { p.addEventListener('click', function () { cue(+p.dataset.i); }); });
  if (CUES && D.getElementById('ec-t')) cue(0);

  /* ---------- la molette des styles ---------- */
  var jog = D.getElementById('jog');
  if (jog) {
    var disque = D.getElementById('jog-disque'), N = STY.length, pasA = 360 / N, rot = 0, idx = 0;
    var majJog = function (anime) {
      disque.style.transition = anime ? 'transform .5s cubic-bezier(.2,.8,.2,1)' : 'none';
      disque.style.transform = 'rotate(' + rot + 'deg)';
      var i = ((Math.round(-rot / pasA) % N) + N) % N;
      if (i !== idx || anime) {
        idx = i; var s = STYLES[STY[i]];
        D.getElementById('jog-t').textContent = s[0]; D.getElementById('jog-p').textContent = s[2]; D.getElementById('jog-bpm').textContent = s[1];
        D.getElementById('jog-mien').hidden = MES_STYLES.indexOf(STY[i]) < 0;
        jog.setAttribute('aria-activedescendant', 'sty-' + i);
        jog.querySelectorAll('.jog-s').forEach(function (x, k) { x.setAttribute('aria-selected', String(k === i)); x.classList.toggle('on', k === i); });
        var g = D.getElementById('jog-garde'), pris = ETAT.styles.indexOf(STY[i]) >= 0;
        g.setAttribute('aria-pressed', String(pris)); g.textContent = pris ? 'Dans ma soirée' : 'Je veux ça dans ma soirée';
        H.style.setProperty('--jog-bpm', s[1]);
      }
    };
    var tourner = function (d) { rot = Math.round(rot / pasA) * pasA - d * pasA; majJog(true); };
    var cx = 0, cy = 0, a0 = 0, r0 = 0, glisse = false;
    var angle = function (ev) { return Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI; };
    jog.addEventListener('pointerdown', function (ev) {
      var r = jog.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      a0 = angle(ev); r0 = rot; glisse = true; jog.setPointerCapture(ev.pointerId); jog.classList.add('prise');
    });
    jog.addEventListener('pointermove', function (ev) {
      if (!glisse) return;
      var da = angle(ev) - a0; if (da > 180) da -= 360; if (da < -180) da += 360;
      rot = r0 + da; a0 = angle(ev); r0 = rot; majJog(false);
    });
    var lacher = function () { if (!glisse) return; glisse = false; jog.classList.remove('prise'); rot = Math.round(rot / pasA) * pasA; majJog(true); };
    jog.addEventListener('pointerup', lacher); jog.addEventListener('pointercancel', lacher);
    jog.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); tourner(1); }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); tourner(-1); }
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); D.getElementById('jog-garde').click(); }
    });
    jog.querySelectorAll('.jog-s').forEach(function (s, k) { s.addEventListener('click', function () { rot = -k * pasA; majJog(true); }); });
    D.getElementById('jog-plus').addEventListener('click', function () { tourner(1); });
    D.getElementById('jog-moins').addEventListener('click', function () { tourner(-1); });
    D.getElementById('jog-garde').addEventListener('click', function () {
      var k = STY[idx], p = ETAT.styles.indexOf(k);
      if (p >= 0) ETAT.styles.splice(p, 1); else ETAT.styles.push(k);
      D.getElementById('jog-choix').textContent = ETAT.styles.length ? 'Dans votre soirée : ' + ETAT.styles.map(function (s) { return STYLES[s][0]; }).join(', ') + '.' : 'Aucun style choisi pour l’instant : ils rejoindront votre demande.';
      majJog(true); composer();
    });
    majJog(true);
  }

  /* ---------- vos morceaux (mariage) ---------- */
  function dessinerPistes(b) {
    var ol = D.getElementById('pistes-' + b); if (!ol) return;
    var l = ETAT[b];
    ol.innerHTML = l.length ? l.map(function (t, i) {
      return '<li><span class="p-n">' + (i + 1) + '</span><span class="p-t">' + e(t) + '</span>' + onde(36, hache(t), null, 'o-p') + '<button type="button" data-b="' + b + '" data-i="' + i + '" aria-label="Retirer ' + e(t) + '">×</button></li>';
    }).join('') : '<li class="vide">La liste est vide pour l’instant.</li>';
  }
  D.querySelectorAll('.bac-f').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); var b = f.dataset.b, inp = f.querySelector('input'), v = inp.value.trim();
      if (!v) return; if (ETAT[b].length < 12) ETAT[b].push(v); inp.value = ''; dessinerPistes(b); composer();
    });
  });
  D.addEventListener('click', function (ev) {
    var x = ev.target.closest('.pistes button'); if (!x) return;
    ETAT[x.dataset.b].splice(+x.dataset.i, 1); dessinerPistes(x.dataset.b); composer();
  });
  var ouv = D.getElementById('ouv'); if (ouv) ouv.addEventListener('input', function () { ETAT.ouv = ouv.value.trim(); composer(); });

  /* ---------- l'animation (evenement) ---------- */
  D.querySelectorAll('.anim-b').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.a, p = ETAT.anim.indexOf(a), on = p < 0;
      if (on) ETAT.anim.push(a); else ETAT.anim.splice(p, 1);
      b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); composer();
    });
  });

  /* ---------- faders (régie et table de mixage) ---------- */
  function regler(fd, v) {
    var mn = +(fd.dataset.min || 0), mx = +(fd.dataset.max || 100), pas = +(fd.dataset.pas || 1);
    v = Math.max(mn, Math.min(mx, Math.round(v / pas) * pas));
    fd.setAttribute('aria-valuenow', v); fd.style.setProperty('--v', ((v - mn) / (mx - mn)).toFixed(3));
    var k = fd.dataset.k, o = D.getElementById('o-' + k);
    if (k === 'deb' || k === 'fin') { if (o) o.textContent = (v % 24) + ' h'; fd.setAttribute('aria-valuetext', (v % 24) + ' heures'); }
    else if (o) o.textContent = v;
    if (ETAT.lum[k] !== undefined) { ETAT.lum[k] = v; lumiere(); } else ETAT[k] = v;
    composer();
  }
  D.querySelectorAll('.fader').forEach(function (fd) {
    var rect = null;
    var depuis = function (ev) {
      var mn = +(fd.dataset.min || 0), mx = +(fd.dataset.max || 100);
      var p = 1 - (ev.clientY - rect.top) / rect.height;
      regler(fd, mn + Math.max(0, Math.min(1, p)) * (mx - mn));
    };
    fd.addEventListener('pointerdown', function (ev) { rect = fd.querySelector('.f-rail').getBoundingClientRect(); fd.setPointerCapture(ev.pointerId); fd.classList.add('prise'); depuis(ev); ev.preventDefault(); });
    fd.addEventListener('pointermove', function (ev) { if (rect) depuis(ev); });
    var fin = function () { rect = null; fd.classList.remove('prise'); };
    fd.addEventListener('pointerup', fin); fd.addEventListener('pointercancel', fin);
    fd.addEventListener('keydown', function (ev) {
      var v = +fd.getAttribute('aria-valuenow'), pas = +(fd.dataset.pas || 1) * (fd.dataset.min ? 1 : 10);
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') { ev.preventDefault(); regler(fd, v + pas); }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') { ev.preventDefault(); regler(fd, v - pas); }
      if (ev.key === 'Home') { ev.preventDefault(); regler(fd, +(fd.dataset.min || 0)); }
      if (ev.key === 'End') { ev.preventDefault(); regler(fd, +(fd.dataset.max || 100)); }
    });
    regler(fd, +fd.getAttribute('aria-valuenow'));
  });
  function lumiere() {
    var s = D.getElementById('rg-salle'); if (!s) return;
    var L = ETAT.lum;
    s.style.setProperty('--lum', (L.lum / 100).toFixed(2)); s.style.setProperty('--las', (L.las / 100).toFixed(2));
    s.style.setProperty('--fum', (L.fum / 100).toFixed(2)); s.style.setProperty('--boule', (L.boule / 100).toFixed(2));
    s.classList.toggle('las-on', L.las > 4); s.classList.toggle('boule-on', L.boule > 4); s.classList.toggle('fum-on', L.fum > 4);
    var tot = L.lum + L.las + L.fum + L.boule, p = D.getElementById('rg-p');
    if (p) p.textContent = tot < 40 ? 'La salle est encore dans le noir. Montez les faders.' : tot > 330 ? 'Plein feu. La piste se voit depuis le parking.' : 'La lumière est réglée ; elle rejoint votre demande.';
  }
  var tout = D.getElementById('rg-tout');
  if (tout) tout.addEventListener('click', function () { D.querySelectorAll('.rg-console .fader').forEach(function (f) { regler(f, 100); }); });

  /* ---------- la table de mixage : composer la demande ---------- */
  D.querySelectorAll('.vp').forEach(function (b) {
    b.addEventListener('click', function () {
      D.querySelectorAll('.vp').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      ETAT.type = b.dataset.t; composer();
    });
  });
  var vp0 = D.querySelector('.vp'); if (vp0) ETAT.type = vp0.dataset.t;
  [['f-date', 'date'], ['f-lieu', 'lieu'], ['f-nom', 'nom']].forEach(function (c) {
    var el = D.getElementById(c[0]); if (el) el.addEventListener('input', function () { ETAT[c[1]] = el.value.trim(); composer(); });
  });
  function dateLisible(v) {
    if (!v) return '';
    var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(d)) return v;
    var J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return 'le ' + J[d.getDay()] + ' ' + d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear();
  }
  function composer() {
    var pre = D.getElementById('tm-msg'); if (!pre) return;
    var L = [], E = ETAT;
    L.push('Bonjour, je vous écris depuis votre site.');
    L.push('Je prépare ' + (ARTICLE[E.type] || 'une soirée') + (E.date ? ', ' + dateLisible(E.date) : '') + (E.lieu ? ' (lieu : ' + E.lieu + ')' : '') + '.');
    L.push('Environ ' + E.inv + ' invités, de ' + (E.deb % 24) + ' h à ' + (E.fin % 24) + ' h.');
    if (E.styles.length) L.push('Styles : ' + E.styles.map(function (s) { return STYLES[s][0]; }).join(', ') + '.');
    if (E.anim.length) L.push('Animations : ' + E.anim.join(', ').toLowerCase() + '.');
    if (E.ouv) L.push('Ouverture de bal : ' + E.ouv + '.');
    if (E.oui.length) L.push('À passer : ' + E.oui.join(' ; ') + '.');
    if (E.non.length) L.push('À ne pas passer : ' + E.non.join(' ; ') + '.');
    var lu = []; if (E.lum.las > 20) lu.push('lasers'); if (E.lum.fum > 20) lu.push('fumée'); if (E.lum.boule > 20) lu.push('boule à facettes'); if (E.lum.lum > 70) lu.push('plein feu');
    if (lu.length) L.push('Lumière : ' + lu.join(', ') + '.');
    L.push('Êtes-vous disponible ?');
    if (E.nom) L.push('Merci, ' + E.nom);
    var txt = L.join('\n');
    pre.textContent = txt;
    var s = D.getElementById('env-sms'), m = D.getElementById('env-mail');
    if (s) s.href = 'sms:' + telIntl(F.mobile) + '?&body=' + encodeURIComponent(txt);
    if (m) m.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande depuis votre site') + '&body=' + encodeURIComponent(txt);
  }

  /* ---------- questions ---------- */
  D.querySelectorAll('.q > button').forEach(function (b) {
    b.addEventListener('click', function () { var q = b.parentNode, o = !q.classList.contains('ouverte'); q.classList.toggle('ouverte', o); b.setAttribute('aria-expanded', String(o)); });
  });

  /* ================= L'OUVERTURE (07/12 : remplace le volet Bonjour) =================
     Le morceau se charge sur la platine : dans la salle encore noire, la forme d'onde de l'accueil se dessine de gauche
     à droite, le tempo se calcule (de 000 à 124 BPM), et le nom attend, tube de néon éteint qui chauffe à peine, à sa
     place exacte. Quand tout est prêt (polices et photo, 1 s au moins, 2,5 s au plus), c'est le drop : le néon du nom
     claque deux fois et s'allume, les lasers partent, la tête de lecture se pose et l'onde défile, la photo monte du noir
     et le reste de l'accueil entre. Rien ne bouge de place. ?ouverture=x fige une image (0 à 1 : chargement, 1 à 2 : drop). */
  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1300;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    var hr = D.querySelector('#p-accueil .heros');
    if (!hr) { H.classList.remove('ouverture'); return; }
    if (lenis) lenis.stop();
    hr.classList.add('ouv-h');
    function q(s) { return hr.querySelector(s); }
    function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function lisse(a, b, x) { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); }
    var ph = q('.h-ph'), las = q('.l-heros'), nom = q('.h-nom .neon-t'), piste = q('.h-piste'), def = q('.hp-defile'), tete = q('.hp-tete'),
      bpm = q('.hp-bpm b'), ill = q('.illus'), tx = [q('.h-met'), q('.h-chapo'), q('.h-bts')].filter(Boolean);
    var TOUS = [ph, las, nom, def, tete, ill].concat(tx).filter(Boolean);
    // le néon qui claque : allumé, éteint, allumé, à moitié, allumé
    function claque(k) {
      if (k < 0.04) return 0;
      if (k < 0.08) return 1;
      if (k < 0.13) return 0.12;
      if (k < 0.19) return 0.9;
      if (k < 0.22) return 0.35;
      return 1;
    }
    var revele = false;
    function dessiner(p, k) {
      var kk = k == null ? 0 : k;
      // l'onde se dessine de gauche à droite, puis défile
      if (def) {
        def.style.animationPlayState = k == null ? 'paused' : '';
        def.style.clipPath = k == null ? 'inset(0 ' + (100 - 25 * lisse(0, 1, p)).toFixed(2) + '% 0 0)' : '';
      }
      piste.style.setProperty('--ouv-joue', lisse(0.1, 0.4, kk).toFixed(3));
      if (tete) tete.style.opacity = lisse(0.04, 0.2, kk).toFixed(3);
      if (bpm) bpm.textContent = String(Math.round(BPM * lisse(0.05, 0.92, p))).padStart(3, '0');
      // le nom : tube éteint qui chauffe, puis le néon claque
      var L = k == null ? 0 : claque(k), pre = 0.12 + 0.2 * p;
      nom.style.color = 'color-mix(in srgb, var(--clair) ' + Math.round(L * 100) + '%, color-mix(in srgb, var(--neon) ' + Math.round(pre * 100) + '%, #17181c))';
      nom.style.textShadow = '0 0 1px rgba(255, 255, 255, ' + (0.9 * L).toFixed(3) + '), 0 0 10px color-mix(in srgb, var(--neon) ' + Math.round((L * 100) + (1 - L) * 22 * p) + '%, transparent), 0 0 34px color-mix(in srgb, var(--neon) ' + Math.round(L * 70) + '%, transparent)';
      // le drop : lasers, photo, texte
      if (las) las.style.opacity = (k == null ? 0 : (k < 0.06 ? 0 : k < 0.1 ? 0.9 : k < 0.14 ? 0.2 : lisse(0.14, 0.3, k))).toFixed(3);
      if (ph) ph.style.opacity = lisse(0.12, 0.7, kk).toFixed(3);
      if (ill) ill.style.opacity = lisse(0.5, 0.9, kk).toFixed(3);
      tx.forEach(function (el, i) {
        var a = lisse(0.28 + i * 0.1, 0.72 + i * 0.1, kk);
        el.style.opacity = a.toFixed(3);
        el.style.transform = 'translateY(' + ((1 - a) * 26).toFixed(1) + 'px)';
      });
      if (k != null && k > 0.3 && !revele) { revele = true; H.classList.remove('ouverture'); }
    }
    function finir() {
      TOUS.forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; el.style.color = ''; el.style.textShadow = ''; el.style.clipPath = ''; el.style.animationPlayState = ''; });
      if (bpm) bpm.textContent = BPM;
      piste.style.removeProperty('--ouv-joue');
      hr.classList.remove('ouv-h');
      H.classList.remove('ouverture');
      if (lenis) lenis.start();
    }
    function attendre(max) {
      var l = [D.fonts && D.fonts.ready ? D.fonts.ready.catch(function () {}) : Promise.resolve()];
      var im = ph && ph.querySelector('img');
      if (im) { try { im.loading = 'eager'; } catch (x) {} l.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    dessiner(0, null);
    if (fige != null) {
      attendre(6000).then(function () {
        ajuster();
        if (fige <= 1) dessiner(fige, null);
        else dessiner(1, Math.min(1, fige - 1));
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; ajuster(); });
    requestAnimationFrame(function image(now) {
      var t = now - t0, p = 1 - Math.pow(1 - borne(t / T_MIN), 2);
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR);
      dessiner(tOuv == null ? p : 1, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }

  /* ---------- démarrage ---------- */
  composer(); lumiere();
  var depart = lireAncre() || 'accueil';
  montrer(depart);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { ajuster(); });
  if (H.classList.contains('ouverture')) {
    if (depart === 'accueil' && !CALME) ouvrir(); else H.classList.remove('ouverture');
  }
  H.classList.add('pret');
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
