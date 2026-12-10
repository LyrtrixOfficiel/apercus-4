/* Traiteurs, DA classique « Le grand jour » (04/12/2026). Écrit toute la page à partir de window.FICHE.
   Photoréaliste plein écran : montage lent, plans qui s'ouvrent du cinémascope au plein cadre, bandes noires entre les pages.
   À l'ouverture, une fente de cinémascope s'ouvre sur le premier plan, puis les bandes noires s'écartent (?sansbonjour la saute,
   ?image=N la fige à N ms pour les captures). Le réglage « animations réduites » du système n'est jamais lu ; ?calme=1 coupe le
   mouvement. Script classique (file:// possible). */
(function () {
  'use strict';
  var F = window.FICHE || {}, D = document, H = D.documentElement, W = window;
  var CALME = H.classList.contains('calme');
  // le dossier _commun, lu sur l'adresse de ce script (la page peut être rangée ailleurs)
  var COMMUN = (function () { var c = D.currentScript; return c && c.getAttribute('src') ? c.getAttribute('src').replace(/classique\.js[^/]*$/, '') : '../_commun/'; })();
  var NBSP = ' ';
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function fmt(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP); }
  function rng(a, b) { return a === b ? fmt(a) : fmt(a) + ' à ' + fmt(b); }
  function plafond(x) { return Math.max(1, Math.ceil(x)); }
  function bornes(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ponct(s) { return s.replace(/ ([:;!?])/g, NBSP + '$1'); }

  // ---------- les données de la fiche ----------
  var NOM = F.nom || 'Votre maison', VILLE = F.ville || '', PRENOM = F.prenom || '';
  var METIER = F.metier || 'Traiteur';
  var met = METIER.charAt(0).toLowerCase() + METIER.slice(1);
  var TEL = F.mobile || F.fixe || '';
  var TEL_LIEN = TEL ? 'tel:' + TEL.replace(/[^\d+]/g, '') : '';
  var OCCL = F.occ || ['mariage', 'bapteme', 'entreprise', 'famille'];
  var FORML = F.form || ['cocktail', 'buffet', 'repas-assis'];
  var VOS = {};
  (F.vos || []).forEach(function (v) { VOS[v.slot] = v; });
  var PH = F.ph || {};

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  function estVos(slot) { return !!VOS[slot]; }
  function img(slot, o) {
    o = o || {};
    var v = VOS[slot], at = ' alt="' + e(o.alt || '') + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' + (o.cls ? ' class="' + o.cls + '"' : '');
    if (v) return '<img src="' + e(v.f) + '"' + at + '>';
    var k = PH[slot];
    if (!k) return '';
    var m = COMMUN + 'photos/' + k + '-800.webp', g = COMMUN + 'photos/' + k + '.webp';
    return '<img src="' + m + '" srcset="' + m + ' 800w, ' + g + ' 1600w" sizes="' + (o.sizes || '100vw') + '"' + at + '>';
  }
  function mention(slots, cls) {
    var illu = slots.some(function (s) { return PH[s] && !estVos(s); });
    return illu ? '<p class="mention' + (cls ? ' ' + cls : '') + '">Photos d’illustration, à remplacer par les vôtres.</p>' : '';
  }
  function mots(t) {
    return t.split(' ').map(function (w, i) { return '<span class="mot"><span style="transition-delay:' + Math.min(i * 45, 900) + 'ms">' + w + '</span></span>'; }).join(' ');
  }

  // ---------- les textes du métier ----------
  var OCC = {
    mariage: { nom: 'Les mariages', ligne: 'Mariages', court: 'Un mariage', msg: 'un mariage', devis: 'Mariage',
      txt: 'Le vin d’honneur, le dîner, la pièce montée, et le brunch du lendemain pour ceux qui restent. Une seule maison, du premier verre au dernier café.',
      liste: [['Le vin d’honneur', 'Les pièces passent pendant les photos, les invités ne sont jamais les mains vides.'], ['Le dîner', 'Assis ou en buffet, au rythme des discours et des surprises préparées par les témoins.'],
        ['Le dessert', 'Pièce montée, gâteau ou buffet de desserts, puis le café.'], ['Le lendemain', 'Un brunch pour la famille et les amis qui ont dormi sur place.']] },
    bapteme: { nom: 'Les baptêmes et communions', ligne: 'Baptêmes, communions', court: 'Un baptême', msg: 'un baptême ou une communion', devis: 'Baptême ou communion',
      txt: 'Un déjeuner après la cérémonie, souvent en famille, avec des enfants de tous les âges. On prévoit une table qui plaît aux grands-parents comme aux petits.',
      p: ['Après la cérémonie, tout le monde arrive en même temps et a faim : un apéritif est prêt, le déjeuner suit sans attendre.', 'Les enfants ont leur menu, leurs portions, et passent à table quand ils veulent. Les plus petits ont des chaises hautes prévues avec le lieu.', 'Le gâteau, les dragées si vous les confiez, et un goûter pour la fin d’après-midi, quand la fête se prolonge au jardin.'] },
    entreprise: { nom: 'Les séminaires', ligne: 'Séminaires', court: 'Un séminaire', msg: 'une réception d’entreprise', devis: 'Séminaire ou entreprise',
      txt: 'Le café d’accueil, la pause du matin, le déjeuner qui ne fait pas perdre l’après-midi, le cocktail de fin de journée. À l’heure, sans bruit, pendant que vous travaillez.',
      trois: [['Le café d’accueil et les pauses', 'Viennoiseries, fruits, boissons chaudes et fraîches, réassortis entre deux séances.'], ['Le déjeuner', 'Buffet ou plateaux, servi vite et léger pour garder l’après-midi éveillé.'], ['Les vœux et inaugurations', 'Un cocktail debout, des pièces faciles à manger en parlant, le verre à la main.']] },
    famille: { nom: 'Les repas de famille', ligne: 'Repas de famille', court: 'Un repas de famille', msg: 'un repas de famille', devis: 'Repas de famille',
      txt: 'Les anniversaires qui comptent, les noces d’or, les retrouvailles de l’été. Vous restez à table avec les vôtres, la cuisine se fait ailleurs.',
      deux: ['Une grande tablée, c’est d’abord un hôte qui ne s’assoit jamais. Le traiteur prend sa place : il apporte, il dresse, il sert, il débarrasse, et la personne qu’on fête reste avec ceux qu’elle aime.', 'Chez vous, dans une salle des fêtes ou au jardin, à midi ou le soir : on s’adapte à la cuisine du lieu, au matériel sur place, et à la météo du jour.'] }
  };
  var FORM = {
    cocktail: { nom: 'Le cocktail', onglet: 'Cocktail', court: 'un cocktail', pour: 'Pour un vin d’honneur, une inauguration, ou toute une soirée debout.',
      liste: ['Des pièces salées et sucrées, froides puis chaudes, à manger en une ou deux bouchées', 'Le service au plateau, parmi les invités', 'Les boissons, le pétillant, et les verres qui ne restent jamais vides'] },
    buffet: { nom: 'Le buffet', onglet: 'Buffet', court: 'un buffet', pour: 'Pour que chacun se serve à son rythme, en famille ou entre collègues.',
      liste: ['Des entrées, des plats chauds ou froids, des fromages et des desserts', 'Une table dressée, réassortie pendant le repas', 'Une équipe pour servir le chaud, conseiller et débarrasser'] },
    'repas-assis': { nom: 'Le repas assis', onglet: 'Repas assis', court: 'un repas assis', pour: 'Pour un dîner de mariage ou un grand anniversaire, servi à l’assiette.',
      liste: ['Une entrée, un plat, un dessert, parfois un fromage', 'Le service à l’assiette, table par table', 'Le nappage, la vaisselle et la verrerie, selon ce que propose le lieu'] },
    brunch: { nom: 'Le brunch', onglet: 'Brunch', court: 'un brunch', pour: 'Pour le lendemain d’un mariage, ou un dimanche qui commence tard.',
      liste: ['Viennoiseries, pains, œufs, salé et sucré', 'Fruits, jus pressés, café et thé à volonté', 'Une table qui se remplit pendant toute la matinée'] }
  };
  var CHAP = [
    { id: 'veille', nom: 'La veille', heure: 'La veille, l’après-midi', s: 'd-veille', s2: 'd-veille-2',
      p: 'Les produits arrivent, les fonds et les sauces mijotent, les pâtes reposent. Tout ce qui gagne à attendre une nuit est préparé la veille, pour que le jour venu le temps aille au goût et au dressage.',
      g: 'Préparer, goûter, compter.' },
    { id: 'matin', nom: 'Le matin', heure: 'Le jour J, le matin', s: 'd-matin',
      p: 'Les tables sont montées, les nappes tombent droit, les verres sont comptés. L’office s’installe dans un coin du lieu : le froid, le chaud, le chemin des plateaux jusqu’aux invités.',
      g: 'La salle avant les invités.' },
    { id: 'arrivee', nom: 'L’arrivée', heure: 'Le jour J, à l’heure dite', s: 'd-arrivee',
      p: 'Les premiers invités arrivent : un verre les attend, quelqu’un les accueille, personne ne cherche où aller. C’est le moment où une réception se décide, en quelques minutes.',
      g: 'Le premier verre.' },
    { id: 'cocktail', nom: 'Le cocktail', heure: 'Une heure, parfois deux', s: 'd-cocktail', s2: 'd-cocktail-2',
      p: 'Les pièces passent sur plateaux, froides puis chaudes, à hauteur de main. Les serveurs savent ce qu’ils portent et reviennent là où l’on a faim.',
      g: 'Des pièces qui se mangent en parlant.' },
    { id: 'repas', nom: 'Le repas', heure: 'Le soir, ou à midi', s: 'd-repas',
      p: 'Assis ou en buffet, les plats partent ensemble. La cuisine suit le rythme de la journée : les discours, les surprises, les enfants qui ont faim avant tout le monde.',
      g: 'Tout le monde à table.' },
    { id: 'dessert', nom: 'Le dessert', heure: 'Plus tard dans la soirée', s: 'd-dessert', s2: 'd-dessert-2',
      p: 'La pièce montée, le gâteau ou un buffet de desserts, puis le café. Pendant ce temps, la cuisine se range sans bruit et la fête, elle, continue.',
      g: 'Le sucré, le café, la suite.' },
    { id: 'lendemain', nom: 'Le lendemain', heure: 'Le lendemain matin', s: 'd-lendemain', s2: 'd-lendemain-2',
      p: 'Pour ceux qui restent, un brunch : viennoiseries, œufs, fruits, le café qui coule. Puis on rend les lieux propres, comme on les a trouvés.',
      g: 'Et la salle est rendue.' }
  ];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var SAISON = [
    'C’est le mois des devis de mariage : les plus belles dates de l’été partent maintenant.',
    'Les mariages de juin et de septembre se décident, les séminaires du printemps aussi.',
    'Les communions et les baptêmes du printemps se préparent, les mariages de l’été se confirment.',
    'Premières réceptions en plein air, communions, et les derniers samedis libres de l’été.',
    'La saison commence : les week-ends se remplissent, mieux vaut ne pas attendre pour une date.',
    'Mariages, baptêmes, fêtes de fin d’année scolaire. Le plein été se réserve déjà.',
    'Les grandes tablées sous les arbres. Pour les réceptions de la rentrée, c’est le moment d’écrire.',
    'La saison bat son plein. Les séminaires de rentrée et les repas de fin d’année se réservent maintenant.',
    'Les derniers mariages en plein air, les séminaires de rentrée, et déjà les fêtes de fin d’année.',
    'Les repas d’entreprise de décembre se réservent maintenant, et les mariages de l’an prochain aussi.',
    'Les fêtes approchent : repas de fin d’année, vœux, réveillons. C’est maintenant qu’on commande.',
    'Les tables de fin d’année se dressent, et les mariages de l’été prochain se réservent déjà.'
  ];
  var QUESTIONS = [
    ['Combien de temps à l’avance faut-il réserver ?', 'Pour un mariage, souvent six mois à un an avant, surtout de mai à septembre. Pour un repas de famille ou un séminaire, quelques semaines suffisent en général. Le plus simple : écrire dès que la date est connue.'],
    ['Peut-on goûter avant de choisir ?', 'Beaucoup de traiteurs proposent une dégustation pour les mariages et les grandes réceptions. Ici, les conditions de ' + NOM + ' : quand, pour combien de personnes, et si elle est déduite du devis.'],
    ['Le service est-il compris ?', 'Cela dépend de la formule : livraison seule, livraison et dressage, ou équipe en salle jusqu’au dessert. Le devis dit clairement qui est là, combien de temps, et ce qui est rangé à la fin.'],
    ['Et la vaisselle, les nappes, les verres ?', 'Ils peuvent être fournis par le traiteur, loués, ou pris sur place quand le lieu en a. Il suffit de dire ce que propose la salle : le devis s’ajuste.'],
    ['Les régimes et les allergies ?', 'Végétarien, sans gluten, sans porc, menus enfants, allergies : on les indique dans la demande, puis la liste nominative quelques jours avant. Chaque assiette concernée est préparée à part.'],
    ['Quand donner le nombre exact d’invités ?', 'Un ordre de grandeur suffit pour le devis. Le nombre définitif est demandé en général une à deux semaines avant la date, pour commander juste.']
  ];
  var PAGES = [['accueil', 'Accueil'], ['deroule', 'Le déroulé'], ['formules', 'Les formules'], ['occasions', 'Les occasions'], ['maison', 'La maison'], ['devis', 'Devis']];
  var TITRES = { accueil: NOM, deroule: 'Le déroulé', formules: 'Les formules', occasions: 'Les occasions', maison: 'La maison', devis: 'Votre demande' };

  // ---------- l'état partagé (curseur, formule, demande) ----------
  // « au Domaine des Tilleuls », « à la salle des fêtes », « à l'orangerie », sinon « à Golbey »
  var LIEU_M = 'domaine château chateau mas manoir moulin clos prieuré prieure restaurant gîte gite parc jardin pavillon relais hameau logis salon cloître couvent golf haras bastion théâtre theatre musée musee cellier chai caveau chalet bateau yacht camping refuge foyer gymnase complexe centre club cercle palais'.split(' ');
  var LIEU_F = 'salle ferme grange maison bastide villa chapelle cour guinguette péniche peniche propriété propriete demeure bergerie chartreuse closerie tour mairie halle cave brasserie table distillerie plage base'.split(' ');
  var LIEU_V = 'hôtel hotel espace atelier abbaye auberge orangerie église eglise ancienne ancien écurie ecurie île ile'.split(' ');
  var LIEU_P = 'jardins salons écuries ecuries caves halles terrasses chais'.split(' ');
  function aLieu(l) {
    l = String(l).trim();
    var m = /^(les\s+|le\s+|la\s+|l['’]\s*)(.+)$/i.exec(l);
    if (m) { var art = m[1].trim().toLowerCase(); return art === 'le' ? 'au ' + m[2] : art === 'les' ? 'aux ' + m[2] : 'à ' + l; }
    var mot = (l.split(/[\s,'’-]/)[0] || '').toLowerCase();
    if (LIEU_P.indexOf(mot) >= 0) return 'aux ' + l;
    if (LIEU_V.indexOf(mot) >= 0) return 'à l’' + l;
    if (LIEU_M.indexOf(mot) >= 0) return 'au ' + l;
    if (LIEU_F.indexOf(mot) >= 0) return 'à la ' + l;
    return 'à ' + l;
  }
  var S = { n: 80, f: FORML[0], sous: 'aperitif', occ: '', date: '', lieu: '', formules: [FORML[0]], options: [], regimes: [], prenom: '', mot: '' };

  // ---------- les morceaux de la page ----------
  function tete() {
    var nav = PAGES.slice(0, 5).map(function (p) { return '<a href="#' + p[0] + '">' + p[1] + '</a>'; }).join('');
    return '<header class="tete" id="tete"><div class="apercu">' + SCEAU + '<span>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages' + NBSP + ': tout se modifie selon vos goûts.</span></div>' +
      '<div class="barre"><a class="marque' + (NOM.length > 22 ? ' long' : '') + '" href="#accueil"><b>' + e(NOM) + '</b><span>' + e(METIER) + ', ' + e(VILLE) + '</span></a>' +
      '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
      '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '<a class="bt plein" href="#devis">Devis</a><button class="bt-menu" type="button" aria-expanded="false" aria-controls="menu-tel">Menu</button></div></div></header>' +
      '<div class="menu-tel" id="menu-tel" role="dialog" aria-label="Menu"><button class="fermer" type="button">Fermer</button><nav>' +
      PAGES.map(function (p) { return '<a href="#' + p[0] + '">' + (p[0] === 'devis' ? 'Demander un devis' : p[1]) + '</a>'; }).join('') + '</nav>' +
      '<div class="menu-bas">' + (TEL ? '<a class="bt plein" href="' + TEL_LIEN + '">' + e(TEL) + '</a>' : '') +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';
  }

  function suivant(nom, slot, phrase) {
    var lab = PAGES.filter(function (p) { return p[0] === nom; })[0][1];
    return '<a class="suivant" href="#' + nom + '" data-fond="sombre">' + img(slot, { sizes: '100vw' }) + '<span class="contenu"><span class="etiq">Plan suivant</span><b>' + lab + '</b><span class="it">' + phrase + '</span></span></a>';
  }

  var LEG = { h1: ['Le matin', 'Les tables sont dressées avant l’arrivée des invités.'], h2: ['Le cocktail', 'Les premières pièces passent sur plateaux.'],
    h3: ['Le repas', 'Tout le monde à table, les plats partent ensemble.'], h4: ['Le dessert', 'Le sucré, le café, et la soirée continue.'] };

  function pageAccueil() {
    var occTxt = OCCL.map(function (o) { return OCC[o].ligne; });
    var occPhrase = occTxt.length > 1 ? occTxt.slice(0, -1).join(', ') + ' et ' + occTxt[occTxt.length - 1].toLowerCase() : occTxt[0];
    occPhrase = occPhrase.charAt(0) + occPhrase.slice(1).toLowerCase();
    var plans = ['h1', 'h2', 'h3', 'h4'].map(function (s, i) { return '<div class="plan' + (i === 0 ? ' actif' : '') + '" data-slot="' + s + '">' + img(s, { eager: i === 0, alt: i === 0 ? 'Une réception dressée' : '' }) + '</div>'; }).join('');
    var h = '<section class="page" data-page="accueil" hidden>' +
      '<header class="ouverture" data-fond="' + (H.classList.contains('disp-c') ? 'papier-haut' : 'sombre') + '"><div class="montage">' + plans + '</div><div class="voile-bas"></div>' +
      '<div class="titre entree"><span class="etiq">' + e(METIER) + ' à ' + e(VILLE) + '</span><h1>' + e(NOM) + '</h1>' +
      '<p class="occasions it">' + e(occPhrase) + ', de la veille au lendemain.</p>' +
      '<div class="boutons"><a class="bt plein" href="#devis">Demander un devis</a>' + (TEL ? '<a class="bt" href="' + TEL_LIEN + '">' + e(TEL) + '</a>' : '<a class="bt" href="#formules">Les formules</a>') + '</div></div>' +
      '<p class="sous-titre" aria-live="off"><span><span class="etiq"></span><span class="txt"></span></span></p>' + mention(['h1', 'h2', 'h3', 'h4']) + '</header>';

    var verbe = F.sexe === 'F' ? 'elle' : (F.sexe === 'M' ? 'il' : null);
    h += '<section class="manifeste" data-fond="papier"><span class="etiq ap">Le métier</span><p class="grand mots">' +
      mots('Le grand jour, vous recevez.') + ' <em>' + mots(e(PRENOM || NOM)) + '</em> ' + mots('s’occupe du reste : la cuisine, le dressage, le service, et la salle rangée quand la fête s’achève.') + '</p>' +
      '<div class="suite-txt ap"><span>' + ponct(e(METIER) + ' à ' + e(VILLE) + (F.dans ? ' et ' + e(F.dans) : ' et alentours')) + '</span><a class="lien etiq" href="#deroule">Voir le déroulé d’une réception</a><a class="lien etiq" href="#formules">Combien serez-vous' + NBSP + '?</a></div></section>';

    h += '<section class="salles" data-fond="sombre"><div class="fond">' + OCCL.map(function (o, i) { return '<div class="photo' + (i === 0 ? ' actif' : '') + '" data-o="' + o + '">' + img('occ-' + o) + '</div>'; }).join('') + '</div>' +
      '<div class="voile-gauche"></div><div class="contenu"><div><span class="etiq ap">Pour quelle occasion' + NBSP + '?</span><ol>' +
      OCCL.map(function (o, i) { return '<li><a href="#occasions" data-cible="o-' + o + '" data-o="' + o + '"' + (i === 0 ? ' class="actif"' : '') + '>' + OCC[o].nom + '</a></li>'; }).join('') +
      '</ol></div><div class="legende"><p></p><a class="lien" href="#occasions">Voir les occasions</a></div></div></section>';

    h += '<section class="pellicule" data-fond="papier"><div class="entete"><h2 class="mots">' + mots('Le grand jour,') + ' <span class="it">' + mots('en sept plans.') + '</span></h2>' +
      '<p class="ap">Une réception ne commence pas à l’arrivée des invités et ne s’arrête pas au dessert. Voici ce qui se passe, de la veille au lendemain, quand un traiteur s’en occupe.</p></div><div class="bande">' +
      CHAP.map(function (c) { return '<a href="#deroule" data-cible="c-' + c.id + '">' + img(c.s, { sizes: '(max-width: 1000px) 70vw, 15vw' }) + '<span class="voile-bas"></span><span><small>' + c.heure + '</small><b>' + c.nom + '</b></span></a>'; }).join('') +
      '</div></section>';

    var m = new Date().getMonth();
    h += '<section class="saison" data-fond="sombre"><div class="photo cadre-ap">' + img('saison') + '</div><div class="voile-gauche"></div><div class="contenu">' +
      '<span class="etiq ap">La saison</span><h2 class="mots">' + mots('Ce mois-ci,') + ' <span class="it">' + mots(MOIS[m] + '.') + '</span></h2><p class="ap">' + ponct(SAISON[m]) + '</p>' +
      '<a class="bt plein ap" href="#devis">Demander sa date</a></div></section>';
    h += suivant('deroule', 'd-matin', 'De la veille au lendemain') + '</section>';
    return h;
  }

  function pageDeroule() {
    var h = '<section class="page" data-page="deroule" hidden><header class="carton nuit" data-fond="sombre"><span class="etiq ap">Le déroulé</span><h1 class="mots">' + mots('Le grand jour') + '</h1>' +
      '<span class="it ap">de la veille au lendemain, en sept plans</span><p class="ap">Ce que fait un traiteur pendant que vous recevez. Les heures changent d’une réception à l’autre ; l’ordre, presque jamais.</p>' +
      '<nav class="sommaire ap" aria-label="Les sept plans">' + CHAP.map(function (c) { return '<a href="#c-' + c.id + '">' + c.nom + '</a>'; }).join('') + '</nav></header>';
    CHAP.forEach(function (c, i) {
      var dr = i % 2 === 1;
      h += '<section class="chap' + (dr ? ' droite' : '') + (c.s2 ? ' a-deux' : '') + '" id="c-' + c.id + '" data-fond="sombre"><div class="scene">' +
        '<div class="cadre">' + img(c.s) + '</div>' + (c.s2 ? '<div class="cadre2">' + img(c.s2, { sizes: '(max-width: 640px) 100vw, 42vw' }) + '</div>' : '') +
        '<div class="ombre"></div><span class="heure">' + c.heure + '</span><div class="texte"><span class="etiq">Plan ' + ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'][i] + ' sur sept</span><h2>' + c.nom + '</h2>' +
        '<p>' + ponct(c.p) + '</p><p class="geste">' + c.g + '</p></div>' + mention([c.s, c.s2].filter(Boolean)) + '<div class="noir"></div></div></section>';
    });
    h += '<section class="questions" data-fond="papier"><div class="gauche"><span class="etiq ap">Avant de réserver</span><h2 class="mots">' + mots('Ce qu’on nous demande') + ' <span class="it">' + mots('avant.') + '</span></h2>' +
      '<p class="ap">Les réponses ci-contre sont des usages du métier. ' + e(NOM) + ' les précise pour votre date.</p><a class="bt plein ap" href="#devis">Poser sa question</a></div><div class="ap">' +
      QUESTIONS.map(function (x, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + ponct(x[0]) + '</summary><div class="rep">' + ponct(e(x[1])) + '</div></details>'; }).join('') + '</div></section>';
    h += suivant('formules', 'f-' + FORML[0], 'Combien serez-vous' + NBSP + '?') + '</section>';
    return h;
  }

  function pageFormules() {
    var h = '<section class="page" data-page="formules" hidden><section class="simu" data-fond="papier-haut"><div class="scene">' +
      FORML.map(function (f, i) { return '<div class="photo' + (i === 0 ? ' actif' : '') + '" data-f="' + f + '">' + img('f-' + f, { sizes: '(max-width: 1000px) 100vw, 56vw' }) + '</div>'; }).join('') +
      '<div class="voile-bas"></div><div class="leg"><b class="leg-t"></b><span class="leg-s"></span></div></div>' +
      '<div class="panneau"><span class="etiq">Combien serez-vous' + NBSP + '?</span><div class="nombre"><span class="chiffre" id="n-simu">80</span><span>invités</span></div>' +
      '<input type="range" id="r-simu" min="10" max="300" step="5" value="80" aria-label="Nombre d’invités">' +
      '<div class="reglette"><span>10</span><span>la tablée</span><span>la grande fête</span><span>300</span></div>' +
      '<div class="onglets" role="group" aria-label="La formule">' + FORML.map(function (f, i) { return '<button type="button" data-f="' + f + '" aria-pressed="' + (i === 0) + '">' + FORM[f].onglet + '</button>'; }).join('') + '</div>' +
      '<div class="sous" role="group" aria-label="Le cocktail"></div><div class="reperes" aria-live="polite"></div>' +
      '<p class="note"><b>Repères indicatifs</b>, tirés des usages du métier. ' + e(NOM) + ' les ajuste selon le lieu, la saison et le menu. Aucun prix ici' + NBSP + ': il se fait sur devis.</p>' +
      '<div class="actions"><a class="bt plein" href="#devis" id="bt-simu">Demander un devis</a></div></div></section>';
    h += FORML.map(function (f) {
      var x = FORM[f], chez = (F.formFiche || []).indexOf(f) >= 0;
      return '<article class="formule' + (chez ? ' chez-vous' : '') + '" data-fond="papier"><div class="img cadre-ap">' + img('f-' + f + '-2', { sizes: '(max-width: 1000px) 100vw, 50vw' }) + '</div><div class="txt">' +
        '<span class="etiq ap' + (chez ? ' chez' : '') + '">' + (chez ? 'Proposé par la maison' : 'Sur demande') + '</span><h3 class="mots">' + mots(x.nom) + '</h3><p class="pour ap">' + x.pour + '</p>' +
        '<ul class="ap">' + x.liste.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
        '<div class="tarif ap"><span class="etiq">Prix par personne</span><span class="vide">ici, vos tarifs</span></div>' +
        '<div class="ap"><a class="lien etiq" href="#devis" data-formule="' + f + '">Demander ' + x.court + '</a></div>' + mention(['f-' + f + '-2']) + '</div></article>';
    }).join('');
    h += suivant('occasions', 'occ-' + OCCL[0], OCC[OCCL[0]].nom) + '</section>';
    return h;
  }

  function pageOccasions() {
    var h = '<section class="page" data-page="occasions" hidden><header class="occ-titre" data-fond="papier"><h1 class="mots">' + mots('À chaque fête,') + ' <span class="it">' + mots('sa' + NBSP + 'table.') + '</span></h1>' +
      '<nav class="ap" aria-label="Les occasions">' + OCCL.map(function (o) { return '<a href="#o-' + o + '">' + OCC[o].nom + '</a>'; }).join('') + '</nav></header>';
    OCCL.forEach(function (o) {
      var x = OCC[o];
      if (o === 'mariage') {
        h += '<section class="occ-plein" id="o-mariage" data-fond="sombre"><div class="photo">' + img('o-mariage-1') + '</div><div class="voile-bas"></div><div class="contenu">' +
          '<span class="etiq ap">Le plus grand des grands jours</span><h2 class="mots">' + mots(x.nom) + '</h2><p class="ap">' + x.txt + '</p></div></section>' +
          '<section class="occ-suite" data-fond="papier"><div><span class="etiq ap">Ce qu’on prépare</span><ul class="liste-fine ap">' + x.liste.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') +
          '</ul><a class="bt plein ap" href="#devis" data-occ="mariage">Demander un devis de mariage</a></div><div class="img cadre-ap">' + img('o-mariage-2', { sizes: '(max-width: 1000px) 100vw, 40vw' }) + '</div></section>';
      } else if (o === 'bapteme') {
        h += '<section class="occ-collant" id="o-bapteme" data-fond="papier"><div class="img">' + img('o-bapteme-1', { sizes: '(max-width: 1000px) 100vw, 50vw' }) + '</div><div class="txt">' +
          '<span class="etiq ap">Après la cérémonie</span><h2 class="mots">' + mots(x.nom) + '</h2><p class="ap" style="font-size:clamp(18px,1.4vw,24px);line-height:1.5">' + x.txt + '</p>' +
          '<div class="large cadre-ap">' + img('o-bapteme-2', { sizes: '(max-width: 1000px) 100vw, 46vw' }) + '</div>' +
          x.p.map(function (p) { return '<p class="ap">' + p + '</p>'; }).join('') + '<a class="bt plein ap" href="#devis" data-occ="bapteme">Demander un devis</a></div></section>';
      } else if (o === 'entreprise') {
        h += '<section class="occ-tri" id="o-entreprise" data-fond="papier"><div class="entete"><div><span class="etiq ap">Pour les entreprises</span><h2 class="mots">' + mots(x.nom) + '</h2></div><p class="ap">' + x.txt + '</p></div>' +
          '<div class="trois">' + [1, 2, 3].map(function (n) { return '<div data-py="' + (n === 2 ? -1 : 1) + '">' + img('o-entreprise-' + n, { sizes: '(max-width: 640px) 100vw, 34vw' }) + '</div>'; }).join('') + '</div>' +
          '<div class="trois-txt">' + x.trois.map(function (t) { return '<div class="ap"><b>' + t[0] + '</b><p>' + t[1] + '</p></div>'; }).join('') + '</div>' +
          '<div style="padding:10px var(--marge) 0"><a class="bt plein ap" href="#devis" data-occ="entreprise">Demander un devis</a></div></section>';
      } else {
        h += '<section class="occ-pano" id="o-famille" data-fond="papier"><div class="bandeau" data-px="1">' + img('o-famille-1') + '<div class="voile-bas"></div><div class="contenu">' +
          '<span class="etiq ap">Chez vous, ou ailleurs</span><h2 class="mots">' + mots(x.nom) + '</h2></div></div><div class="deux-col">' +
          '<div><p class="ap" style="font-family:var(--serif);font-weight:var(--serif-w);font-variation-settings:var(--serif-var);font-size:clamp(21px,1.7vw,30px);line-height:1.35;color:var(--encre)">' + x.txt + '</p></div>' +
          '<div>' + x.deux.map(function (p) { return '<p class="ap">' + p + '</p>'; }).join('') + '<a class="bt plein ap" href="#devis" data-occ="famille">Demander un devis</a></div></div></section>';
      }
    });
    var restants = ['mariage', 'bapteme', 'entreprise', 'famille'].filter(function (o) { return OCCL.indexOf(o) < 0; });
    if (restants.length) h += '<section class="occ-autres" data-fond="papier"><span class="etiq ap">Et encore</span><p class="ap" style="margin-top:14px">Ici, vos autres occasions' + NBSP + ': ' +
      restants.map(function (o) { return OCC[o].ligne.toLowerCase(); }).join(', ') + ', ou celles que vous aimez préparer.</p></section>';
    h += '<div style="padding:0 var(--marge) 40px">' + mention(['o-mariage-1', 'o-bapteme-1', 'o-entreprise-1', 'o-famille-1'].filter(function (s) { return PH[s]; })) + '</div>';
    h += suivant('maison', 'm-secteur', PRENOM ? 'Qui cuisine' : 'Qui cuisine, et où') + '</section>';
    return h;
  }

  function pageMaison() {
    var titre = PRENOM ? mots(e(PRENOM) + ',') + ' <span class="it">' + mots(F.sexe === 'F' ? 'aux fourneaux.' : 'aux fourneaux.') + '</span>' : mots('Qui cuisine,') + ' <span class="it">' + mots('et où.') + '</span>';
    var h = '<section class="page" data-page="maison" hidden><section class="qui" data-fond="papier"><div class="portrait ap"><span class="vide">Ici, votre portrait' + (PRENOM ? ', ' + e(PRENOM) : '') + ', en cuisine ou en salle.</span></div><div>' +
      '<span class="etiq ap">La maison</span><h1>' + titre + '</h1>' +
      (F.description ? '<blockquote class="ap">« ' + e(F.description) + ' »<footer>' + e(PRENOM || NOM) + '</footer></blockquote>' :
        '<blockquote class="ap"><span class="vide">Ici, votre histoire' + NBSP + ': comment vous avez commencé, ce qui vous tient à cœur, ce que vos clients disent de vous.</span></blockquote>') +
      '<ul class="liste-fine ap">' +
      '<li><b>Depuis</b><span>' + (F.creation ? e(F.creation) : '<span class="vide">ici, l’année de vos débuts</span>') + '</span></li>' +
      '<li><b>L’équipe</b><span class="vide">ici, qui vous accompagne en cuisine et en salle</span></li>' +
      '<li><b>Les produits</b><span class="vide">ici, vos producteurs et vos marchés</span></li>' +
      ((F.specialites || []).indexOf('vegetarien') >= 0 ? '<li><b>Végétarien</b><span>Des menus végétariens pensés comme tels, pas comme une assiette à qui l’on a retiré quelque chose.</span></li>' : '') +
      ((F.specialites || []).indexOf('livraison') >= 0 ? '<li><b>Livraison</b><span>Plateaux et buffets livrés prêts à servir, pour les réunions et les petits comités.</span></li>' : '') +
      '</ul></div></section>';
    h += '<section data-fond="papier"><div class="mains-titre"><div><span class="etiq ap">En cuisine</span><h2 class="mots">' + mots('Des mains,') + ' <span class="it">' + mots('avant les assiettes.') + '</span></h2></div>' +
      '<p class="ap">Ce qu’on ne voit pas le jour J' + NBSP + ': les heures de préparation, le dressage pièce par pièce, le geste qui pose la dernière herbe.</p></div>' +
      '<div class="mains">' + [['m-1', 'Dresser', 'pièce par pièce'], ['m-2', 'Porter', 'jusqu’aux invités'], ['m-3', 'Préparer', 'la veille, et le matin']].map(function (m, i) {
        return '<div data-py="' + (i === 1 ? -1 : 1) + '">' + img(m[0], { sizes: '(max-width: 1000px) 100vw, 34vw' }) + '<span class="voile-bas"></span><span><b>' + m[1] + '</b><small class="etiq">' + m[2] + '</small></span></div>';
      }).join('') + '</div><div style="padding:14px var(--marge) 0">' + mention(['m-1', 'm-2', 'm-3']) + '</div></section>';
    var com = (F.communes || []);
    h += '<section class="secteur" data-fond="sombre"><div class="photo cadre-ap">' + img('m-secteur') + '</div><div class="voile-bas"></div><div class="contenu"><div><span class="etiq ap">Où nous cuisinons</span>' +
      '<h2 class="mots">' + mots(e(VILLE)) + ' <span class="it">' + (F.dans ? 'et alentours, ' + e(F.dans) : 'et alentours') + '</span></h2></div>' +
      '<ul class="ap">' + (com.length ? com.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '<li class="vide">et ailleurs, sur demande</li>' :
        '<li class="vide">ici, les communes où vous vous déplacez</li><li class="vide">ici, votre rayon d’intervention</li>') + '</ul></div></section>';
    h += '<section class="avis" data-fond="papier"><span class="etiq ap">Ils ont reçu</span><h2 class="mots">' + mots('Les mots') + ' <span class="it">' + mots('de vos clients.') + '</span></h2><div class="trio">' +
      [1, 2, 3].map(function () { return '<div class="ap"><span class="guill">«</span><span class="vide">Ici, un avis de vos clients, avec leur prénom et l’occasion.</span></div>'; }).join('') + '</div></section>';
    var coord = '';
    if (TEL) coord += '<div class="ap"><span class="etiq">Téléphone</span><a href="' + TEL_LIEN + '">' + e(TEL) + '</a></div>';
    if (F.mail) coord += '<div class="ap"><span class="etiq">Courriel</span><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></div>';
    coord += '<div class="ap"><span class="etiq">Adresse</span><span class="val">' + e((F.cp ? F.cp + ' ' : '') + VILLE) + '</span></div>';
    if (F.instagram) coord += '<div class="ap"><span class="etiq">Instagram</span><a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Voir le compte</a></div>';
    else if (F.facebook) coord += '<div class="ap"><span class="etiq">Facebook</span><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Voir la page</a></div>';
    else coord += '<div class="ap"><span class="etiq">Horaires</span><span class="val vide">ici, vos jours de réponse</span></div>';
    h += '<section class="coord" data-fond="papier">' + coord + '</section>';
    h += suivant('devis', 'dv', 'Composer sa demande') + '</section>';
    return h;
  }

  function pageDevis() {
    function pills(name, items, multi) { return '<div class="choix" data-champ="' + name + '"' + (multi ? ' data-multi="1"' : '') + '>' + items.map(function (it) { return '<button type="button" data-v="' + e(it[0]) + '" aria-pressed="false">' + it[1] + '</button>'; }).join('') + '</div>'; }
    var occItems = OCCL.map(function (o) { return [o, OCC[o].devis]; }).concat([['autre', 'Autre fête']]);
    var formItems = FORML.map(function (f) { return [f, FORM[f].onglet]; }).concat([['?', 'Je ne sais pas encore']]);
    var opts = [['service', 'Service en salle'], ['vaisselle', 'Vaisselle et verrerie'], ['nappage', 'Nappage'], ['boissons', 'Boissons'], ['gateau', 'Pièce montée ou gâteau'], ['brunch', 'Brunch du lendemain']];
    var regs = [['vegetarien', 'Végétarien'], ['sans-gluten', 'Sans gluten'], ['sans-porc', 'Sans porc'], ['enfants', 'Menus enfants'], ['allergies', 'Allergies à préciser']];
    var h = '<section class="page" data-page="devis" hidden><section class="devis"><div class="form" data-fond="papier"><span class="etiq">Votre demande</span><h1 class="mots">' + mots('Racontez-nous') + ' <span class="it">' + mots('votre grand jour.') + '</span></h1>' +
      '<p class="intro">Quelques lignes suffisent : l’occasion, la date, le lieu, le nombre d’invités. ' + e(NOM) + ' vous répond avec un devis.</p>' +
      '<div class="champ"><span class="lab">L’occasion</span>' + pills('occ', occItems) + '</div>' +
      '<div class="champ deux-champs"><div><label for="d-date">La date</label><input type="date" id="d-date"></div><div><label for="d-lieu">Le lieu</label><input type="text" id="d-lieu" placeholder="la commune ou la salle" autocomplete="off"></div></div>' +
      '<div class="champ"><label for="r-devis">Le nombre d’invités</label><div class="inv"><span class="chiffre" id="n-devis">80</span><span class="it">invités, environ</span></div><input type="range" id="r-devis" min="10" max="300" step="5" value="80"></div>' +
      '<div class="champ"><span class="lab">La formule</span>' + pills('formules', formItems, true) + '</div>' +
      '<div class="champ"><span class="lab">À prévoir</span>' + pills('options', opts, true) + '</div>' +
      '<div class="champ"><span class="lab">Les régimes</span>' + pills('regimes', regs, true) + '</div>' +
      '<div class="champ deux-champs"><div><label for="d-prenom">Votre prénom</label><input type="text" id="d-prenom" autocomplete="given-name"></div><div></div></div>' +
      '<div class="champ"><label for="d-mot">Un mot de plus</label><textarea id="d-mot" placeholder="une envie, une contrainte, une question"></textarea></div></div>' +
      '<div class="synopsis" data-fond="sombre"><div class="colle"><div class="photo">' + img('dv', { sizes: '(max-width: 1000px) 100vw, 48vw' }) + '</div><div class="voile-plein"></div><div class="contenu">' +
      '<span class="etiq">Le synopsis</span><div class="syno" id="syno"></div><div class="envoi">' +
      (TEL ? '<a class="bt plein" id="bt-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt" id="bt-mail" href="#">Envoyer par courriel</a>' : '') +
      '<button class="bt" type="button" id="bt-copie">Copier le texte</button></div><p class="copie-ok" id="copie-ok" aria-live="polite"></p>' +
      '<p class="rien">Rien ne part tout seul' + NBSP + ': le message s’ouvre sur votre téléphone, vous le relisez, vous l’envoyez. Aucun paiement en ligne.</p></div></div></div></section></section>';
    return h;
  }

  function generique() {
    var pp = ['Les menus de mariage', 'Les plateaux-repas', 'Les menus des fêtes', 'Le brunch du dimanche', 'Les lieux partenaires', 'La galerie complète'];
    var cr = (F.credits || []).map(e).join(', ');
    return '<footer class="generique" data-fond="sombre"><div class="ouv"><div class="photo">' + img('pied') + '</div><div class="voile-plein"></div><p>Le lendemain, il reste les souvenirs. <span class="it">Et la salle rangée.</span></p></div>' +
      '<div class="credits"><div class="ligne"><span>Une réception</span><span>' + e(NOM) + '</span></div>' +
      '<div class="ligne"><span>En cuisine</span><span>' + (PRENOM ? e(PRENOM) : '<span class="vide">ici, votre nom</span>') + '</span></div>' +
      '<div class="ligne"><span>À</span><span>' + e(VILLE) + (F.dans ? ', ' + e(F.dans) : ' et alentours') + '</span></div>' +
      (TEL ? '<div class="ligne"><span>Téléphone</span><span><a href="' + TEL_LIEN + '">' + e(TEL) + '</a></span></div>' : '') +
      (F.mail ? '<div class="ligne"><span>Courriel</span><span><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></span></div>' : '') +
      '<div class="prochainement"><span class="etiq">Prochainement</span><h3>D’autres pages, autant que vous voulez.</h3><p>Votre site peut avoir autant de pages que vous le souhaitez. Par exemple' + NBSP + ':</p>' +
      '<div class="pages-plus">' + pp.map(function (p) { return '<span>' + p + '</span>'; }).join('') + '</div></div>' +
      (cr ? '<p class="photos">Photographies d’illustration (Pexels)' + NBSP + ': ' + cr + '.</p>' : '') +
      '<a class="sceau" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span><small>Site imaginé par Kazura, créateur de sites pour les indépendants</small></a></div>' +
      '<p class="legal">Mentions légales' + NBSP + ': ' + (F.siret ? 'SIRET ' + e(F.siret) : '<span class="vide">ici, votre SIRET</span>') + '. Les repères de quantités sont des usages du métier, indicatifs.</p></footer>' +
      '<p class="hors-site">Cette maquette vous plaît' + NBSP + '? <b>Répondez simplement au message.</b></p>';
  }

  // les bandes noires des changements de page
  function rideau() {
    return '<div class="rideau" aria-hidden="true"><i></i><i></i><small></small><b></b></div>';
  }

  D.body.insertAdjacentHTML('afterbegin', ponct(tete() + '<main id="contenu">' + pageAccueil() + pageDeroule() + pageFormules() + pageOccasions() + pageMaison() + pageDevis() + '</main>' + generique() + rideau()));

  // ---------- défilement doux ----------
  var lenis = null;
  if (!CALME && W.Lenis) {
    lenis = new W.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  function allerA(y, imm) { if (lenis) lenis.scrollTo(y, { immediate: !!imm, duration: imm ? 0 : 1.4 }); else W.scrollTo(0, y); }

  // ---------- apparitions ----------
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) x.target.classList.add('vu'); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function observer(racine) {
    qa('.ap, .mots, .cadre-ap', racine).forEach(function (el) {
      if (!io || CALME) { el.classList.add('vu'); return; }
      el.classList.remove('vu'); io.unobserve(el); io.observe(el);
    });
  }

  // ---------- mesures et effets au défilement (lus une fois, appliqués à chaque image) ----------
  var tete_ = q('#tete'), courante = null, zones = [], chaps = [], pys = [], pxs = [], vh = W.innerHeight, petit = W.innerWidth <= 640;
  function mesurer() {
    vh = W.innerHeight; petit = W.innerWidth <= 640;
    var y = W.scrollY, page = q('.page[data-page="' + courante + '"]');
    if (!page) return;
    zones = [];
    qa('[data-fond]', page).concat(qa('footer[data-fond]')).forEach(function (el) {
      var r = el.getBoundingClientRect(), f = el.getAttribute('data-fond');
      if (f === 'papier-haut' && W.innerWidth <= 1000) {
        // au téléphone, la photo passe au-dessus et le papier en dessous : deux zones
        var ph = el.querySelector('.scene, .montage'), rb = ph ? ph.getBoundingClientRect().bottom : r.top;
        zones.push({ t: r.top + y, b: rb + y, f: 'sombre', l: r.left }, { t: rb + y, b: r.bottom + y, f: 'papier', l: r.left });
      } else zones.push({ t: r.top + y, b: r.bottom + y, f: f, l: r.left });
    });
    zones = zones.filter(function (z) { return z.l < W.innerWidth * 0.3; }).sort(function (a, b) { return a.t - b.t; });
    chaps = qa('.chap', page).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, t: r.top + y, h: el.offsetHeight, cadre: q('.cadre', el), img: q('.cadre img', el), noir: q('.noir', el), deux: el.classList.contains('a-deux'), lu: false, d2: false };
    });
    pys = qa('[data-py] img', page).map(function (im) {
      var box = im.parentNode, r = box.getBoundingClientRect();
      return { el: im, t: r.top + y, h: box.offsetHeight, k: +box.getAttribute('data-py') };
    });
    pxs = qa('[data-px] img, .occ-plein .photo img', page).map(function (im) {
      var box = im.closest('[data-px]') || im.closest('.occ-plein'), r = box.getBoundingClientRect();
      return { el: im, t: r.top + y, h: box.offsetHeight, pano: !!im.closest('[data-px]') };
    });
    maj(true);
  }
  var demande = false;
  function onScroll() { if (!demande) { demande = true; requestAnimationFrame(function () { demande = false; maj(false); }); } }
  if (lenis) lenis.on('scroll', onScroll); else W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', function () { clearTimeout(mesurer.t); mesurer.t = setTimeout(mesurer, 160); });

  var etatTete = '';
  function maj() {
    var y = W.scrollY;
    // l'en-tête : plié après le haut de page, plein (papier) au-dessus d'une partie claire
    var sonde = y + 40, fond = 'sombre';
    for (var i = 0; i < zones.length; i++) { if (zones[i].t <= sonde && zones[i].b > sonde) fond = zones[i].f; }
    if (fond === 'papier-haut') fond = petit || W.innerWidth <= 1000 ? 'sombre' : 'papier';
    var et = (y > 30 ? 'plie ' : '') + (fond === 'papier' ? 'pleine' : '');
    if (et !== etatTete) { etatTete = et; tete_.classList.toggle('plie', y > 30); tete_.classList.toggle('pleine', fond === 'papier'); }
    if (CALME) return;
    // les plans du déroulé : du cinémascope au plein cadre, puis le fondu au noir
    for (var c = 0; c < chaps.length; c++) {
      var ch = chaps[c];
      if (y + vh < ch.t - 50 || y > ch.t + ch.h + 50) continue;
      var p = bornes((y - ch.t) / (ch.h - vh), 0, 1);
      var entree = bornes((y + vh - ch.t) / vh, 0, 1);  // 0 quand le plan apparaît en bas, 1 quand il touche le haut
      var o = bornes((p * 0.9 + entree * 0.35 - 0.2) / 0.55, 0, 1);
      o = o * o * (3 - 2 * o);
      var ih = (petit ? 9 : 15) * (1 - o), il = (petit ? 5 : 10) * (1 - o);
      ch.cadre.style.clipPath = 'inset(' + ih.toFixed(2) + '% ' + il.toFixed(2) + '% ' + ih.toFixed(2) + '% ' + il.toFixed(2) + '%)';
      ch.img.style.transform = 'scale(' + (1.16 - 0.1 * o - 0.05 * p).toFixed(4) + ')';
      var lu = p > 0.06 || o > 0.85;
      if (lu !== ch.lu) { ch.lu = lu; ch.el.classList.toggle('lu', lu); }
      if (ch.deux) { var d2 = p > 0.5; if (d2 !== ch.d2) { ch.d2 = d2; ch.el.classList.toggle('deux', d2); } }
      ch.noir.style.opacity = (bornes((p - 0.86) / 0.14, 0, 1) * 0.9).toFixed(3);
    }
    for (var k = 0; k < pys.length; k++) {
      var a = pys[k];
      if (y + vh < a.t || y > a.t + a.h) continue;
      var r = (y + vh - a.t) / (vh + a.h);
      a.el.style.transform = 'translate3d(0,' + ((r - 0.5) * a.h * 0.12 * a.k).toFixed(1) + 'px,0)';
    }
    for (var m = 0; m < pxs.length; m++) {
      var b = pxs[m];
      if (y + vh < b.t || y > b.t + b.h) continue;
      var s = bornes((y + vh - b.t) / (vh + b.h), 0, 1);
      b.el.style.transform = b.pano ? 'translate3d(' + ((0.5 - s) * 12).toFixed(2) + '%,0,0)' : 'scale(' + (1.12 - 0.12 * bornes(s * 1.4, 0, 1)).toFixed(4) + ')';
    }
  }

  // ---------- l'ouverture : le montage ----------
  var montageT = null, montageI = 0, ouvVisible = true;
  function legende(i) {
    var plans = qa('.ouverture .plan'), st = q('.sous-titre > span'), slot = plans[i].getAttribute('data-slot');
    if (!st) return;
    var l = estVos(slot) ? ['', ''] : LEG[slot];
    st.classList.add('part');
    setTimeout(function () { q('.etiq', st).textContent = l[0]; q('.txt', st).textContent = l[1]; st.classList.remove('part'); }, CALME ? 0 : 700);
  }
  function montage(go) {
    clearInterval(montageT);
    if (!go || CALME) return;
    montageT = setInterval(function () {
      if (!ouvVisible || courante !== 'accueil') return;
      var plans = qa('.ouverture .plan');
      plans[montageI].classList.remove('actif');
      montageI = (montageI + 1) % plans.length;
      var im = q('img', plans[montageI]);
      im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '';
      plans[montageI].classList.add('actif');
      legende(montageI);
    }, 6200);
  }
  var ouv = q('.ouverture');
  if (io) new IntersectionObserver(function (es) { ouvVisible = es[0].isIntersecting; ouv.classList.toggle('hors', !ouvVisible); }).observe(ouv);
  legende(0);

  // les occasions sur photo
  var salles = q('.salles'), sallesT = null, sallesI = 0, sallesMain = false;
  function salle(o) {
    qa('.salles .photo').forEach(function (p) { p.classList.toggle('actif', p.getAttribute('data-o') === o); });
    qa('.salles li a').forEach(function (a) { a.classList.toggle('actif', a.getAttribute('data-o') === o); });
    var p = q('.salles .legende p'); p.style.opacity = 0;
    setTimeout(function () { p.textContent = OCC[o].txt; p.style.opacity = 1; }, CALME ? 0 : 320);
    q('.salles .legende .lien').setAttribute('data-cible', 'o-' + o);
  }
  qa('.salles li a').forEach(function (a, i) {
    function choisir() { sallesMain = true; sallesI = i; salle(a.getAttribute('data-o')); }
    a.addEventListener('mouseenter', choisir); a.addEventListener('focus', choisir);
  });
  salle(OCCL[0]);
  if (io && !CALME) new IntersectionObserver(function (es) {
    clearInterval(sallesT);
    if (es[0].isIntersecting) sallesT = setInterval(function () { if (sallesMain) return; sallesI = (sallesI + 1) % OCCL.length; salle(OCCL[sallesI]); }, 4200);
  }, { threshold: 0.3 }).observe(salles);

  // ---------- le simulateur ----------
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return h + NBSP + 'h' + (m ? NBSP + m : ''); }
  function reperes(n, f, sous) {
    var plus = n > 150 ? 30 : 0;
    if (f === 'cocktail' && sous === 'dinatoire') return [
      [rng(n * 16, n * 20), 'pièces cocktail', '16 à 20 par invité, pour toute la soirée'],
      [rng(plafond(n / 25), plafond(n / 20)), 'serveurs conseillés', 'un pour 20 à 25 invités, plateaux en main'],
      [duree(120 + plus), 'de mise en place', 'avant l’arrivée des invités'],
      [fmt(plafond(n / 50)), n > 50 ? 'points de service' : 'point de service', 'un pour 50 invités, pour le chaud et les boissons']];
    if (f === 'cocktail') return [
      [rng(n * 8, n * 10), 'pièces cocktail', '8 à 10 par invité, avant un repas'],
      [rng(plafond(n / 30), plafond(n / 25)), 'serveurs conseillés', 'un pour 25 à 30 invités'],
      [duree(90 + plus), 'de mise en place', 'avant l’arrivée des invités'],
      [rng(plafond(n / 6), plafond(n / 4)), 'bouteilles de pétillant', 'une pour 4 à 6 invités, sur une heure et demie']];
    if (f === 'buffet') return [
      [rng(Math.round(n * 0.4), Math.round(n * 0.5)), 'kilos de mets', '400 à 500 g par invité, hors pain et dessert'],
      [rng(Math.max(2, Math.ceil(n / 20)), Math.max(2, Math.ceil(n / 15))), 'mètres de buffet', n > 120 ? 'en deux lignes de service, pour éviter l’attente' : 'un mètre pour 15 à 20 invités'],
      [rng(plafond(n / 40), plafond(n / 30)), n > 30 ? 'personnes en salle' : 'personne en salle', 'pour servir le chaud, réassortir, débarrasser'],
      [duree(120 + plus), 'de mise en place', 'la table, les réchauds, le froid']];
    if (f === 'repas-assis') return [
      [rng(Math.ceil(n / 10), Math.ceil(n / 8)), 'tables rondes', 'de 8 à 10 couverts'],
      [rng(plafond(n / 20), plafond(n / 15)), 'serveurs en salle', n >= 60 ? 'un pour 15 à 20 couverts, plus un maître d’hôtel' : 'un pour 15 à 20 couverts'],
      [fmt(n * 3), 'verres sur les tables', 'eau, vin, pétillant' + NBSP + ': trois par invité'],
      [duree(180 + plus) + ' à ' + duree(240 + plus), 'de mise en place', 'tables, nappage, couverts, avant les invités']];
    return [
      [rng(n * 6, n * 8), 'pièces sucrées et salées', '6 à 8 par invité, viennoiseries comprises'],
      [fmt(n * 2), 'boissons chaudes', 'deux tasses par invité, café et thé'],
      [rng(plafond(n / 50), plafond(n / 40)), n > 40 ? 'personnes en salle' : 'personne en salle', 'pour réassortir toute la matinée'],
      [duree(90 + plus), 'de mise en place', 'avant le réveil des invités']];
  }
  var rSimu = q('#r-simu'), rDevis = q('#r-devis');
  function remplir(r) { r.style.setProperty('--rempli', ((r.value - r.min) / (r.max - r.min) * 100).toFixed(1) + '%'); }
  function majSimu(anim) {
    var n = S.n, f = S.f;
    q('#n-simu').textContent = n; q('#n-devis').textContent = n;
    rSimu.value = n; rDevis.value = n; remplir(rSimu); remplir(rDevis);
    var sous = q('.sous');
    sous.innerHTML = f === 'cocktail' ? '<button type="button" data-s="aperitif" aria-pressed="' + (S.sous === 'aperitif') + '">En apéritif, avant un repas</button><button type="button" data-s="dinatoire" aria-pressed="' + (S.sous === 'dinatoire') + '">Dînatoire, toute la soirée</button>' : '';
    q('.reperes').innerHTML = reperes(n, f, S.sous).map(function (r) { return '<div class="repere"><b>' + r[0] + '</b><span>' + r[1] + '</span><small>' + ponct(r[2]) + '</small></div>'; }).join('');
    qa('.onglets button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f); });
    qa('.simu .scene .photo').forEach(function (p) { p.classList.toggle('actif', p.getAttribute('data-f') === f); });
    var z = (1.34 - 0.34 * (n - 10) / 290).toFixed(3);
    qa('.simu .scene .photo img').forEach(function (im) { im.style.setProperty('--z', z); });
    q('.leg-t').textContent = FORM[f].nom + (f === 'cocktail' ? (S.sous === 'dinatoire' ? ' dînatoire' : ' en apéritif') : '') + ', ' + n + ' invités';
    q('.leg-s').textContent = 'Des repères, ajustés ensuite sur devis.';
    q('#bt-simu').textContent = 'Demander un devis pour ' + n + ' invités';
  }
  rSimu.addEventListener('input', function () { S.n = +rSimu.value; majSimu(); majSyno(); });
  rDevis.addEventListener('input', function () { S.n = +rDevis.value; majSimu(); majSyno(); });
  q('.onglets').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; S.f = b.getAttribute('data-f'); majSimu(); });
  q('.sous').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; S.sous = b.getAttribute('data-s'); majSimu(); });
  q('#bt-simu').addEventListener('click', function () {
    S.formules = [S.f]; regler('formules', S.formules);
  });

  // ---------- la demande : le synopsis ----------
  function regler(champ, vals) {
    qa('.choix[data-champ="' + champ + '"] button').forEach(function (b) { b.setAttribute('aria-pressed', vals.indexOf(b.getAttribute('data-v')) >= 0); });
    majSyno();
  }
  qa('.choix').forEach(function (ch) {
    var champ = ch.getAttribute('data-champ'), multi = ch.hasAttribute('data-multi');
    ch.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v');
      if (multi) {
        var l = S[champ], i = l.indexOf(v);
        if (i >= 0) l.splice(i, 1); else l.push(v);
        if (champ === 'formules') { if (v === '?') S.formules = l.indexOf('?') >= 0 ? ['?'] : l; else S.formules = l.filter(function (x) { return x !== '?'; }); }
        regler(champ, S[champ]);
      } else { S[champ] = S[champ] === v ? '' : v; regler(champ, [S[champ]]); }
    });
  });
  [['#d-date', 'date'], ['#d-lieu', 'lieu'], ['#d-prenom', 'prenom'], ['#d-mot', 'mot']].forEach(function (x) {
    var el = q(x[0]); el.addEventListener('input', function () { S[x[1]] = el.value.trim(); majSyno(); });
  });
  function dateLongue(v) {
    if (!v) return '';
    var d = new Date(v + 'T12:00:00');
    if (isNaN(d)) return v;
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function formuleTxt() {
    var l = S.formules.filter(function (f) { return FORM[f]; }).map(function (f) { return FORM[f].court + (f === 'cocktail' && S.sous === 'dinatoire' && S.formules.length === 1 ? ' dînatoire' : ''); });
    if (!l.length) return S.formules.indexOf('?') >= 0 ? 'la formule reste à choisir' : '';
    if (l.length === 1) return l[0];
    return l.slice(0, -1).join(', ') + ', puis ' + l[l.length - 1];
  }
  function libelles(champ, vals) { return vals.map(function (v) { var b = q('.choix[data-champ="' + champ + '"] button[data-v="' + v + '"]'); return b ? b.textContent.toLowerCase() : v; }); }
  var avant = {};
  function message() {
    var occ = S.occ ? (OCC[S.occ] ? OCC[S.occ].msg : 'une fête') : 'une réception';
    var t = 'Bonjour ' + NOM + ',\nJe prépare ' + occ + (S.date ? ' le ' + dateLongue(S.date) : '') + (S.lieu ? ', ' + aLieu(S.lieu) : '') + '.\n';
    t += 'Nous serons environ ' + S.n + ' invités.\n';
    var fo = formuleTxt(); if (fo) t += 'Formule envisagée : ' + fo + '.\n';
    if (S.options.length) t += 'À prévoir : ' + libelles('options', S.options).join(', ') + '.\n';
    if (S.regimes.length) t += 'Régimes : ' + libelles('regimes', S.regimes).join(', ') + '.\n';
    if (S.mot) t += S.mot + '\n';
    t += 'Pourriez-vous m’envoyer un devis ?\n' + (S.prenom || '');
    return t.trim();
  }
  function majSyno() {
    var occ = S.occ ? (OCC[S.occ] ? OCC[S.occ].court : 'Une fête') : 'Votre réception';
    var lignes = [
      ['o', e(occ) + ','],
      ['d', S.date ? 'le ' + e(dateLongue(S.date)) + ',' : '<em>à une date à fixer</em>,'],
      ['l', S.lieu ? e(aLieu(S.lieu)) + '.' : '<em>lieu à préciser</em>.'],
      ['n', S.n + ' invités' + (formuleTxt() ? ', ' + e(formuleTxt()) : '') + '.']
    ];
    var pet = [];
    if (S.options.length) pet.push('À prévoir' + NBSP + ': ' + libelles('options', S.options).join(', ') + '.');
    if (S.regimes.length) pet.push('Régimes' + NBSP + ': ' + libelles('regimes', S.regimes).join(', ') + '.');
    if (S.prenom) pet.push('Demande de ' + e(S.prenom) + '.');
    var box = q('#syno');
    if (!box.children.length) box.innerHTML = lignes.map(function (l) { return '<span data-k="' + l[0] + '"></span>'; }).join('') + '<span class="petit" data-k="p"></span>';
    lignes.concat([['p', pet.join(' ')]]).forEach(function (l) {
      if (avant[l[0]] === l[1]) return;
      var s = q('[data-k="' + l[0] + '"]', box); s.innerHTML = l[1];
      if (avant[l[0]] !== undefined && !CALME) { s.classList.remove('change'); void s.offsetWidth; s.classList.add('change'); }
      avant[l[0]] = l[1];
    });
    var txt = message(), enc = encodeURIComponent(txt);
    var sms = q('#bt-sms'), mail = q('#bt-mail');
    if (sms) sms.href = 'sms:' + TEL.replace(/[^\d+]/g, '') + '?&body=' + enc;
    if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de devis' + (S.date ? ' pour le ' + dateLongue(S.date) : '')) + '&body=' + enc;
  }
  q('#bt-copie').addEventListener('click', function () {
    var t = message(), ok = q('#copie-ok');
    function fait() { ok.textContent = 'Texte copié. Collez-le dans votre message.'; setTimeout(function () { ok.textContent = ''; }, 4000); }
    if (navigator.clipboard && W.isSecureContext) navigator.clipboard.writeText(t).then(fait, repli); else repli();
    function repli() { var a = D.createElement('textarea'); a.value = t; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); fait(); } catch (x) {} a.remove(); }
  });

  // ---------- les pages et la transition (bandes du cinémascope) ----------
  function nomDe(h) { h = (h || '').replace('#', ''); return PAGES.some(function (p) { return p[0] === h; }) ? h : null; }
  function montrer(nom, cible) {
    courante = nom;
    qa('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== nom; });
    qa('.nav a, .menu-tel nav a').forEach(function (a) { if (a.getAttribute('href') === '#' + nom) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    D.title = (nom === 'accueil' ? NOM + ', ' + met + ' à ' + VILLE : TITRES[nom] + ', ' + NOM);
    allerA(0, true); W.scrollTo(0, 0);
    if (lenis) lenis.resize();
    var page = q('.page[data-page="' + nom + '"]');
    observer(page);
    montage(nom === 'accueil');
    requestAnimationFrame(function () {
      mesurer();
      if (cible) { var el = D.getElementById(cible); if (el) { var y = el.getBoundingClientRect().top + W.scrollY - (cible.indexOf('c-') === 0 ? 0 : 60); allerA(y, true); W.scrollTo(0, y); maj(); } }
    });
  }
  var enCours = false;
  function aller(nom, cible, sansHist) {
    if (enCours) return;
    if (!sansHist && location.hash !== '#' + nom) { try { history.pushState(null, '', '#' + nom); } catch (x) {} }
    fermerMenu();
    if (nom === courante && !cible) { allerA(0); return; }
    if (nom === courante && cible) { var el = D.getElementById(cible); if (el) allerA(el.getBoundingClientRect().top + W.scrollY - (cible.indexOf('c-') === 0 ? 0 : 60)); return; }
    var rid = q('.rideau');
    if (CALME || !rid.animate) { montrer(nom, cible); return; }
    enCours = true;
    var bars = qa('i', rid), titre = q('b', rid), pet = q('small', rid);
    titre.textContent = NOM; pet.textContent = met + ' à ' + VILLE; // 10/12 : le rideau ne répète plus le mot de l'onglet
    rid.classList.add('actif');
    var ease = 'cubic-bezier(.7,0,.25,1)';
    bars.forEach(function (b) { b.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 620, easing: ease, fill: 'forwards' }); });
    [titre, pet].forEach(function (t, i) { t.animate([{ opacity: 0, transform: 'translateY(' + (i ? 0 : -40) + '%) translateY(8px)' }, { opacity: 1, transform: 'translateY(' + (i ? 0 : -50) + '%)' }], { duration: 520, delay: 380, easing: 'ease-out', fill: 'forwards' }); });
    setTimeout(function () { montrer(nom, cible); }, 760);
    setTimeout(function () {
      [titre, pet].forEach(function (t) { t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'ease-in', fill: 'forwards' }); });
      bars.forEach(function (b) { b.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 760, delay: 220, easing: ease, fill: 'forwards' }); });
    }, 1180);
    setTimeout(function () { rid.classList.remove('actif'); enCours = false; }, 2200);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1), nom = nomDe(h);
    if (a.hasAttribute('data-occ')) { S.occ = a.getAttribute('data-occ'); regler('occ', [S.occ]); }
    if (a.hasAttribute('data-formule')) { S.formules = [a.getAttribute('data-formule')]; regler('formules', S.formules); }
    if (nom) { ev.preventDefault(); aller(nom, a.getAttribute('data-cible')); return; }
    var el = h && D.getElementById(h);
    if (el) { ev.preventDefault(); allerA(el.getBoundingClientRect().top + W.scrollY - (h.indexOf('c-') === 0 ? 0 : 60)); }
    else if (h === '') ev.preventDefault();
  });
  W.addEventListener('popstate', function () { aller(nomDe(location.hash) || 'accueil', null, true); });

  // menu du téléphone
  var menu = q('#menu-tel'), btMenu = q('.bt-menu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () { menu.classList.add('ouvert'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); q('.fermer', menu).focus(); });
  q('.fermer', menu).addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  // ---------- démarrage ----------
  majSimu(); regler('formules', S.formules);
  var depart = nomDe(location.hash) || 'accueil';
  if (!nomDe(location.hash) && location.hash.length > 1 && D.getElementById(location.hash.slice(1))) depart = null;
  montrer(depart || 'accueil');
  function pret() { ouv.classList.add('pret'); }
  /* ---------------- Ouverture : une fente de cinémascope s'ouvre sur le premier plan, puis les bandes noires s'écartent ----------------
     html.chargement (posée par la page) : l'écran est noir, comme une salle avant la séance. Une fente horizontale s'ouvre
     sur la vraie photo de l'accueil (le premier plan du montage, déjà en mouvement) jusqu'au format cinémascope, pendant que
     le compteur du film défile sous l'image avec le métier et la ville. Puis les bandes noires s'écartent jusqu'au plein
     cadre (le geste des plans du site et des changements de page), le titre et l'en-tête arrivent.
     Il attend les polices et la première photo (0,8 s au moins, 2,5 s au plus).
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms). */
  W.OUVERTURE = (function () {
    if (!H.classList.contains('chargement')) return null;
    var page = q('.page:not([hidden])'), hero = page && q('.ouverture', page), mont = hero && q('.montage', hero), im = mont && q('.plan.actif img', mont);
    if (!mont) { H.classList.remove('chargement'); return null; }
    var TL = 1350, TT = 1000, MAX = 2500;
    var ov = D.createElement('div'); ov.className = 'chg'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<i class="chg-b"></i><i class="chg-b"></i><i class="chg-b"></i><i class="chg-b"></i>' +
      '<span class="etiq chg-l">' + e(METIER) + ' à ' + e(VILLE) + '</span><span class="etiq chg-tc">00:00:00:00</span>';
    D.body.appendChild(ov);
    var bd = qa('.chg-b', ov), lb = q('.chg-l', ov), tc = q('.chg-tc', ov);
    var pretOk = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now();
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var doux = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var lerp = function (a, b, x) { return a + (b - a) * x; };
    var deux = function (n) { return (n < 10 ? '0' : '') + n; };
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null, im && im.decode ? im.decode().catch(function () {}) : null];
    Promise.all(attentes).then(function () { pretOk = true; });
    function boite(el, x, y, w, h) { el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; el.style.width = Math.max(0, w).toFixed(1) + 'px'; el.style.height = Math.max(0, h).toFixed(1) + 'px'; }
    function dessine(t) {
      var vw = innerWidth, vh = innerHeight, M = mont.getBoundingClientRect();
      var x0 = Math.max(0, M.left), x1 = Math.min(vw, M.right), y0 = Math.max(0, M.top), y1 = Math.min(vh, M.bottom), cy = (y0 + y1) / 2;
      // la fente : un trait de lumière qui s'ouvre jusqu'au format cinémascope (2,39 : 1) pendant le chargement
      var bande = Math.min((y1 - y0) * .46, Math.max((x1 - x0) / 2.39, vh * .26));
      var h = 1.5 + (bande - 1.5) * doux(dans(90, TL * .92, t));
      // puis les bandes noires s'écartent jusqu'au plein cadre
      var o = ease(dans(TL, TL + TT * .9, t));
      var L = lerp(x0, 0, o), R = lerp(x1, vw, o), T = lerp(cy - h / 2, 0, o), Bo = lerp(cy + h / 2, vh, o);
      boite(bd[0], 0, 0, vw, T); boite(bd[1], 0, Bo, vw, vh - Bo);
      boite(bd[2], 0, T - 1, L, Bo - T + 2); boite(bd[3], R, T - 1, vw - R, Bo - T + 2);
      // sous l'image : le métier et la ville, le compteur du film (24 images par seconde)
      var a = dans(120, 420, t) * (1 - dans(TL, TL + 260, t)), a2 = (.7 + .3 * dans(120, 420, t)) * (1 - dans(TL, TL + 260, t)), f = Math.floor(t / 1000 * 24);
      tc.textContent = '00:00:' + deux(Math.floor(f / 24)) + ':' + deux(f % 24);
      // le compteur au-dessus de la fente, à droite ; le métier et la ville dessous, à gauche
      var mg = Math.min(48, Math.max(18, (x1 - x0) * .04)), ly = cy + h / 2 + 16 + 30 * o, ty = cy - h / 2 - 16 - tc.offsetHeight - 30 * o;
      lb.style.transform = 'translate(' + (x0 + mg).toFixed(1) + 'px,' + ly.toFixed(1) + 'px)';
      tc.style.transform = 'translate(' + (x1 - mg - tc.offsetWidth).toFixed(1) + 'px,' + ty.toFixed(1) + 'px)';
      lb.style.opacity = a.toFixed(3); tc.style.opacity = a2.toFixed(3);
    }
    function ouvrir() { if (ouvert) return; ouvert = true; H.classList.remove('chargement'); H.classList.add('ouvre'); pret(); montage(true); }
    function finir() {
      if (fin) return; fin = true;
      H.classList.remove('chargement', 'ouvre');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // la fente tient, presque ouverte, tant que la photo et les polices ne sont pas prêtes (2,5 s au plus)
      if (!pretOk && now - debut < MAX - TT && t + dt > TL * .95) t = TL * .95; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; pretOk = true; t = ms;
      if (t >= TL) {
        ouvrir(); getComputedStyle(D.body).opacity;
        (D.getAnimations ? D.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = Math.min(t - TL, 5000); } catch (x) {} });
      }
      dessine(Math.min(t, TL + TT - 1));
      return t;
    }
    if (lenis) lenis.stop();
    ov.addEventListener('click', function () { if (t < TL) t = TL; });
    var mImg = location.search.match(/[?&]image=(\d+)/);
    dessine(0);
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (!W.OUVERTURE) setTimeout(pret, 60);
})();

