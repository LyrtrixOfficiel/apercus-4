/* Tapissiers, DA sobre et classique « L'Ouvrage » (famille tapissiers--atelier-classique, 05/12/2026).
   Script classique (sans module) : la page entière est écrite ici à partir de window.FICHE, elle s'ouvre aussi en file://.
   L'idée : le recueil de l'atelier, signé de son estampille ; l'étoffe coupée au cordeau à l'ouverture et d'une page à l'autre ;
   les mots du métier expliqués dans la marge ; la demande écrite comme la notice d'un catalogue d'antiquaire. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  if (FIXE) H.classList.add('fixe');

  /* ---------- petits outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mots(t) { return e(t).split(' ').map(function (m) { return '<span class="mot">' + m + '</span>'; }).join(' '); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var SPE = F.specialites || [];
  function a(k) { return SPE.indexOf(k) >= 0; }
  var FEM = F.sexe === 'F';
  var PRENOM = F.prenom || '';
  var NOM = F.nom || 'L’atelier';
  var VILLE = F.ville || '';
  var METIER = F.metier || 'Tapissier d’ameublement';
  var metierMin = METIER.charAt(0).toLowerCase() + METIER.slice(1);
  var MOB = F.mobile || '', FIXE_T = F.fixe || '', MAIL = F.mail || '';
  var TEL = MOB || FIXE_T;
  var telBrut = function (t) { return String(t || '').replace(/[^0-9+]/g, ''); };
  var PH = F.ph || {};
  var PRO = F.photosPro || [];
  var proPris = 0;
  function proSuivante() { return proPris < PRO.length ? PRO[proPris++] : null; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<span class="fl" aria-hidden="true">→</span>';

  /* une photo : celle du professionnel si on la donne (pro), sinon une photo d'illustration de _commun */
  function photo(cle, o) {
    o = o || {};
    var s, g, pro = false;
    if (o.pro) { pro = true; g = o.pro; s = o.pro.replace(/\.webp$/, '-800.webp'); }
    else if (cle) { g = '../_commun/photos/' + cle + '.webp'; s = '../_commun/photos/' + cle + '-800.webp'; }
    else return '';
    var img = '<img src="' + e(s) + '" srcset="' + e(s) + ' 800w, ' + e(g) + ' 1600w" sizes="(max-width: 600px) 266px, ' + (o.sizes || '(max-width: 1023px) 92vw, 46vw') + '" alt="' + e(o.alt || '') + '"' + (o.eager ? '' : ' loading="lazy"') + ' decoding="async">';
    return '<figure class="ph rv-p ' + (o.cls || '') + (o.px ? ' a-px' : '') + '"' + (o.style ? ' style="' + o.style + '"' : '') + '>' + (o.px ? '<div class="px">' + img + '</div>' : img) +
      (!pro && o.illus !== false ? '<span class="illus">photo d’illustration</span>' : '') + '</figure>';
  }
  function estampille(cls) {
    return '<span class="estampille rv-s ' + (cls || '') + '" aria-label="Estampille de l’atelier ' + e(NOM) + '"><span class="encre">' + e(NOM.toUpperCase()) + '</span><small class="encre">' + e((VILLE || 'atelier').toUpperCase()) + '</small></span>';
  }

  /* ---------- les mots du métier ---------- */
  var DEF = {
    'sangle': ['Sangle', 'Bande de jute très serrée, tendue en croisillon sous l’assise : la base de toute la garniture.'],
    'ceinture': ['Ceinture', 'Le cadre de bois de l’assise, sur lequel tout se fixe.'],
    'carcasse': ['Carcasse', 'Le bâti de bois du siège, mis à nu au dégarnissage.'],
    'guindage': ['Guindage', 'Les ressorts noués entre eux à la ficelle, d’un nœud à l’autre, pour qu’ils travaillent ensemble sans se coucher.'],
    'crin': ['Crin', 'Poil de crinière ou de queue de cheval, frisé puis cardé. Souple et aéré, il se recarde et se réemploie pendant des générations.'],
    'embourrure': ['Toile d’embourrure', 'Toile de jute qui emprisonne la première couche de crin.'],
    'piqure': ['Piqûre', 'Points traversants faits à la grande aiguille, qui serrent le crin et dessinent le bord du siège.'],
    'bourrelet': ['Bourrelet', 'Bord roulé de crin, cousu en piqûres, qui donne au siège ses arêtes et sa tenue.'],
    'toile-blanche': ['Mise en blanc', 'La toile de coton tendue sur la garniture : le siège a déjà sa forme définitive avant même l’étoffe.'],
    'ouate': ['Ouate', 'Fine nappe posée sous l’étoffe pour adoucir le toucher et retenir le crin.'],
    'semence': ['Semence', 'Petit clou de tapissier à tête plate qui fixe sangles, toiles et étoffe sur le bois.'],
    'droit-fil': ['Droit-fil', 'Le sens des fils de l’étoffe : bien respecté, il évite que le tissu ne vrille avec le temps.'],
    'galon': ['Galon', 'Petite bande tissée posée le long du bois pour cacher semences et agrafes.'],
    'clou-a-clou': ['Clou à clou', 'Clous décoratifs posés tête contre tête, en une ligne continue le long du bois.'],
    'passepoil': ['Passepoil', 'Cordon gainé d’étoffe glissé dans une couture pour en souligner le dessin.'],
    'cache-poussiere': ['Cache-poussière', 'Toile fine tendue sous l’assise, qui ferme le siège par en dessous.'],
    'capiton': ['Capiton', 'L’étoffe tirée en profondeur par des boutons, en losanges : le grand art des sièges Napoléon III.'],
    'martindale': ['Martindale', 'Le test de résistance au frottement d’une étoffe : plus le nombre de tours est grand, plus elle supporte l’usage.'],
    'lampas': ['Lampas', 'Étoffe tissée de deux trames, au motif en léger relief : le tissu des sièges d’apparat.']
  };
  // [[cle|mot affiché]] dans un texte devient un mot du métier
  function termes(t) { return t.replace(/\[\[([a-z-]+)\|([^\]]+)\]\]/g, function (m, k, mot) { return '<button type="button" class="terme" data-t="' + k + '" aria-label="' + e(mot) + ', voir la définition">' + mot + '</button>'; }); }
  function avecMarge(paras, extra) {
    var cles = [];
    paras.join(' ').replace(/\[\[([a-z-]+)\|/g, function (m, k) { if (cles.indexOf(k) < 0) cles.push(k); });
    return '<div class="texte-marge"><div class="corps">' + paras.map(function (p) { return '<p>' + termes(p) + '</p>'; }).join('') + (extra || '') + '</div>' +
      '<aside class="marge" aria-label="Les mots du métier">' + cles.map(function (k) { return '<span class="manchette" data-t="' + k + '"><b>' + DEF[k][0] + '</b>' + DEF[k][1] + '</span>'; }).join('') + '</aside></div>';
  }

  /* ---------- les sièges dessinés au trait (vue de face, gravure) ---------- */
  var PIEDS = {
    balustre: '<path d="M46 150h14v7c5 4 5 10 0 14c7 6 7 18 0 25c3 3 3 7 0 10v20h-14v-20c-3-3-3-7 0-10c-7-7-7-19 0-25c-5-4-5-10 0-14z"/>',
    cambre: '<path d="M46 150C40 156 36 164 40 174C44 186 50 196 48 208C46 216 40 220 42 226L54 226C54 220 52 214 55 206C58 192 58 178 62 160L62 150Z"/>',
    fusele: '<path d="M44 150h18v13h-18z"/><circle cx="53" cy="156.5" r="3.4"/><path d="M46 163h14l-3 57h-8z"/><path class="fin" d="M50.5 168l1 46M53 168v47M55.5 168l-1 46"/><path d="M48.5 220h9v6h-9z"/>',
    gaine: '<path d="M45 150h16v8h-16z"/><path d="M46 158h14l-2.5 60h-9z"/><path d="M47 218h12v8h-12z"/>',
    jarret: '<path d="M46 150h15c0 10-2 18-1 28c2 12 6 22 4 34c-1 6-4 10-4 14h-12c0-4 1-8 1-14c-1-12-4-22-4-34c0-10 1-18 1-28z"/>',
    roulettes: '<path d="M47 154h12v5c5 4 5 10 0 14v20c3 3 3 7 0 9h-12c-3-2-3-6 0-9v-20c-5-4-5-10 0-14z"/><circle cx="53" cy="210" r="6.5"/>',
    compas: '<path d="M57 146h7L41 226h-5z"/><path d="M36.5 221h6l-1.4 5h-5.2z"/>'
  };
  var ASSISES = {
    droite: '<path class="garn" d="M38 142C38 128 54 124 100 124C146 124 162 128 162 142Z"/><path class="bois" d="M36 142h128v10H36z"/>',
    chantournee: '<path class="garn" d="M38 142C38 126 56 122 100 122C144 122 162 126 162 142Z"/><path class="bois" d="M36 142h128v8c-16 1-26 5-36 10c-8-6-48-6-56 0c-10-5-20-9-36-10z"/><circle cx="100" cy="149" r="3"/>',
    aretes: '<path class="garn" d="M38 125h124v17H38z"/><path class="bois" d="M36 142h128v10H36z"/><path class="fin" d="M50 142v10M150 142v10"/>',
    frange: '<path class="garn" d="M32 128C32 121 60 118 100 118C140 118 168 121 168 128V154H32Z"/><path class="fin" d="M35 154v7M40 154v8M45 154v7M50 154v8M55 154v7M60 154v8M65 154v7M70 154v8M75 154v7M80 154v8M85 154v7M90 154v8M95 154v7M100 154v8M105 154v7M110 154v8M115 154v7M120 154v8M125 154v7M130 154v8M135 154v7M140 154v8M145 154v7M150 154v8M155 154v7M160 154v8M165 154v7"/>',
    coque: '<path class="garn" d="M44 130C44 123 156 123 156 130L154 142H46Z"/><path class="bois" d="M50 142h100v4H50z"/>'
  };
  var DOSSIERS = {
    haut: '<path class="bois" d="M50 18h100v106H50z"/><path class="garn" d="M57 26h86v92H57z"/><circle cx="53" cy="12" r="5"/><circle cx="147" cy="12" r="5"/>',
    violone: '<path class="bois" d="M60 124C50 92 48 54 70 34C82 24 92 26 100 18C108 26 118 24 130 34C152 54 150 92 140 124Z"/><path class="garn" d="M66 118C58 90 57 58 75 41C85 33 93 34 100 28C107 34 115 33 125 41C143 58 142 90 134 118Z"/><circle cx="100" cy="20" r="3.4"/>',
    medaillon: '<ellipse class="bois" cx="100" cy="70" rx="40" ry="50"/><ellipse class="garn" cx="100" cy="70" rx="33" ry="43"/><path d="M70 104L63 124M130 104L137 124"/><path class="fin" d="M100 20c-5-7-14-6-12 0c2 4 8 3 12 0c4 3 10 4 12 0c2-6-7-7-12 0"/>',
    renverse: '<path class="bois" d="M46 16h108v13H46z"/><path class="bois" d="M54 29h92v95H54z"/><path class="garn" d="M60 34h80v86H60z"/>',
    crosse: '<path class="bois" d="M56 124V42C56 26 72 18 100 18C128 18 144 26 144 42V124Z"/><path class="garn" d="M63 120V46C63 32 76 26 100 26C124 26 137 32 137 46V120Z"/><path class="fin" d="M58 32C72 20 128 20 142 32"/>',
    enveloppant: '<path class="garn" d="M32 128C28 92 38 52 100 46C162 52 172 92 168 128Z"/><path class="fin" d="M76 76L88 96M100 70L88 96M100 70L112 96M124 76L112 96M76 76L64 100M124 76L136 100M88 96L100 116M112 96L100 116"/><circle cx="76" cy="76" r="2.2"/><circle cx="100" cy="70" r="2.2"/><circle cx="124" cy="76" r="2.2"/><circle cx="88" cy="96" r="2.2"/><circle cx="112" cy="96" r="2.2"/>',
    coque: '<path class="garn" d="M52 126C46 92 50 52 66 36C84 26 116 26 134 36C150 52 154 92 148 126Z"/><path class="fin" d="M60 118C56 90 58 58 72 44"/>'
  };
  function traits(svg) { return svg.replace(/<(path|circle|ellipse)( class="(fin|garn|bois)")?/g, function (m, t, c, cl) { return '<' + t + ' pathLength="1" class="trait' + (cl === 'fin' ? ' fin' : cl ? ' ' + cl : '') + '"'; }); }
  function siege(d, as, p, ent, box) {
    var jambe = PIEDS[p];
    var corps = (DOSSIERS[d] || '') + (ASSISES[as] || '') + jambe + '<g transform="translate(200 0) scale(-1 1)">' + jambe + '</g>' + (ent ? '<path d="M60 202H140M100 202v-6"/>' : '');
    return '<svg viewBox="' + (box || '18 4 164 228') + '" aria-hidden="true" class="dessine">' + traits(corps) + '</svg>';
  }

  /* ---------- les époques ---------- */
  var STYLES = [
    { k: 'l13', nom: 'Louis XIII et Louis XIV', court: 'Louis XIII ou Louis XIV', dates: 'vers 1610 à 1715', d: 'haut', as: 'droite', p: 'balustre', ent: true,
      desc: 'à haut dossier droit, pieds tournés en balustre',
      reco: 'Dossier haut et droit, pieds tournés en balustre ou en chapelet, reliés par une entretoise en H ou en X.',
      garn: 'Garniture plate et ferme, clouée sur le bois, souvent à clous dorés, sans ressorts.', tissus: 'Tapisserie au point, velours, cuir, damas.' },
    { k: 'l15', nom: 'Régence et Louis XV', court: 'Louis XV', dates: 'vers 1715 à 1774', d: 'violone', as: 'chantournee', p: 'cambre',
      desc: 'à dossier violoné, pieds cambrés',
      reco: 'Tout est courbe : pieds cambrés sans entretoise, ceinture chantournée, dossier violoné, creusé en cabriolet ou plat à la reine.',
      garn: 'Garniture bombée en crin, aux bords arrondis : la courbe du bois commande celle de la garniture.', tissus: 'Soieries, lampas, damas, petits motifs fleuris.' },
    { k: 'l16', nom: 'Louis XVI', court: 'Louis XVI', dates: 'vers 1774 à 1792', d: 'medaillon', as: 'aretes', p: 'fusele',
      desc: 'à dossier en médaillon, pieds fuselés et cannelés',
      reco: 'Retour à la ligne droite : pieds fuselés et cannelés, dés de raccordement à rosace, dossier en médaillon ou carré.',
      garn: 'Garniture carrée aux arêtes nettes, bourrelets piqués, côtés droits : le travail le plus précis du tapissier.', tissus: 'Toile de Jouy, rayures, lampas, soie unie.' },
    { k: 'emp', nom: 'Directoire et Empire', court: 'Empire', dates: 'vers 1795 à 1815', d: 'renverse', as: 'aretes', p: 'gaine',
      desc: 'à dossier renversé, pieds en gaine',
      reco: 'Lignes droites et massives, acajou, dossier renversé, pieds avant en gaine ou en balustre, pieds arrière en sabre.',
      garn: 'Garniture à arêtes vives, plate et bien tendue.', tissus: 'Velours, soie unie, satin, motifs semés : palmettes, étoiles, abeilles.' },
    { k: 'res', nom: 'Restauration et Louis-Philippe', court: 'Restauration ou Louis-Philippe', dates: 'vers 1815 à 1848', d: 'crosse', as: 'droite', p: 'jarret',
      desc: 'à dossier en crosse, pieds en jarret',
      reco: 'Formes adoucies : dossier arrondi en crosse, pieds avant en jarret, bois clairs puis acajou.',
      garn: 'Garniture plus moelleuse ; les premiers ressorts apparaissent sous l’assise.', tissus: 'Velours, reps, damas, tissus unis.' },
    { k: 'n3', nom: 'Napoléon III', court: 'Napoléon III', dates: 'vers 1852 à 1870', d: 'enveloppant', as: 'frange', p: 'roulettes',
      desc: 'bas et enveloppant, petits pieds à roulettes',
      reco: 'Le règne du confort : crapauds, chauffeuses, sièges bas et enveloppants, petits pieds tournés à roulettes, bois noirci.',
      garn: 'Ressorts partout, capitons profonds : le bois disparaît sous l’étoffe.', tissus: 'Velours, et une passementerie abondante : franges, glands, torsades.' },
    { k: 'c50', nom: 'Années cinquante', court: 'années cinquante', dates: 'vers 1945 à 1965', d: 'coque', as: 'coque', p: 'compas',
      desc: 'en coque, pieds compas',
      reco: 'Pieds fins et écartés, en compas, bois clair ou métal, assises en coque, lignes légères.',
      garn: 'Mousse, sangles élastiques, garnitures fines et nettes.', tissus: 'Lainages, bouclette, tissus unis ou graphiques.' }
  ];
  var PAR = {}; STYLES.forEach(function (s) { PAR[s.k] = s; });
  var CHOIX_PIEDS = [['balustre', 'Tournés en balustre'], ['cambre', 'Cambrés'], ['fusele', 'Fuselés, cannelés'], ['gaine', 'Droits, en gaine'], ['jarret', 'En jarret'], ['roulettes', 'Courts, à roulettes'], ['compas', 'Fins, écartés']];
  var CHOIX_DOS = [['haut', 'Haut et droit'], ['violone', 'Violoné'], ['medaillon', 'En médaillon'], ['renverse', 'Carré, renversé'], ['crosse', 'Arrondi en crosse'], ['enveloppant', 'Bas, enveloppant'], ['coque', 'En coque']];

  /* ---------- les étoffes ---------- */
  var ETOFFES = {
    velours: { nom: 'Le velours', ph: PH.etoffes && PH.etoffes.velours, car: 'Profond, chaud, il prend la lumière et change de ton selon le sens du poil.', sieges: 'Bergères, crapauds, canapés, sièges Empire et Napoléon III.', savoir: 'Le sens du poil se respecte sur tout le siège ; un velours de coton résiste bien à l’usage.' },
    lin: { nom: 'Le lin', ph: PH.etoffes && PH.etoffes.lin, car: 'Mat et naturel, il se froisse un peu et vieillit avec charme.', sieges: 'Chaises, fauteuils Louis XVI, sièges de campagne, canapés.', savoir: 'Pour un siège, un lin épais ou mélangé : le lin seul se marque vite.' },
    damas: { nom: 'Damas et lampas', ph: PH.etoffes && PH.etoffes.damas, car: 'Le motif est tissé, pas imprimé : il joue entre le brillant et le mat.', sieges: 'Sièges Louis XV et Louis XVI, pièces de réception.', savoir: 'Le motif se centre sur le dossier et l’assise : il demande plus de métrage.' },
    soie: { nom: 'Les soieries', ph: PH.etoffes && PH.etoffes.soie, car: 'Satin, taffetas, soie unie : l’éclat des salons.', sieges: 'Sièges d’apparat, chaises peu servies, rideaux.', savoir: 'Fragile à la lumière et au frottement : à garder pour les pièces calmes.' },
    cuir: { nom: 'Le cuir', ph: PH.etoffes && PH.etoffes.cuir, car: 'Il se patine et traverse les décennies.', sieges: 'Fauteuils de bureau, clubs, chesterfields, chaises de salle à manger.', savoir: 'Un cuir pleine fleur se nourrit ; il se pose souvent à clous.' },
    bouclette: { nom: 'Bouclette et lainages', ph: PH.etoffes && PH.etoffes.bouclette, car: 'Doux, épais, très vivant au toucher.', sieges: 'Sièges des années cinquante, fauteuils contemporains, banquettes.', savoir: 'Les griffes s’y accrochent : à éviter avec un chat.' },
    imprimes: { nom: 'Toile de Jouy et imprimés', ph: PH.etoffes && PH.etoffes.imprimes, car: 'Coton imprimé de scènes ou de fleurs, frais et léger.', sieges: 'Chambres, chaises, cabriolets, têtes de lit.', savoir: 'Moins résistant qu’un tissage : pour un siège peu sollicité.' }
  };
  var ORDRE_ETOFFES = ['velours', 'lin', 'damas', 'soie', 'cuir', 'bouclette', 'imprimes'];
  var PIECES = [['salon', 'Le salon de tous les jours'], ['chambre', 'Une chambre, un bureau'], ['salle', 'La salle à manger'], ['apparat', 'Un salon d’apparat, peu servi']];
  var VIES = [['enfants', 'Des enfants'], ['animaux', 'Un chat, un chien'], ['soleil', 'Le plein soleil']];
  var SCORES = {
    salon: { velours: 3, lin: 2, cuir: 3, bouclette: 2, damas: 1, imprimes: 1, soie: 0 },
    chambre: { lin: 3, imprimes: 3, velours: 2, bouclette: 2, damas: 1, soie: 1, cuir: 0 },
    salle: { cuir: 3, velours: 2, lin: 2, damas: 2, imprimes: 1, soie: 1, bouclette: 0 },
    apparat: { soie: 3, damas: 3, velours: 2, imprimes: 1, lin: 1, cuir: 1, bouclette: 0 }
  };
  var MALUS = { enfants: { soie: -3, imprimes: -1, lin: -1, cuir: 1, velours: 1 }, animaux: { bouclette: -4, soie: -3, lin: -1, cuir: -1, damas: -1, velours: 1 }, soleil: { soie: -3, velours: -1, cuir: -1, lin: 1 } };
  var TOURS = { salon: 25000, chambre: 15000, salle: 20000, apparat: 10000 };

  /* ---------- les pages ---------- */
  var PAGES = [
    { id: 'atelier', nom: 'L’atelier', sous: 'Avant-propos et ouvrages' },
    { id: 'garniture', nom: 'La garniture', sous: 'De la carcasse à l’étoffe' },
    { id: 'styles', nom: 'Les styles', sous: 'De Louis XIII aux années cinquante' },
    { id: 'etoffes', nom: 'Les étoffes', sous: 'Choisir selon le siège et la pièce' },
    { id: 'notice', nom: 'Votre siège', sous: 'La notice, puis l’envoi' }
  ];
  function finChapitre(i) {
    var s = PAGES[(i + 1) % PAGES.length];
    return '<div class="cadre"><div class="fin-chap">' + estampille() + '<a class="suivant" href="#' + s.id + '"><span class="cap">' + (i + 1 < PAGES.length ? 'Chapitre suivant' : 'Retour au début') + '</span><span class="t"><em>' + e(s.nom) + '</em> ' + FL + '</span></a></div></div>';
  }
  function entete(cap, titre, chapo) {
    return '<header class="entete-sec"><span class="cap rv">' + cap + '</span><h2 class="rv-t">' + titre + '</h2>' + (chapo ? '<p class="chapo rv">' + chapo + '</p>' : '') + '<div class="cordeau-ligne rv-l"></div></header>';
  }

  // les ouvrages de l'accueil : vrais pour tout tapissier, puis ceux de la fiche
  var O = PH.ouvrages || {};
  var OUVRAGES = [
    { k: 'fauteuils', t: 'Fauteuils et <em>bergères</em>', p: 'Cabriolets, voltaires, crapauds, bergères : sangles, ressorts, crin, toile, étoffe, tout se reprend.', ph: O.fauteuils },
    { k: 'chaises', t: 'Les <em>chaises</em>', p: 'À la pièce ou par six pour la salle à manger, assises garnies, galettes, dossiers.', ph: O.chaises },
    { k: 'canapes', t: 'Canapés et <em>banquettes</em>', p: 'Les grandes pièces : carcasse revue, ressorts, garniture et coussins refaits à leur mesure.', ph: O.canapes }
  ];
  if (a('style')) OUVRAGES.push({ k: 'style', t: 'Les sièges <em>de style</em>', p: 'Louis XV, Louis XVI, Empire : une garniture fidèle à l’époque, dans les règles anciennes.', ph: O.style });
  if (a('cuir')) OUVRAGES.push({ k: 'cuir', t: 'Le <em>cuir</em>', p: 'Fauteuils clubs, chesterfields, chaises de bureau : le cuir tendu, capitonné, cloué.', ph: O.cuir });
  if (a('rideaux')) OUVRAGES.push({ k: 'rideaux', t: 'Rideaux et <em>tentures</em>', p: 'Rideaux, voilages, tentures murales, coussins : l’étoffe du siège, ailleurs dans la pièce.', ph: O.rideaux });
  if (a('tetes-de-lit')) OUVRAGES.push({ k: 'tetes', t: 'Têtes <em>de lit</em>', p: 'Têtes de lit garnies et capitonnées, à la mesure de la chambre.', ph: O.tetes });
  if (OUVRAGES.length < 5) OUVRAGES.push({ vide: true });

  function pageAtelier() {
    var proHeros = proSuivante();
    var lede = 'Réfection de fauteuils, chaises et canapés' + (a('style') ? ', sièges de style' : '') + ', en garniture traditionnelle au crin ou en mousse' +
      (a('rideaux') && a('tetes-de-lit') ? '. Rideaux, tentures et têtes de lit.' : a('rideaux') ? '. Rideaux et tentures.' : a('tetes-de-lit') ? '. Têtes de lit garnies.' : '.') +
      (a('cuir') ? ' Le cuir aussi.' : '');
    var noms = NOM.split(' ');
    var lignes = noms.length >= 3 ? [noms.slice(0, Math.ceil(noms.length / 2)).join(' '), noms.slice(Math.ceil(noms.length / 2)).join(' ')] : [NOM];
    if (noms.length === 2 && NOM.length > 14) lignes = noms;
    var h = '<section class="heros" aria-label="Accueil">' +
      '<div class="heros-txt"><span class="cap rv">' + e(METIER) + ' à ' + e(VILLE) + '</span>' +
      '<h1 class="rv-t">' + lignes.map(function (l) { return '<span class="ligne">' + mots(l) + '</span>'; }).join(' ') + '</h1>' +
      '<p class="chapo rv">' + e(lede) + '</p>' +
      '<div class="actions rv"><a class="bt plein" href="#notice">Décrire mon siège ' + FL + '</a>' + (TEL ? '<a class="bt" href="tel:' + telBrut(TEL) + '">' + e(TEL) + '</a>' : '') + '</div>' +
      estampille() + '</div>' +
      '<div class="heros-ph">' + photo(PH.heros, { pro: proHeros, eager: true, px: true, sizes: '(max-width: 1023px) 100vw, 55vw', alt: 'Un siège garni' }) +
      '<p class="cartel"><b>' + (proHeros ? 'L’atelier' : 'Planche') + '</b>' + (proHeros ? e(NOM) + ', ' + e(VILLE) : 'Un siège refait, garni et couvert') + '</p></div></section>';

    var propos = '<section class="sec cadre"><div class="propos">' +
      '<div class="gauche"><span class="cap rv">Avant-propos</span><p class="t rv-t" style="margin-top:22px">Un siège bien garni traverse <em>un siècle.</em></p>' +
      (PH.propos ? '<div style="margin-top:40px;max-width:420px">' + photo(PH.propos, { style: 'aspect-ratio:4/5', sizes: '(max-width: 1023px) 92vw, 22vw', alt: 'Les mains au travail' }) + '</div>' : '') + '</div>' +
      '<div class="droite rv">' + avecMarge([
        'Sous l’étoffe d’un fauteuil ancien se cache un véritable ouvrage : des [[sangle|sangles]] de jute tendues sur la [[ceinture|ceinture]], des ressorts noués à la ficelle, du [[crin|crin]] serré en [[bourrelet|bourrelets]], une [[toile-blanche|toile blanche]], et seulement alors le tissu que l’on voit.',
        'Quand l’assise s’affaisse, on ne jette pas. On dégarnit, on reprend ce qui doit l’être, on regarnit couche après couche, à l’ancienne ou en mousse si le siège le demande. Le bois a souvent déjà traversé deux siècles : il en traversera bien un troisième.'
      ], F.description ? '<blockquote class="citation"><q>' + e(F.description) + '</q><cite>' + (PRENOM ? e(PRENOM) + ', ' : '') + e(NOM) + '</cite></blockquote>' :
        '<div class="emplacement" style="margin-top:30px"><b>Ici, vos mots</b>Où vous avez appris le métier, ce que vous aimez refaire, les sièges qui vous ont marqué : quelques lignes, et l’avant-propos devient le vôtre.</div>') + '</div></div></section>';

    // trois photos du pro ou plus : elles passent avant tout, dans « L'atelier, en vrai », et ne reviennent pas plus bas
    var galerie = PRO.length >= 3;
    var ouv = '<section class="sec cadre">' + entete('Les ouvrages', 'Ce que l’on confie <em>à l’atelier</em>', 'Du petit fauteuil de chambre au canapé de famille, chaque siège est dégarni, repris et regarni selon ce qu’il est.') +
      '<div class="ouvrages">' + OUVRAGES.map(function (o, i) {
        var cls = 'ouvrage o' + (i + 1) + ' rv';
        if (o.vide) return '<div class="' + cls + '"><div class="emplacement" style="aspect-ratio:4/3;display:flex;flex-direction:column;justify-content:flex-end"><b>Ici, vos autres ouvrages</b>Rideaux, têtes de lit, cuir, sièges de style, tentures murales : ce que vous faites aussi, avec vos photos.</div></div>';
        var p = galerie ? null : proSuivante();
        return '<div class="' + cls + '">' + photo(o.ph, { pro: p, sizes: '(max-width: 1023px) 92vw, 34vw', alt: o.t.replace(/<[^>]+>/g, '') }) + '<h3>' + o.t + '</h3><p>' + o.p + '</p></div>';
      }).join('') + '</div></section>';

    var raisons = '<section class="sec cadre">' + entete('Refaire plutôt que racheter', 'Trois raisons <em>de garder son siège</em>', '') +
      '<div class="raisons">' +
      '<div class="raison rv"><p class="t">Un bois qui a <em>fait ses preuves</em></p><p>Hêtre, noyer, chêne, acajou : une carcasse ancienne bien revue est plus solide que la plupart des sièges neufs. Elle a séché pendant des décennies, elle ne bougera plus.</p></div>' +
      '<div class="raison rv"><p class="t">Une garniture <em>qui se reprend</em></p><p>Le crin se recarde, les sangles se remplacent, les ressorts se reguindent. Un siège garni à l’ancienne se refait, couche par couche, au lieu de finir à la déchetterie.</p></div>' +
      '<div class="raison rv"><p class="t">L’étoffe <em>que vous choisissez</em></p><p>Le siège de votre grand-mère, dans l’étoffe de votre salon d’aujourd’hui : la forme reste, l’allure change, et il trouve sa place.</p></div>' +
      '</div></section>';

    var vrai = '';
    if (galerie) {
      vrai = '<section class="sec cadre">' + entete('En images', 'L’atelier, <em>en vrai</em>', 'Quelques ouvrages sortis de l’atelier.') +
        '<div class="en-vrai">' + PRO.slice(proPris).map(function (p, i) { return photo(null, { pro: p, sizes: '(max-width: 1023px) 92vw, 30vw', alt: 'Ouvrage de l’atelier ' + (i + 1) }); }).join('') + '</div></section>';
    }

    var com = (F.communes || []).slice(0, 8);
    var ou = '<section class="sec cadre"><div class="propos"><div class="gauche"><span class="cap rv">Où trouver l’atelier</span><p class="t rv-t" style="margin-top:22px">' + mots('À ' + VILLE) + (F.dans ? ' <em>' + e(F.dans) + '</em>' : ' <em>et alentour</em>') + '</p></div>' +
      '<div class="droite rv"><p class="chapo">' + (com.length ? 'L’atelier travaille à ' + e(VILLE) + ' et autour : ' + com.map(e).join(', ') + '.' : 'L’atelier travaille à ' + e(VILLE) + ' et dans les communes voisines.') + '</p>' +
      '<div class="emplacement" style="margin-top:22px"><b>Ici, l’adresse de l’atelier</b>Le numéro de la rue, les jours où l’on peut passer déposer un siège, et le petit plan pour venir.</div>' +
      '<div class="actions" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:26px"><a class="bt plein" href="#notice">Décrire mon siège ' + FL + '</a>' + (TEL ? '<a class="bt" href="tel:' + telBrut(TEL) + '">Appeler</a>' : '') + '</div></div></div></section>';

    return h + propos + vrai + ouv + raisons + ou + finChapitre(0);
  }

  function planche() {
    var ressort = function (cx) {
      var s = '';
      for (var k = 0; k <= 8; k++) { var rx = 13 + 15 * Math.abs(k - 4) / 4; s += '<ellipse cx="' + cx + '" cy="' + (298 - k * 12.6) + '" rx="' + rx.toFixed(1) + '" ry="3.6"/>'; }
      return s;
    };
    return '<svg viewBox="0 0 700 410" role="img" aria-label="Coupe d’une assise garnie à l’ancienne : A carcasse, B sangles, C ressorts, D crin, E toile blanche, F étoffe, G finitions">' +
      '<defs><pattern id="pz-bois" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width=".9" opacity=".7"/></pattern>' +
      '<pattern id="pz-crin" width="22" height="12" patternUnits="userSpaceOnUse"><path d="M0 4q3-4 5.5 0t5.5 0t5.5 0t5.5 0M-5 10q3-4 5.5 0t5.5 0t5.5 0t5.5 0t5.5 0" fill="none" stroke="currentColor" stroke-width=".8" opacity=".75"/></pattern>' +
      '<pattern id="pz-jute" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h6M0 3h6" stroke="currentColor" stroke-width=".6" opacity=".6"/></pattern></defs>' +
      '<g class="cz cz-A" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="40" y="200" width="64" height="100" fill="url(#pz-bois)"/><rect x="536" y="200" width="64" height="100" fill="url(#pz-bois)"/>' +
      '<path d="M54 300v62q4 8 0 14q6 6 0 12M90 300v62q-4 8 0 14q-6 6 0 12M550 300v62q4 8 0 14q-6 6 0 12M586 300v62q-4 8 0 14q6 6 0 12"/><path d="M48 392q22-8 50 0M542 392q22-8 50 0" stroke-width=".9"/>' +
      '<path d="M586 352H648" stroke-width=".7"/><text class="cz-lettre" x="656" y="360" stroke="none">A</text></g>' +
      '<g class="cz cz-B" stroke="currentColor" stroke-width="1.2"><rect x="40" y="300" width="560" height="9" fill="url(#pz-jute)"/><path d="M570 305L648 318" fill="none" stroke-width=".7"/><text class="cz-lettre" x="656" y="326" stroke="none">B</text></g>' +
      '<g class="cz cz-C" fill="none" stroke="currentColor" stroke-width="1">' + ressort(190) + ressort(283) + ressort(376) + ressort(469) +
      '<path d="M104 206Q140 196 160 197L499 197Q520 196 536 206" stroke-width=".8" stroke-dasharray="5 3"/><path d="M496 240L648 262" stroke-width=".7"/><text class="cz-lettre" x="656" y="270" stroke="none">C</text></g>' +
      '<g class="cz cz-D" stroke="currentColor" stroke-width="1.1"><path d="M96 200C150 190 490 190 544 200C540 178 500 163 320 161C140 163 100 178 96 200Z" fill="url(#pz-crin)"/>' +
      '<circle cx="112" cy="190" r="15" fill="url(#pz-crin)"/><circle cx="528" cy="190" r="15" fill="url(#pz-crin)"/><path d="M104 180l14 20M110 178l12 20M518 200l14-20M524 202l12-20" stroke-width=".7" fill="none"/>' +
      '<path d="M512 176L648 214" fill="none" stroke-width=".7"/><text class="cz-lettre" x="656" y="222" stroke="none">D</text></g>' +
      '<g class="cz cz-E" fill="none" stroke="currentColor"><path d="M88 200C92 160 150 142 320 140C490 142 548 160 552 200" stroke-width="1.6"/><path d="M98 192C104 166 160 152 320 150C480 152 536 166 542 192" stroke-width=".7" stroke-dasharray="2 3"/>' +
      '<path d="M548 178L648 168" stroke-width=".7"/><text class="cz-lettre" x="656" y="176" stroke="none">E</text></g>' +
      '<g class="cz cz-F" fill="none" stroke="currentColor"><path d="M34 296V206C40 150 140 128 320 126C500 128 600 150 606 206V296" stroke-width="2.6"/>' +
      '<path d="M590 160L648 124" stroke-width=".7"/><text class="cz-lettre" x="656" y="132" stroke="none">F</text></g>' +
      '<g class="cz cz-G" stroke="currentColor"><circle cx="31" cy="284" r="5" fill="currentColor"/><circle cx="609" cy="284" r="5" fill="currentColor"/><rect x="28" y="290" width="7" height="10" fill="currentColor"/><rect x="605" y="290" width="7" height="10" fill="currentColor"/>' +
      '<path d="M34 316H606" stroke-width="1" stroke-dasharray="1 0" fill="none"/><path d="M614 290L648 290" stroke-width=".7" fill="none"/><text class="cz-lettre" x="656" y="298" stroke="none">G</text></g>' +
      '</svg>';
  }

  var GESTES = [
    { l: 'A', t: 'Le dégarnissage', p: ['On défait le siège jusqu’au bois, [[semence|semence]] après semence, en regardant ce que l’on trouve : l’ancienne garniture dit souvent l’âge du siège.', 'La [[carcasse|carcasse]] mise à nu est revue : assemblages recollés, chevilles reprises, [[ceinture|ceinture]] consolidée.'], r: 'le siège bouge, craque ou penche.' },
    { l: 'B', t: 'Le sanglage', p: ['Des [[sangle|sangles]] de jute sont tendues à la pince, croisées comme un tissage et clouées sous la ceinture.', 'C’est la fondation : qu’une sangle se détende, et toute l’assise s’affaisse.'], r: 'l’assise s’est creusée, on la sent céder par en dessous.' },
    { l: 'C', t: 'Le guindage', p: ['Les ressorts sont cousus sur les sangles, puis reliés à la ficelle, nœud après nœud : c’est le [[guindage|guindage]].', 'Bien guindés, ils travaillent ensemble et l’assise garde son galbe pendant des décennies.'], r: 'ça grince, un ressort se fait sentir.' },
    { l: 'D', t: 'La garniture en crin', p: ['Une toile forte couvre les ressorts. On y étale le [[crin|crin]] cardé, que l’on prend dans la [[embourrure|toile d’embourrure]].', 'Puis on serre le tout à la grande aiguille, en [[piqure|piqûres]], pour former les [[bourrelet|bourrelets]] : ces bords qui tiennent la forme.'], r: 'les bords s’arrondissent et s’effondrent.' },
    { l: 'E', t: 'La mise en blanc', p: ['Une seconde couche de crin, plus fine, puis la [[toile-blanche|toile blanche]] tendue au plus juste : le siège a déjà sa forme définitive.', 'Une nappe d’[[ouate|ouate]] viendra encore adoucir le toucher.'], r: 'le siège est inconfortable alors que l’étoffe semble bonne.' },
    { l: 'F', t: 'La couverture', p: ['L’étoffe est coupée au [[droit-fil|droit-fil]], son motif centré sur le dossier et l’assise.', 'Elle est tendue sans un pli, puis fixée à la semence ou à l’agrafe, au ras du bois.'], r: 'l’étoffe est usée, tachée ou passée.' },
    { l: 'G', t: 'Les finitions', p: ['Le [[galon|galon]], les clous posés [[clou-a-clou|clou à clou]] ou espacés, le [[passepoil|passepoil]], et sous l’assise le [[cache-poussiere|cache-poussière]].', 'C’est la signature d’un siège bien fini, celle que l’on regarde en dernier et que l’on remarque toujours.'], r: 'le galon se décolle, des clous manquent.' }
  ];

  function pageGarniture() {
    var gp = PH.gestes || [];
    var gestes = GESTES.map(function (g, i) {
      return '<article class="geste" data-l="' + g.l + '"><div class="rep rv"><i>' + g.l + '</i><span class="cap gris">' + (i === 0 ? 'Pour commencer' : i === GESTES.length - 1 ? 'Pour finir' : 'Ensuite') + '</span></div>' +
        '<h3 class="rv-t">' + mots(g.t) + '</h3><div class="rv">' + avecMarge(g.p, '<p class="remarque"><b>Vous le remarquez quand</b>' + g.r + '</p>') + '</div>' +
        (gp[i] ? photo(gp[i], { sizes: '(max-width: 1023px) 92vw, 36vw', alt: g.t }) : '') + '</article>';
    }).join('');
    var gloss = ['carcasse', 'ceinture', 'sangle', 'guindage', 'crin', 'embourrure', 'piqure', 'bourrelet', 'toile-blanche', 'ouate', 'semence', 'droit-fil', 'galon', 'clou-a-clou', 'passepoil', 'capiton', 'cache-poussiere', 'lampas', 'martindale'];
    return '<section class="sec cadre">' + entete('La garniture traditionnelle', 'De la carcasse nue <em>à l’étoffe tendue</em>', 'Sept étapes, et autant de couches que l’on ne voit plus une fois le siège fini. Les voici dans l’ordre où on les pose, avec les mots de l’atelier.') +
      '<div class="garni"><div class="garni-planche"><div class="colle"><div class="planche rv">' + planche() + '<p class="legende"><span><b>Planche</b> Coupe d’une assise garnie à l’ancienne</span><span>A à G : dans l’ordre des gestes</span></p></div></div></div>' +
      '<div class="garni-gestes">' + gestes + '</div></div></section>' +
      '<section class="sec cadre">' + entete('Traditionnelle ou mousse ?', 'Deux façons <em>de garnir</em>', 'La question que l’on pose le plus souvent à l’atelier. Il n’y a pas de mauvaise réponse : il y a le siège, son époque et l’usage qu’on en fait.') +
      '<div class="compare rv"><div class="ligne tete-l"><span></span><span class="t">À l’ancienne, <em>au crin</em></span><span class="t">Moderne, <em>en mousse</em></span></div>' +
      [['Ce que c’est', 'Sangles, ressorts guindés, crin, toile blanche, étoffe.', 'Une mousse taillée à la forme, sur sangles ou sur une base, sous une ouate.'],
        ['Le confort', 'Souple et vivant : il épouse le corps et garde le galbe de l’époque.', 'Net et régulier, plus ferme ou plus moelleux selon la densité.'],
        ['La durée', 'Des décennies ; le crin se recarde et se réemploie.', 'Une à deux décennies selon la densité, puis la mousse se tasse.'],
        ['Pour quels sièges', 'Sièges anciens et de style, pièces de famille.', 'Sièges contemporains, années cinquante, sièges du quotidien.'],
        ['Le temps d’atelier', 'Plus d’heures de travail, donc un devis plus élevé.', 'Plus rapide à poser, plus doux pour le budget.']].map(function (r) {
        return '<div class="ligne"><span class="cap">' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span></div>';
      }).join('') + '</div></section>' +
      '<section class="sec cadre">' + entete('Lexique', 'Les mots <em>de l’atelier</em>', 'Ceux que l’on entend au devis, rangés dans l’ordre où ils servent.') +
      '<dl class="glossaire rv">' + gloss.map(function (k) { return '<dt>' + DEF[k][0] + '</dt><dd>' + DEF[k][1] + '</dd>'; }).join('') + '</dl></section>' + finChapitre(1);
  }

  function pageStyles() {
    var pastP = CHOIX_PIEDS.map(function (c) { return '<button type="button" class="pastille" data-pieds="' + c[0] + '" aria-pressed="false">' + siege('', '', c[0], false, '24 140 152 92').replace('class="dessine"', '') + '<span>' + c[1] + '</span></button>'; }).join('');
    var pastD = CHOIX_DOS.map(function (c) { return '<button type="button" class="pastille" data-dos="' + c[0] + '" aria-pressed="false">' + '<svg viewBox="22 4 156 128" aria-hidden="true">' + traits(DOSSIERS[c[0]]) + '</svg><span>' + c[1] + '</span></button>'; }).join('');
    var frise = STYLES.map(function (s) {
      return '<article class="epoque rv" id="ep-' + s.k + '"><span class="dates">' + s.dates + '</span><div class="nom"><p class="t">' + e(s.nom).replace(/ et /, ' <em>et</em> ') + '</p></div>' +
        '<div class="fig">' + siege(s.d, s.as, s.p, s.ent) + '</div>' +
        '<div class="infos"><p><b>À reconnaître</b>' + s.reco + '</p><p><b>Sa garniture</b>' + s.garn + '</p><p><b>Ses étoffes</b>' + s.tissus + '</p></div></article>';
    }).join('');
    var ps = PH.styles || [];
    return '<section class="sec cadre">' + entete('Les styles', 'Chaque époque a <em>sa garniture</em>', 'Reconnaître le style d’un siège, c’est déjà savoir comment le refaire : bombé ou carré, crin ou ressorts, velours ou soierie.') +
      '<div class="composer"><div class="dessin"><div class="planche rv"><div id="dessin-siege"></div><p class="legende"><span><b>Votre siège</b> au trait</span><span id="dessin-nom"></span></p></div></div>' +
      '<div class="choix"><p class="t rv" style="font-size:clamp(30px,2.4vw,46px);margin-bottom:10px">De quel style est <em>votre siège ?</em></p><p class="gris rv" style="max-width:38em">Regardez ses pieds, puis son dossier, et choisissez ce qui s’en rapproche le plus. Le dessin se compose, l’époque se déduit.</p>' +
      '<div class="choix-groupe rv"><span class="cap">Ses pieds</span><div class="pastilles">' + pastP + '</div></div>' +
      '<div class="choix-groupe rv"><span class="cap">Son dossier</span><div class="pastilles">' + pastD + '</div></div>' +
      '<div class="verdict rv" aria-live="polite" id="verdict"></div></div></div></section>' +
      '<section class="sec cadre">' + entete('La frise des époques', 'Sept époques, <em>sept façons de garnir</em>', '') + '<div class="frise">' + frise + '</div></section>' +
      '<section class="sec cadre"><div class="maison">' + (ps[0] ? photo(ps[0], { cls: 'm1', px: true, sizes: '(max-width: 1023px) 58vw, 38vw', alt: 'Un siège de style' }) : '') + (ps[1] ? photo(ps[1], { cls: 'm2', sizes: '(max-width: 1023px) 36vw, 22vw', alt: 'Un siège de style' }) : '') +
      '<div class="txt rv"><p class="t">D’époque ou <em>de style</em></p><p>Beaucoup de sièges sont « de style » plutôt que « d’époque » : fabriqués plus tard, dans le goût d’un style ancien. Ils se garnissent de la même façon et avec les mêmes égards.</p><p class="gris">Seul le bois, ses assemblages et ses traces d’outils disent l’âge vrai : cela se voit à l’atelier, siège en main.</p></div></div></section>' + finChapitre(2);
  }

  function pageEtoffes() {
    var et = ORDRE_ETOFFES.map(function (k) {
      var x = ETOFFES[k];
      return '<article class="etoffe rv">' + photo(x.ph, { sizes: '(max-width: 1023px) 30vw, 14vw', alt: x.nom, illus: false }) + '<div class="nom"><p class="t">' + e(x.nom) + '</p></div>' +
        '<div class="col"><b>Son caractère</b>' + x.car + '</div><div class="col"><b>Sur quels sièges</b>' + x.sieges + '</div><div class="col"><b>À savoir</b>' + x.savoir + '</div></article>';
    }).join('');
    var pm = PH.maison || [];
    var maison;
    if (a('rideaux') || a('tetes-de-lit')) {
      maison = '<section class="sec cadre"><div class="maison">' + photo(pm[0], { cls: 'm1', px: true, sizes: '(max-width: 1023px) 58vw, 38vw', alt: 'Rideaux' }) + photo(pm[1], { cls: 'm2', sizes: '(max-width: 1023px) 36vw, 22vw', alt: 'Tête de lit' }) +
        '<div class="txt rv"><span class="cap">Ailleurs dans la maison</span><p class="t" style="margin-top:14px">Le même tissu, <em>sur les murs et aux fenêtres</em></p><p>' +
        (a('rideaux') ? 'Rideaux, voilages et tentures se coupent dans l’étoffe du siège ou dans sa voisine. ' : '') + (a('tetes-de-lit') ? 'Une tête de lit garnie reprend le velours d’une bergère, le lin d’une chaise. ' : '') +
        'La pièce entière se tient.</p></div></div></section>';
    } else {
      maison = '<section class="sec cadre"><div class="propos"><div class="gauche"><span class="cap rv">Ailleurs dans la maison</span><p class="t rv-t" style="margin-top:22px">Et <em>au-delà du siège ?</em></p></div><div class="droite rv"><div class="emplacement"><b>Ici, vos autres travaux</b>Rideaux, tentures murales, têtes de lit, coussins, stores : si l’atelier les fait aussi, ils prennent place ici, avec leurs photos.</div></div></div></section>';
    }
    return '<section class="sec cadre">' + entete('Les étoffes', 'Choisir <em>l’étoffe</em>', 'Une belle étoffe mal choisie s’use en quelques années. La bonne dépend du siège, de la pièce et de la vie que l’on y mène.') +
      '<div class="piece"><div class="q"><p class="t rv" style="font-size:clamp(30px,2.4vw,46px)">L’étoffe <em>selon la pièce</em></p><p class="gris rv" style="margin:12px 0 26px">Dites où vivra le siège, et avec qui : voici les familles d’étoffes qui lui iront le mieux.</p>' +
      '<div class="choix-groupe rv"><span class="cap">Où vivra le siège</span><div class="boutons-ligne" id="q-piece">' + PIECES.map(function (p, i) { return '<button type="button" class="choix-l" data-piece="' + p[0] + '" aria-pressed="' + (i === 0) + '">' + p[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="choix-groupe rv"><span class="cap">Avec qui, avec quoi</span><div class="boutons-ligne" id="q-vie">' + VIES.map(function (p) { return '<button type="button" class="choix-l" data-vie="' + p[0] + '" aria-pressed="false">' + p[1] + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="r rv"><div class="reco" id="reco" aria-live="polite"></div><div class="jauge"><span id="jauge-txt"></span></div><div class="jauge"><span class="cap gris" style="font-size:10.5px">Résistance</span><div class="barre"><i id="jauge-barre" style="width:50%"></i></div></div></div></div></section>' +
      '<section class="sec cadre">' + entete('Le nuancier', 'Sept familles <em>d’étoffes</em>', 'Chacune a ses sièges et ses pièces. Les éditeurs en proposent des centaines de coloris : on les regarde ensemble, échantillons en main.') + '<div class="etoffes">' + et + '</div></section>' +
      '<section class="sec cadre"><div class="metrage"><div class="g"><span class="cap rv">Le métrage</span><p class="t rv-t" style="font-size:clamp(34px,3vw,60px);margin-top:20px">Combien <em>de mètres ?</em></p><p class="gris rv" style="margin-top:18px">À titre indicatif, pour une étoffe unie en 140 cm de large. Un motif à raccorder ou un velours à sens demande davantage : le métrage exact se donne au devis.</p>' +
      (PH.metrage ? '<div style="margin-top:30px;max-width:460px">' + photo(PH.metrage, { style: 'aspect-ratio:3/2', sizes: '(max-width: 1023px) 92vw, 28vw', alt: 'Des rouleaux d’étoffe' }) + '</div>' : '') + '</div>' +
      '<div class="d"><div class="metres rv"><div><span>Une chaise, assise seule</span><em>environ 0,6 m</em></div><div><span>Une chaise, assise et dossier</span><em>environ 1 m</em></div><div><span>Un cabriolet</span><em>environ 1,5 à 2 m</em></div><div><span>Une bergère</span><em>environ 3 à 4 m</em></div><div><span>Un crapaud</span><em>environ 4 à 5 m</em></div><div><span>Un canapé deux places</span><em>environ 7 à 9 m</em></div><div><span>Un canapé trois places</span><em>environ 10 à 12 m</em></div></div>' +
      '<p class="gris rv" style="margin-top:20px;font-size:15.5px">Vous avez déjà une étoffe, de famille ou chinée ? Montrez-la : on regarde ensemble si elle convient au siège et à l’usage.</p></div></div></section>' +
      maison + finChapitre(3);
  }

  /* la notice : la demande écrite comme dans un catalogue d'antiquaire */
  var TYPES = [['fauteuil', 'Fauteuil', 'FAUTEUIL', 'FAUTEUILS'], ['bergere', 'Bergère', 'BERGÈRE', 'BERGÈRES'], ['chaise', 'Chaise', 'CHAISE', 'CHAISES'], ['canape', 'Canapé', 'CANAPÉ', 'CANAPÉS'], ['banquette', 'Banquette', 'BANQUETTE', 'BANQUETTES'], ['tete', 'Tête de lit', 'TÊTE DE LIT', 'TÊTES DE LIT'], ['autre', 'Autre siège', 'SIÈGE', 'SIÈGES']];
  var NOMBRES = [['1', 'Un seul'], ['2', 'Une paire'], ['4', 'Une suite']];
  var EPOQUES = [['', 'Je ne sais pas']].concat(STYLES.map(function (s) { return [s.k, s.court.charAt(0).toUpperCase() + s.court.slice(1)]; })).concat([['moderne', 'Récent']]);
  var ETATS = [['creuse', 'L’assise s’est creusée', 'l’assise s’est creusée'], ['grince', 'Ça grince, un ressort pique', 'il grince et un ressort se fait sentir'], ['tissu', 'L’étoffe est usée', 'l’étoffe est usée ou tachée'], ['bois', 'Le bois bouge', 'le bois bouge'], ['tout', 'Tout est à refaire', 'tout est à reprendre']];
  var GARNS = [['trad', 'Traditionnelle, au crin', 'garniture traditionnelle au crin'], ['mousse', 'En mousse', 'garniture en mousse'], ['conseil', 'Conseillez-moi', 'garniture à conseiller']];
  var ETOFS = [['conseil', 'À choisir avec vous', 'étoffe à choisir avec l’atelier'], ['mien', 'J’ai mon tissu', 'étoffe fournie']].concat(ORDRE_ETOFFES.map(function (k) { return [k, ETOFFES[k].nom.replace(/^(Le |La |Les |L’)/, '').replace(/^./, function (c) { return c.toUpperCase(); }), 'étoffe souhaitée : ' + ETOFFES[k].nom.replace(/^(Le |La |Les |L’)/, '').toLowerCase()]; }));

  function boutons(nom, liste, multi, sel) {
    return '<div class="boutons-ligne" data-champ="' + nom + '"' + (multi ? ' data-multi="1"' : '') + '>' + liste.map(function (c) { return '<button type="button" class="choix-l" data-v="' + c[0] + '" aria-pressed="' + (c[0] === sel) + '">' + c[1] + '</button>'; }).join('') + '</div>';
  }
  function pageNotice() {
    var envoi = (MOB ? '<a class="bt plein" id="par-sms" href="#">Envoyer par SMS ' + FL + '</a>' : '') + (MAIL ? '<a class="bt" id="par-mail" href="#">Par mail</a>' : '') + (TEL ? '<a class="bt" href="tel:' + telBrut(TEL) + '">Appeler</a>' : '');
    if (!MOB && !MAIL && !TEL) envoi = '<div class="emplacement"><b>Ici, votre numéro et votre adresse mail</b>Pour que la notice parte d’un geste vers l’atelier.</div>';
    var com = (F.communes || []).slice(0, 8);
    var reseaux = (F.facebook ? '<p><a href="' + e(F.facebook) + '" rel="noopener">Facebook</a></p>' : '') + (F.instagram ? '<p><a href="' + e(F.instagram) + '" rel="noopener">Instagram</a></p>' : '');
    return '<section class="sec cadre">' + entete('La demande', 'Une notice <em>d’antiquaire</em>', 'Décrivez votre siège comme le ferait un antiquaire : la notice s’écrit à mesure, puis part par SMS ou par mail depuis votre téléphone. Ajoutez-y une photo, de face et de dessous si possible.') +
      '<div class="notice-grille"><form class="formulaire" id="form-notice" onsubmit="return false">' +
      '<div class="champ rv"><span class="cap">Le siège</span>' + boutons('type', TYPES.map(function (t) { return [t[0], t[1]]; }), false, 'fauteuil') + '</div>' +
      '<div class="champ rv"><span class="cap">Combien</span>' + boutons('nombre', NOMBRES, false, '1') + '</div>' +
      '<div class="champ rv"><span class="cap">Son époque</span>' + boutons('epoque', EPOQUES, false, '') + '<p class="gris" style="font-size:14.5px;margin:10px 0 0">Un doute ? <a href="#styles">Reconnaître son style</a> au chapitre des styles.</p></div>' +
      '<div class="champ rv"><span class="cap">Son état</span>' + boutons('etat', ETATS, true, '') + '</div>' +
      '<div class="champ rv"><span class="cap">La garniture</span>' + boutons('garn', GARNS, false, 'conseil') + '</div>' +
      '<div class="champ rv"><span class="cap">L’étoffe</span>' + boutons('etoffe', ETOFS, false, 'conseil') + '</div>' +
      '<div class="deux rv"><div class="champ"><label class="cap" for="n-prenom">Votre prénom</label><input type="text" id="n-prenom" autocomplete="given-name" maxlength="40"></div><div class="champ"><label class="cap" for="n-commune">Votre commune</label><input type="text" id="n-commune" autocomplete="address-level2" maxlength="60"></div></div>' +
      '<div class="champ rv"><label class="coche"><input type="checkbox" id="n-photo" checked> Je joins une photo au message</label></div>' +
      '</form><div class="notice-col"><div class="notice rv" id="notice-carte"><div class="entete-n"><b>Notice</b><span>pour ' + e(NOM) + '</span></div><div class="notice-texte" id="notice-texte"></div>' +
      '<div class="pied-n"><small>Rien ne part tout seul : votre téléphone ouvre le message déjà écrit, vous le relisez, vous l’envoyez.</small>' + estampille().replace(' rv-s', '') + '</div></div>' +
      '<div class="envoi">' + envoi + '</div></div></div></section>' +
      '<section class="sec cadre">' + entete('En pratique', 'Comment <em>cela se passe</em>', '') + '<div class="pratique">' +
      '<div class="prat rv"><p class="t">Le premier avis</p><div><p>Une photo du siège, de face, de profil et de dessous, suffit souvent pour une première idée de ce qu’il y a à refaire.</p></div></div>' +
      '<div class="prat rv"><p class="t">Le devis</p><div><p>Il se fait le siège sous les yeux : l’état de la carcasse et de la garniture ne se devine pas toujours de l’extérieur.</p><div class="emplacement"><b>Ici, vos tarifs</b>Des prix de départ par type de siège, ou simplement « sur devis » : comme vous préférez.</div></div></div>' +
      '<div class="prat rv"><p class="t">Les délais</p><div><div class="emplacement"><b>Ici, vos délais</b>Le temps habituel entre le dépôt et la livraison, et la saison où l’atelier est le plus chargé.</div></div></div>' +
      '<div class="prat rv"><p class="t">L’atelier</p><div><p>' + e(VILLE) + (F.dans ? ', ' + e(F.dans) : '') + '.' + (com.length ? ' Autour : ' + com.map(e).join(', ') + '.' : '') + '</p><div class="emplacement"><b>Ici, l’adresse et les horaires</b>Pour passer déposer un siège ou choisir une étoffe.</div></div></div>' +
      '<div class="prat rv"><p class="t">Joindre l’atelier</p><div>' + (MOB ? '<p><a href="tel:' + telBrut(MOB) + '">' + e(MOB) + '</a></p>' : '') + (FIXE_T ? '<p><a href="tel:' + telBrut(FIXE_T) + '">' + e(FIXE_T) + '</a></p>' : '') + (MAIL ? '<p><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></p>' : '') + reseaux +
      (!TEL && !MAIL ? '<div class="emplacement"><b>Ici, votre téléphone et votre mail</b></div>' : '') + '</div></div>' +
      '</div></section>' + finChapitre(4);
  }

  function pied() {
    var credits = (F.credits || []).join(', ');
    return '<footer class="pied"><div class="grille">' + estampille('grande') +
      '<div class="bloc large"><span class="cap">Sous l’assise</span>' + e(NOM) + ', ' + e(metierMin) + ' à ' + e(VILLE) + '.<p class="phrase">L’ouvrage se signe dessous, là où personne ne regarde.</p></div>' +
      '<div class="bloc"><span class="cap">Chapitres</span>' + PAGES.map(function (p) { return '<a href="#' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</div>' +
      '<div class="bloc"><span class="cap">Joindre</span>' + (MOB ? '<a href="tel:' + telBrut(MOB) + '">' + e(MOB) + '</a>' : '') + (FIXE_T ? '<a href="tel:' + telBrut(FIXE_T) + '">' + e(FIXE_T) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') + '<a href="#notice">Décrire mon siège</a></div>' +
      '</div><div class="bas"><p>Ce site peut avoir autant de pages que l’on veut. Par exemple : les tentures murales, la literie et les têtes de lit, une page pour les antiquaires et les décorateurs, l’atelier en images, les stages d’initiation.</p>' +
      '<p>Photos d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + e(credits) + ' (Pexels)' : '') + '.</p>' +
      '<a class="kz" href="https://kazura.fr" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div>' +
      '<p class="reponse">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>';
  }

  /* ---------- écriture de la page ---------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var voile = function (id, haut, bas, extra) {
    return '<div class="etoffe-voile" id="' + id + '" aria-hidden="true"><div class="moitie haut">' + haut + '</div><div class="moitie bas">' + bas + '</div>' +
      '<svg class="cordeau" viewBox="0 0 1000 40" preserveAspectRatio="none"><path pathLength="1" d="M0 20 Q 500 20 1000 20"/></svg>' + (extra || '') + '</div>';
  };
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture')) H.classList.add('ouv-tient');
  var html =
    (H.classList.contains('ouverture') ? voile('ouv', '<p class="titre-p"></p>', '<p class="sous-p"></p>') : '') +
    voile('passage', '<p class="titre-p"></p>', '<p class="sous-p"></p>') +
    '<nav class="etoffe-voile" id="sommaire" aria-label="Sommaire" aria-hidden="true"><div class="moitie haut"><span class="cap" style="color:inherit;opacity:.7;margin-bottom:6px">Sommaire</span>' +
    PAGES.slice(0, 2).map(function (p) { return '<a href="#' + p.id + '"><b>' + e(p.nom) + '</b><small>' + e(p.sous) + '</small></a>'; }).join('') + '</div><div class="moitie bas">' +
    PAGES.slice(2).map(function (p) { return '<a href="#' + p.id + '"><b>' + e(p.nom) + '</b><small>' + e(p.sous) + '</small></a>'; }).join('') +
    (TEL ? '<a href="tel:' + telBrut(TEL) + '" style="border:0"><small>Appeler</small><small>' + e(TEL) + '</small></a>' : '') + '</div>' +
    '<svg class="cordeau" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 20 Q 500 20 1000 20"/></svg>' +
    '<button type="button" class="passer fermer">Fermer</button></nav>' +
    '<div class="apercu"><span>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span><a class="kz" href="https://kazura.fr" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete"><div class="tete-in"><a class="marque" href="#atelier"><b>' + e(NOM) + '</b><small>' + e(METIER) + ', ' + e(VILLE) + '</small></a>' +
    '<nav class="nav" aria-label="Chapitres">' + nav + '</nav><a class="bt plein" href="#notice">Décrire mon siège</a><button type="button" class="bt ouvrir-menu" aria-expanded="false" aria-controls="sommaire">Sommaire</button></div></header>' +
    '<main>' +
    '<div class="page" id="p-atelier">' + pageAtelier() + '</div>' +
    '<div class="page" id="p-garniture">' + pageGarniture() + '</div>' +
    '<div class="page" id="p-styles">' + pageStyles() + '</div>' +
    '<div class="page" id="p-etoffes">' + pageEtoffes() + '</div>' +
    '<div class="page" id="p-notice">' + pageNotice() + '</div>' +
    '</main>' + pied();
  document.body.insertAdjacentHTML('afterbegin', html);
  // 10/12 : espaces insécables avant ? ! : ; et dans les guillemets (jamais de signe seul en début de ligne)
  function insecables(racine) {
    var w = document.createTreeWalker(racine || document.body, NodeFilter.SHOW_TEXT, null), t;
    while ((t = w.nextNode())) {
      if (/^(SCRIPT|STYLE)$/.test(t.parentNode.nodeName)) continue;
      var v = t.nodeValue, n = v.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ');
      if (n !== v) t.nodeValue = n;
    }
  }
  insecables();
  // le titre se découvre dans une enveloppe : l'observateur regarde le titre, jamais la partie rognée
  $$('.rv-t').forEach(function (el) { el.innerHTML = '<span class="rv-in">' + el.innerHTML + '</span>'; });

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------- apparitions ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 }) : null;
  $$('.rv, .rv-t, .rv-l, .rv-p, .rv-s, .epoque .fig, .planche').forEach(function (el) {
    if (!io || CALME || FIXE) el.classList.add('vu'); else io.observe(el);
  });

  /* ---------- légère parallaxe des grandes photos (positions lues au redimensionnement seulement) ---------- */
  var PX = [], vh = innerHeight;
  function mesurer() {
    vh = innerHeight;
    PX = $$('.page.active .a-px').map(function (f) { var r = f.getBoundingClientRect(); return { el: f.querySelector('.px'), top: r.top + scrollY, h: r.height }; });
    bouger(scrollY);
  }
  function bouger(y) {
    if (CALME || FIXE) return;
    for (var i = 0; i < PX.length; i++) {
      var p = PX[i]; if (p.top + p.h < y - 100 || p.top > y + vh + 100) continue;
      var d = (y + vh / 2 - (p.top + p.h / 2)) / (vh + p.h);
      p.el.style.transform = 'translate3d(0,' + (d * -9).toFixed(2) + '%,0)';
    }
  }
  if (lenis) lenis.on('scroll', function (l) { bouger(l.scroll); }); else addEventListener('scroll', function () { bouger(scrollY); }, { passive: true });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(mesurer, 150); });
  addEventListener('load', mesurer);

  /* ---------- le cordeau qui claque ---------- */
  function claquer(svg) {
    var path = svg && svg.querySelector('path');
    if (CALME || !path) return;
    var t0 = performance.now();
    (function f(t) {
      var k = t - t0, amp = 9 * Math.exp(-k / 140) * Math.sin(k / 24);
      path.setAttribute('d', 'M0 20 Q 500 ' + (20 + amp).toFixed(2) + ' 1000 20');
      if (k < 520) requestAnimationFrame(f); else path.setAttribute('d', 'M0 20 Q 500 20 1000 20');
    })(t0);
  }

  /* ---------- les pages et le passage (l'étoffe se referme, le cordeau claque, elle s'ouvre sur la page) ---------- */
  var courante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.id === 'p-' + id); });
    $$('.nav a').forEach(function (a) { if (a.dataset.page === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id;
    var p = PAGES.filter(function (x) { return x.id === id; })[0];
    document.title = (p && id !== 'atelier' ? p.nom + ', ' : '') + (F.titre || NOM);
    enHaut();
    if (lenis) lenis.resize();
    requestAnimationFrame(mesurer);
  }
  function aller(id, sansVoile) {
    if (!document.getElementById('p-' + id) || enCours) return;
    if (id === courante) { if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (sansVoile || CALME) { montrer(id); return; }
    var v = $('#passage'), p = PAGES.filter(function (x) { return x.id === id; })[0];
    $('.titre-p', v).textContent = p.nom; $('.sous-p', v).textContent = p.sous;
    enCours = true; if (lenis) lenis.stop();
    v.classList.add('ferme');
    setTimeout(function () { montrer(id); v.classList.add('trace'); }, 600);
    setTimeout(function () { claquer($('.cordeau', v)); }, 1000);
    setTimeout(function () { v.classList.remove('ferme'); }, 1180);
    setTimeout(function () { v.classList.remove('trace'); enCours = false; if (lenis) lenis.start(); }, 2050);
  }
  document.addEventListener('click', function (ev) {
    var lien = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!lien) return;
    var id = lien.getAttribute('href').slice(1);
    if (!document.getElementById('p-' + id)) return;
    ev.preventDefault();
    fermerSommaire();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });
  addEventListener('popstate', function () { aller((location.hash || '#atelier').slice(1)); });
  var depart = (location.hash || '#atelier').slice(1);
  montrer(document.getElementById('p-' + depart) ? depart : 'atelier');

  /* ---------- le sommaire du téléphone ---------- */
  var som = $('#sommaire'), btSom = $('.ouvrir-menu');
  function fermerSommaire() { if (!som.classList.contains('ouvert')) return; som.classList.remove('ouvert'); som.setAttribute('aria-hidden', 'true'); btSom.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btSom.addEventListener('click', function () {
    som.classList.add('ouvert'); som.setAttribute('aria-hidden', 'false'); btSom.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    setTimeout(function () { claquer($('.cordeau', som)); }, 380);
  });
  $('.fermer', som).addEventListener('click', fermerSommaire);
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerSommaire(); });

  /* ---------- les mots du métier : la manchette s'allume, ou la définition s'ouvre au téléphone ---------- */
  document.addEventListener('mouseover', function (ev) { var t = ev.target.closest && ev.target.closest('.terme'); if (t) allumer(t, true); });
  document.addEventListener('mouseout', function (ev) { var t = ev.target.closest && ev.target.closest('.terme'); if (t) allumer(t, false); });
  document.addEventListener('focusin', function (ev) { if (ev.target.classList && ev.target.classList.contains('terme')) allumer(ev.target, true); });
  document.addEventListener('focusout', function (ev) { if (ev.target.classList && ev.target.classList.contains('terme')) allumer(ev.target, false); });
  function allumer(t, oui) {
    var bloc = t.closest('.texte-marge'); if (!bloc) return;
    t.classList.toggle('allume', oui);
    $$('.manchette[data-t="' + t.dataset.t + '"]', bloc).forEach(function (m) { m.classList.toggle('allume', oui); });
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('.terme'); if (!t) return;
    var p = t.closest('p'); var d = p.nextElementSibling;
    if (!d || !d.classList.contains('def-ouverte')) { d = document.createElement('div'); d.className = 'def-ouverte'; d.hidden = true; p.parentNode.insertBefore(d, p.nextSibling); }
    var k = t.dataset.t;
    if (!d.hidden && d.dataset.t === k) { d.hidden = true; return; }
    d.dataset.t = k; d.innerHTML = '<b>' + DEF[k][0] + '</b>' + DEF[k][1]; insecables(d); d.hidden = false;
    if (lenis) lenis.resize();
  });

  /* ---------- la planche suit la lecture des gestes ---------- */
  var pl = $('#p-garniture .planche');
  if (pl && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        pl.classList.add('suit');
        $$('.cz', pl).forEach(function (c) { c.classList.toggle('on', c.classList.contains('cz-' + x.target.dataset.l)); });
      });
    }, { rootMargin: '-38% 0px -52% 0px' });
    $$('.geste').forEach(function (g) { io2.observe(g); });
  }

  /* ---------- reconnaître son siège ---------- */
  var choixP = 'cambre', choixD = 'violone', styleTrouve = null;
  function deduire() {
    var sp = STYLES.filter(function (s) { return s.p === choixP; })[0], sd = STYLES.filter(function (s) { return s.d === choixD; })[0];
    var v = $('#verdict'), titre, dates, texte, cle;
    if (sp === sd) { cle = sp.k; titre = sp.nom; dates = sp.dates; texte = sp.garn + ' Ses étoffes : ' + sp.tissus.charAt(0).toLowerCase() + sp.tissus.slice(1); }
    else if ((sp.k === 'l15' && sd.k === 'l16') || (sp.k === 'l16' && sd.k === 'l15')) { cle = sp.k === 'l16' ? 'l16' : 'l15'; titre = 'Transition'; dates = 'vers 1760 à 1775'; texte = 'Des courbes Louis XV et des lignes Louis XVI sur le même siège : c’est le style Transition, entre les deux règnes. Sa garniture hésite elle aussi, entre bombé et carré.'; }
    else { cle = sp.k; titre = 'Plutôt ' + sp.court; dates = sp.dates; texte = 'Les pieds disent souvent l’époque ; le dossier rappelle plutôt le style ' + sd.court + '. Un siège de transition, ou « dans le goût de » : cela se confirme à l’atelier, siège en main.'; }
    styleTrouve = cle;
    v.innerHTML = '<p class="t">' + e(titre) + '</p><span class="dates">' + dates + '</span><p>' + texte + '</p><a class="bt plein" href="#notice" id="vers-notice">Le noter dans ma notice ' + FL + '</a>';
    $('#dessin-siege').innerHTML = siege(choixD, sp.as, choixP, sp.ent, '18 4 164 230');
    var svg = $('#dessin-siege svg'); svg.classList.add('vu');
    $('#dessin-nom').textContent = titre;
    $$('.epoque').forEach(function (x) { x.classList.toggle('choisie', x.id === 'ep-' + cle); });
    $$('[data-pieds]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pieds === choixP); });
    $$('[data-dos]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.dos === choixD); });
    $('#vers-notice').addEventListener('click', function () { choisir('epoque', cle); });
    insecables(v);
  }
  $$('[data-pieds]').forEach(function (b) { b.addEventListener('click', function () { choixP = b.dataset.pieds; deduire(); }); });
  $$('[data-dos]').forEach(function (b) { b.addEventListener('click', function () { choixD = b.dataset.dos; deduire(); }); });
  deduire();

  /* ---------- l'étoffe selon la pièce ---------- */
  var piece = 'salon', vies = {};
  function conseiller() {
    var sc = {};
    ORDRE_ETOFFES.forEach(function (k) { sc[k] = SCORES[piece][k] || 0; Object.keys(vies).forEach(function (v) { if (vies[v]) sc[k] += (MALUS[v][k] || 0); }); });
    var top = ORDRE_ETOFFES.slice().sort(function (x, y) { return sc[y] - sc[x]; }).slice(0, 3);
    $('#reco').innerHTML = top.map(function (k) { var x = ETOFFES[k]; return '<div class="reco-l">' + photo(x.ph, { sizes: '120px', alt: x.nom, illus: false }).replace(' rv-p', '') + '<div><p class="t">' + e(x.nom) + '</p><p>' + x.car + ' ' + x.savoir + '</p></div></div>'; }).join('');
    var n = TOURS[piece] + ((vies.enfants || vies.animaux) ? 10000 : 0);
    $('#jauge-txt').innerHTML = 'Visez une étoffe d’au moins <b>' + n.toLocaleString('fr-FR') + ' tours</b> au test ' + termes('[[martindale|Martindale]]') + ', indiqué par l’éditeur du tissu.';
    $('#jauge-barre').style.width = Math.min(100, n / 400) + '%';
    insecables($('#reco')); insecables($('#jauge-txt'));
  }
  $$('#q-piece .choix-l').forEach(function (b) { b.addEventListener('click', function () { piece = b.dataset.piece; $$('#q-piece .choix-l').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); conseiller(); }); });
  $$('#q-vie .choix-l').forEach(function (b) { b.addEventListener('click', function () { vies[b.dataset.vie] = !vies[b.dataset.vie]; b.setAttribute('aria-pressed', !!vies[b.dataset.vie]); conseiller(); }); });
  conseiller();
  // au téléphone, la définition du Martindale s'ouvre sous la jauge
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('#jauge-txt .terme'); if (!t) return;
    var d = $('#jauge-def');
    if (!d) { d = document.createElement('div'); d.id = 'jauge-def'; d.className = 'def-ouverte'; d.style.display = 'block'; d.style.marginTop = '10px'; $('#jauge-txt').parentNode.appendChild(d); d.innerHTML = '<b>Martindale</b>' + DEF.martindale[1]; }
    else d.remove();
  });

  /* ---------- la notice ---------- */
  var N = { type: 'fauteuil', nombre: '1', epoque: '', etat: [], garn: 'conseil', etoffe: 'conseil' };
  var avant = '';
  function choisir(champ, v) {
    if (champ === 'etat') { var i = N.etat.indexOf(v); if (v === 'tout') N.etat = i >= 0 ? [] : ['tout']; else { N.etat = N.etat.filter(function (x) { return x !== 'tout'; }); if (i >= 0) N.etat.splice(i, 1); else N.etat.push(v); } }
    else N[champ] = v;
    $$('[data-champ="' + champ + '"] .choix-l').forEach(function (b) { b.setAttribute('aria-pressed', champ === 'etat' ? N.etat.indexOf(b.dataset.v) >= 0 : b.dataset.v === N[champ]); });
    ecrire();
  }
  $$('[data-champ] .choix-l').forEach(function (b) { b.addEventListener('click', function () { choisir(b.parentNode.dataset.champ, b.dataset.v); }); });
  ['n-prenom', 'n-commune', 'n-photo'].forEach(function (id) { $('#' + id).addEventListener('input', ecrire); $('#' + id).addEventListener('change', ecrire); });
  function phrases() {
    var t = TYPES.filter(function (x) { return x[0] === N.type; })[0];
    var s = N.epoque && PAR[N.epoque];
    var nb = N.nombre === '2' ? 'PAIRE DE ' + t[3] : N.nombre === '4' ? 'SUITE DE ' + t[3] : t[2];
    var l1 = nb + (s ? ' ' + s.desc : '') + '.';
    var l2 = s ? 'Style ' + s.court + ', d’époque ou dans le goût.' : N.epoque === 'moderne' ? 'Travail récent.' : 'Époque à déterminer.';
    var et = N.etat.map(function (k) { return ETATS.filter(function (x) { return x[0] === k; })[0][2]; });
    var l3 = et.length ? 'État : ' + et.join(' ; ') + '.' : '';
    var g = GARNS.filter(function (x) { return x[0] === N.garn; })[0][2], o = ETOFS.filter(function (x) { return x[0] === N.etoffe; })[0][2];
    var l4 = 'Souhait : ' + g + ', ' + o + '.';
    var pr = $('#n-prenom').value.trim(), co = $('#n-commune').value.trim();
    var l5 = pr || co ? 'Présenté' + (N.nombre !== '1' ? 's' : '') + ' par ' + (pr || 'un particulier') + (co ? ', à ' + co : '') + '.' : '';
    var l6 = $('#n-photo').checked ? 'Photographie jointe au message.' : '';
    return { l: [l1, l2, l3, l4, l5, l6].filter(Boolean), nb: nb, pr: pr };
  }
  function ecrire() {
    var r = phrases();
    var h = r.l.map(function (x, i) {
      var c = i === 0 ? '<span class="sc">' + e(r.nb) + '</span>' + e(x.slice(r.nb.length)) : e(x);
      return '<span class="' + (avant && avant.split('|').indexOf(x) < 0 ? 'neuf' : '') + '">' + c + '</span>';
    }).join(' ');
    if (!r.pr) h += ' <span class="vide">Votre prénom, votre commune…</span>';
    $('#notice-texte').innerHTML = h; insecables($('#notice-texte'));
    avant = r.l.join('|');
    $('#notice-carte').classList.toggle('signee', !!r.pr);
    var corps = (PRENOM ? 'Bonjour ' + PRENOM + ',' : 'Bonjour,') + '\nJe vous écris depuis votre site, pour mon siège :\n\n' + r.l.join('\n') + '\n\nPourriez-vous me dire ce que vous en pensez ?' + (r.pr ? '\n' + r.pr : '');
    var sms = $('#par-sms'), mail = $('#par-mail');
    if (sms) sms.href = 'sms:' + telBrut(MOB) + '?&body=' + encodeURIComponent(corps);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Mon siège : ' + r.l[0].toLowerCase()) + '&body=' + encodeURIComponent(corps);
  }
  ecrire();
  // le lien « Le noter dans ma notice » met l'époque déduite
  /* ---------- l'ouverture (07/12/2026 : remplace le volet Bonjour) ----------
     Le chargement : l'étoffe de l'atelier est fermée sur l'écran, le titre du chapitre posé dessus, comme au passage
     d'une page à l'autre ; le cordeau de laiton se tend d'un bord à l'autre au rythme du chargement (polices et photo
     d'accueil ; 0,9 s au moins, 2,5 s au plus). Quand tout est prêt, le cordeau claque, l'étoffe s'ouvre en deux sur la
     page et ses titres se lèvent : la dernière image de l'ouverture est l'accueil.
     ?ouverture=0.4 fige le chargement à 40 %, ?ouverture=1.5 la transition à moitié (captures). */
  (function () {
    var v = $('#ouv');
    if (!v) return;
    if (CALME) { v.parentNode.removeChild(v); H.classList.remove('ouverture', 'ouv-tient'); return; }
    var T_MIN = 900, T_MAX = 2500, T_TR = 1150;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    var pg = PAGES.filter(function (x) { return x.id === courante; })[0] || PAGES[0];
    $('.titre-p', v).textContent = pg.nom; $('.sous-p', v).textContent = pg.sous;
    if (lenis) lenis.stop();
    function bloque(ev) { ev.preventDefault(); }
    function touche(ev) { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(ev.key) >= 0) ev.preventDefault(); }
    addEventListener('wheel', bloque, { passive: false });
    addEventListener('touchmove', bloque, { passive: false });
    addEventListener('keydown', touche);
    var haut = $('.moitie.haut', v), bas = $('.moitie.bas', v), cord = $('.cordeau', v), fil = $('.cordeau path', v);
    function bor(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function lisse(x) { x = bor(x); return x * x * (3 - 2 * x); }
    function eio(x) { x = bor(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function ouvre(x) { x = bor(x); return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; }
    // p : avancée du chargement (0 à 1) ; k : la transition (null pendant le chargement)
    function dessiner(p, k) {
      fil.style.strokeDashoffset = (1 - eio(p)).toFixed(4);
      var ms = k == null ? 0 : k * T_TR, amp = ms > 0 && ms < 520 ? 9 * Math.exp(-ms / 140) * Math.sin(ms / 24) : 0;
      fil.setAttribute('d', 'M0 20 Q 500 ' + (20 + amp).toFixed(2) + ' 1000 20');
      var o = k == null ? 0 : ouvre((k - 0.2) / 0.78);
      haut.style.transform = 'translate3d(0,' + (-101 * o).toFixed(3) + '%,0)';
      bas.style.transform = 'translate3d(0,' + (101 * o).toFixed(3) + '%,0)';
      cord.style.opacity = k == null ? 1 : (1 - lisse((k - 0.2) / 0.16)).toFixed(3);
    }
    var lache = false;
    function lacher() { if (lache) return; lache = true; H.classList.remove('ouv-tient'); }
    function finir() {
      lacher();
      H.classList.remove('ouverture'); if (v.parentNode) v.parentNode.removeChild(v);
      removeEventListener('wheel', bloque); removeEventListener('touchmove', bloque); removeEventListener('keydown', touche);
      if (lenis) lenis.start();
    }
    dessiner(0, null);
    var im = $('.page.active .heros-ph img') || $('.page.active img');
    var att = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    if (im) { try { im.loading = 'eager'; } catch (x) {} att.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
    var pret = false, tout = Promise.race([Promise.all(att), new Promise(function (ok) { setTimeout(ok, T_MAX); })]);
    tout.then(function () { pret = true; });
    if (fige != null) {
      tout.then(function () { if (fige <= 1) dessiner(fige, null); else { var k = Math.min(1, fige - 1); if (k > 0.3) lacher(); dessiner(1, k); } });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : bor((t - tOuv) / T_TR);
      if (k != null && k > 0.3) lacher();
      dessiner(Math.min(1, t / T_MIN), k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  })();
})();