/* 10/12 : les questions (details) s'ouvrent et se ferment en glissant, jamais d'un coup ; et les « ? : ! ; » ne partent
   jamais seuls à la ligne (espace insécable fine avant, comme dans un livre). */
(function () {
  var calme = /[?&]calme=1/.test(location.search);
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || calme || !s.parentElement.animate) return;
    var d = s.parentElement;
    ev.preventDefault();
    var ouvrir = !(d.open && !d._ferme);
    if (d._anim) d._anim.cancel();
    var h0 = d.getBoundingClientRect().height;
    d.open = true; d._ferme = !ouvrir;
    var hPlein = d.scrollHeight + (d.offsetHeight - d.clientHeight);
    var hFerme = s.getBoundingClientRect().height + (d.offsetHeight - d.clientHeight);
    var h1 = ouvrir ? hPlein : hFerme;
    d.style.overflow = 'hidden';
    var a = d._anim = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: Math.min(820, 380 + Math.abs(h1 - h0) * 1.4), easing: 'cubic-bezier(.22,1,.36,1)' });
    a.onfinish = function () { d._anim = null; d.style.overflow = ''; if (!ouvrir) d.open = false; d._ferme = false; };
    a.oncancel = function () { d.style.overflow = ''; };
  }, true);
  var RE = /([^\s\u00a0\u202f]) ([?!:;\u00bb])|(\u00ab) |^ ([?!:;\u00bb])/g;
  function fixer(n) {
    var tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t;
    while ((t = tw.nextNode())) {
      var p = t.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
      var v = t.nodeValue; if (v.indexOf(' ') < 0) continue;
      var w = v.replace(RE, function (m, a, b, c, d) { return d ? '\u202f' + d : c ? c + '\u202f' : a + '\u202f' + b; });
      if (w !== v) t.nodeValue = w;
    }
  }
  function lancer() {
    fixer(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') { if (m.target.parentNode) fixer(m.target.parentNode); } else m.addedNodes.forEach(function (x) { if (x.nodeType === 1 || x.nodeType === 3) fixer(x.nodeType === 3 ? x.parentNode || document.body : x); }); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer); else lancer();
})();
