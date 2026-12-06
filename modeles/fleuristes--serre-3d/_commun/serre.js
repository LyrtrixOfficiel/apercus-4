/* Famille « fleuristes, DA La serre » (3D, 04/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py) autour de la scène 3D de _commun/serre-scene.js.
   L'idée : une serre de fleuriste en verre et en fer, un matin d'hiver. La caméra entre dans la serre au défilement et
   passe d'un coin à l'autre : chaque coin est une page (les seaux des bouquets, la table où l'on compose, l'arche des
   mariages, le coin calme du deuil, l'établi des plantes, le comptoir de la boutique). Le volet Bonjour s'écrit du doigt
   dans la buée d'une vitre. Les vraies photos (Pexels, ou celles du fleuriste) vivent dans des panneaux de verre dépoli
   cerclés de fer, au-dessus de la scène ; le texte n'est jamais posé à même la 3D.
   Un moment interactif qui a du sens : composer son bouquet (3 ou 4 fleurs, un papier), il se forme en 3D sur la table et
   part avec la demande par SMS ou par mail, depuis le téléphone du visiteur. Rien n'est envoyé tout seul.
   Ne lit jamais prefers-reduced-motion : ?calme=1 adoucit, ?sansbonjour saute le volet.
   Essais : ?palette=aube|givre|soleil-bas|brume|avant-jour  ?polices=givre|fonte|verriere  ?dispo=a|b|c  ?date=2027-05-01  ?sans3d */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function heure(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var calme = H.classList.contains('calme');

  /* ---------------- les forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z-]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var PALETTE = H.getAttribute('data-palette') || F.ambiance || 'givre';
  var COTE = DISPO === 'c' ? 'droite' : 'gauche';
  H.classList.add('cote-' + COTE);
  var GRAINE = F.graine || 7;

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, PERSO = (F.photos || []).slice();
  var ALT = { serre: 'L’intérieur d’une serre', seaux: 'Des seaux de fleurs coupées', mains: 'Des mains qui composent un bouquet', mariage: 'Des fleurs de mariage',
    deuil: 'Des fleurs blanches', plantes: 'Des plantes en pot', livraison: 'Un bouquet emballé', hiver: 'Le givre, un matin d’hiver', fleurs: 'Une fleur coupée' };
  function srcDe(k) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    var s = srcDe(k);
    var a = alt || (typeof k === 'object' ? 'Une création de ' + (F.nom || 'la boutique') : ALT[k.split('-')[0]] || '');
    return '<img src="' + e(s) + '.webp" srcset="' + e(s) + '-800.webp 800w, ' + e(s) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 40vw') +
      '" alt="' + e(a) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  /* une photo derrière les petits-bois de fer d'une fenêtre de serre (n colonnes x m rangs de carreaux) */
  function fenetre(k, cls, tailles, bois, alt) {
    if (!k) return '';
    var b = bois || [2, 2], c = '';
    for (var i = 1; i < b[0]; i++) c += '<i class="pb v" style="left:' + (i * 100 / b[0]) + '%"></i>';
    for (var j = 1; j < b[1]; j++) c += '<i class="pb h" style="top:' + (j * 100 / b[1]) + '%"></i>';
    return '<div class="fenetre rv ' + (cls || '') + (typeof k === 'object' ? ' perso' : '') + '">' + img(k, alt, tailles) + c + '<i class="givre-b"></i></div>';
  }
  function illu(k) { return k && typeof k !== 'object' ? '<span class="illu">photo d’illustration</span>' : ''; }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(cat, i) { var l = P[cat] || []; return l.length ? l[i % l.length] : null; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les mots du fleuriste ---------------- */
  var nom = F.nom || 'Votre boutique', ville = F.ville || '', qui = F.prenom || '';
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var adr = F.adresse || '';
  var tel = F.tel || '', telLien = tel ? 'href="tel:' + e(F.telLien) + '"' : '';
  var HOR = F.horaires || null;
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

  /* ---------------- la date (réelle, ou ?date= pour essayer) ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11, 0) : new Date(); })();
  var MAINT = (function () {
    var j = AUJ.getDay(), h = AUJ.getHours() + AUJ.getMinutes() / 60;
    if (!/[?&]date=/.test(Q)) try {
      var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
      j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday); h = (+o.hour) + (+o.minute) / 60;
    } catch (x) {}
    return { j: j, h: h };
  })();
  var MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var MOIS = [
    [['Anémones', 'Anemone coronaria'], ['Renoncules', 'Ranunculus asiaticus'], ['Hellébores', 'Helleborus'], ['Amaryllis', 'Hippeastrum'], ['Tulipes', 'Tulipa']],
    [['Mimosa', 'Acacia dealbata'], ['Tulipes', 'Tulipa'], ['Anémones', 'Anemone coronaria'], ['Renoncules', 'Ranunculus asiaticus'], ['Jacinthes', 'Hyacinthus orientalis']],
    [['Tulipes', 'Tulipa'], ['Renoncules', 'Ranunculus asiaticus'], ['Jonquilles', 'Narcissus'], ['Anémones', 'Anemone coronaria'], ['Branches de cerisier', 'Prunus']],
    [['Tulipes', 'Tulipa'], ['Lilas', 'Syringa vulgaris'], ['Renoncules', 'Ranunculus asiaticus'], ['Muguet', 'Convallaria majalis'], ['Anémones', 'Anemone coronaria']],
    [['Pivoines', 'Paeonia lactiflora'], ['Muguet', 'Convallaria majalis'], ['Lilas', 'Syringa vulgaris'], ['Roses de jardin', 'Rosa'], ['Alliums', 'Allium']],
    [['Pivoines', 'Paeonia lactiflora'], ['Roses', 'Rosa'], ['Hortensias', 'Hydrangea macrophylla'], ['Pois de senteur', 'Lathyrus odoratus'], ['Campanules', 'Campanula']],
    [['Tournesols', 'Helianthus annuus'], ['Hortensias', 'Hydrangea macrophylla'], ['Lavande', 'Lavandula'], ['Dahlias', 'Dahlia'], ['Zinnias', 'Zinnia elegans']],
    [['Dahlias', 'Dahlia'], ['Tournesols', 'Helianthus annuus'], ['Zinnias', 'Zinnia elegans'], ['Glaïeuls', 'Gladiolus'], ['Lisianthus', 'Eustoma']],
    [['Dahlias', 'Dahlia'], ['Roses d’automne', 'Rosa'], ['Asters', 'Aster'], ['Amarantes', 'Amaranthus'], ['Hortensias', 'Hydrangea macrophylla']],
    [['Dahlias', 'Dahlia'], ['Chrysanthèmes', 'Chrysanthemum'], ['Baies de millepertuis', 'Hypericum'], ['Physalis', 'Physalis alkekengi'], ['Feuillages d’automne', 'Quercus, Cotinus']],
    [['Chrysanthèmes', 'Chrysanthemum'], ['Amaryllis', 'Hippeastrum'], ['Hellébores', 'Helleborus'], ['Houx', 'Ilex aquifolium'], ['Eucalyptus', 'Eucalyptus']],
    [['Amaryllis', 'Hippeastrum'], ['Roses de Noël', 'Helleborus niger'], ['Branches de sapin', 'Abies'], ['Houx', 'Ilex aquifolium'], ['Mimosa, dès la fin du mois', 'Acacia dealbata']]
  ];
  var MOIS_ICI = MOIS[AUJ.getMonth()];
  function paques(a) { var b = a % 19, c = Math.floor(a / 100), d = a % 100, f = Math.floor(c / 4), g = c % 4, h = Math.floor((c + 8) / 25), i = Math.floor((c - h + 1) / 3), k = (19 * b + c - f - i + 15) % 30, l = Math.floor(d / 4), m = d % 4, n = (32 + 2 * g + 2 * l - k - m) % 7, o = Math.floor((b + 11 * k + 22 * n) / 451), mo = Math.floor((k + n - 7 * o + 114) / 31), j = ((k + n - 7 * o + 114) % 31) + 1; return new Date(a, mo - 1, j); }
  function dimanche(a, mois, rang) { var d = new Date(a, mois, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (rang - 1)); return d; }
  function dernierDimanche(a, mois) { var d = new Date(a, mois + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function fetes(a) {
    var meres = dernierDimanche(a, 4), pent = paques(a); pent.setDate(pent.getDate() + 49);
    if (meres.getMonth() === pent.getMonth() && meres.getDate() === pent.getDate()) meres = dimanche(a, 5, 1);
    return [
      { n: 'La Saint-Valentin', d: new Date(a, 1, 14), t: 'Des roses rouges, ou tout simplement ses fleurs préférées.' },
      { n: 'La fête des grands-mères', d: dimanche(a, 2, 1), t: 'Un bouquet de printemps, ou une plante qui dure.' },
      { n: 'Le 1er mai', d: new Date(a, 4, 1), t: 'Le brin de muguet, qui porte bonheur.' },
      { n: 'La fête des mères', d: meres, t: 'Le grand jour des fleuristes : on commande quelques jours avant.' },
      { n: 'La fête des pères', d: dimanche(a, 5, 3), t: 'Une plante, un bouquet champêtre, pourquoi pas.' },
      { n: 'La Toussaint', d: new Date(a, 10, 1), t: 'Les chrysanthèmes et les compositions pour fleurir les tombes.' },
      { n: 'Noël', d: new Date(a, 11, 25), t: 'Amaryllis, houx, sapin : la table et la porte en fête.' }
    ];
  }
  var jour0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var PROCHAINES = fetes(AUJ.getFullYear()).concat(fetes(AUJ.getFullYear() + 1)).filter(function (x) { return x.d >= jour0; }).slice(0, 4);
  function dans(d) { var n = Math.round((d - jour0) / 864e5); return n === 0 ? 'c’est aujourd’hui' : n === 1 ? 'c’est demain' : 'dans ' + n + ' jours'; }

  /* ---------------- les horaires (OpenStreetMap, à confirmer) ---------------- */
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  function plages(j) { return HOR ? (HOR[j] || HOR[String(j)] || null) : null; }
  function texteJour(j) { var p = plages(j); if (!p || !p.length) return 'Fermé'; return p.map(function (x) { return heure(x[0]) + ' à ' + heure(x[1]); }).join(', '); }
  var ETAT = (function () {
    if (!HOR) return null;
    var p = plages(MAINT.j) || [];
    for (var i = 0; i < p.length; i++) if (MAINT.h >= p[i][0] && MAINT.h < p[i][1]) return { oui: true, t: 'Ouvert en ce moment, jusqu’à ' + heure(p[i][1]) };
    for (i = 0; i < p.length; i++) if (MAINT.h < p[i][0]) return { oui: false, t: 'Fermé pour l’instant, ouvre à ' + heure(p[i][0]) };
    for (var k = 1; k <= 7; k++) { var j = (MAINT.j + k) % 7, q = plages(j); if (q && q.length) return { oui: false, t: 'Fermé pour l’instant, ouvre ' + (k === 1 ? 'demain' : JOURS[j].toLowerCase()) + ' à ' + heure(q[0][0]) }; }
    return null;
  })();
  var NB_JOURS = HOR ? ORDRE.filter(function (j) { var p = plages(j); return p && p.length; }).length : 0;

  /* ================= les pages : une par coin de la serre ================= */
  var PAGES = [
    { id: 'accueil', nom: 'La serre', coin: 'Devant la porte' },
    { id: 'bouquets', nom: 'Bouquets', coin: 'Le coin des seaux' },
    { id: 'composer', nom: 'Composer', coin: 'La table du milieu' },
    { id: 'mariages', nom: 'Mariages', coin: 'Sous l’arche' },
    { id: 'deuil', nom: 'Deuil', coin: 'Le coin calme' },
    { id: 'plantes', nom: 'Plantes', coin: 'Sur l’établi' },
    { id: 'boutique', nom: 'La boutique', coin: 'Au comptoir' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function pageDe(id) { return PAGES[IDS.indexOf(id)] || PAGES[0]; }
  function etiq(t, cls) { return '<p class="etiq ap ' + (cls || '') + '"><span>' + t + '</span></p>'; }
  function titre(t, cls) { return '<h2 class="titre mots ' + (cls || '') + '">' + t + '</h2>'; }
  function vitre(contenu, cls) { return '<section class="vitre-s ' + (cls || '') + '"><div class="vitre">' + contenu + '</div></section>'; }
  function fen(contenu, cls, h) { return '<section class="fen ' + (cls || '') + '"' + (h ? ' style="--h:' + h + '"' : '') + '><div class="fen-in">' + (contenu || '') + '</div></section>'; }
  function legende(t) { return '<div class="leg-scene ap"><p>' + t + '</p></div>'; }
  var BTN_TEL = tel ? '<a class="btn creux" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '';

  /* ---------- l'accueil : devant la porte, puis on entre ---------- */
  var faits = [];
  if (F.creation) faits.push('<li><b>' + e(F.creation) + '</b><span>l’année d’ouverture</span></li>');
  if (NB_JOURS) faits.push('<li><b>' + NB_JOURS + ' jours</b><span>sur 7, la porte est ouverte</span></li>');
  if (F.communes && F.communes.length) faits.push('<li><b>' + F.communes.length + ' communes</b><span>livrées autour ' + (ville ? 'de ' + e(ville) : '') + '</span></li>');
  var bPh = [sienne() || tire('seaux', 0), sienne() || tire('mains', 0)];
  var resteP = PERSO.slice(persoPris);
  var creations = resteP.length >= 2 ? resteP.slice(0, 6) : [];
  persoPris += creations.length;

  var accueil =
    fen('<div class="heros-t">' +
        '<p class="etiq ap"><span>Fleuriste ' + e(aVille) + '</span></p>' +
        '<h1 class="nom mots" id="nom" aria-label="' + e(nom) + '"></h1>' +
        '<p class="h-dit ap d2">Bouquets de saison, mariages, deuil, plantes et livraison. <b>Une serre de fleurs fraîches' + (adr ? ', au ' + e(adr) : (ville ? ', ' + e(aVille) : '')) + '.</b></p>' +
        '<div class="cta ap d3"><a class="btn" href="#composer">Composer un bouquet</a>' + (BTN_TEL || '<a class="btn creux" href="#boutique">Venir à la boutique</a>') + '</div>' +
      '</div><p class="entrer ap d3" aria-hidden="true"><span>Défilez pour entrer</span><i></i></p>', 'heros', '100svh') +
    fen(legende('Dehors, le givre. Dedans, <em>la buée sur les vitres</em> et le parfum du mimosa.'), 'basse', '115svh') +
    vitre(
      '<div class="g2"><div>' + etiq('La boutique') + titre('Des fleurs fraîches, <em>chaque matin</em>') +
        (F.description ? '<blockquote class="cite ap">« ' + e(F.description) + ' »</blockquote><p class="doux ap">' + e(qui || nom) + '</p>'
          : '<p class="p ap">Un bouquet pour dire merci, une plante pour la maison, les fleurs d’un mariage ou celles d’un dernier au revoir&nbsp;: dites ce que vous imaginez, il se compose avec ce que la saison offre de plus beau.</p>') +
        (faits.length ? '<ul class="faits ap">' + faits.join('') + '</ul>' : '') + '</div>' +
      '<figure class="duo">' + fenetre(bPh[0], 'grand', '(max-width: 900px) 90vw, 26vw', [2, 3]) + fenetre(bPh[1], 'petit d1', '(max-width: 900px) 50vw, 14vw', [1, 2]) +
        '<figcaption class="leg">' + (typeof bPh[0] === 'object' ? '<em>À la boutique</em>' : illu(bPh[0])) + '</figcaption></figure></div>') +
    fen(legende('Au fond, chaque coin de la serre <em>a son métier</em>.'), 'haute', '80svh') +
    vitre(etiq('Les coins de la serre') + titre('Faire <em>le tour</em>') +
      '<nav class="coins" aria-label="Les pages du site">' + PAGES.slice(1).map(function (p, i) {
        var d = { bouquets: 'les seaux du jour, quatre façons de faire', composer: 'trois ou quatre fleurs, un papier, et c’est parti', mariages: 'du bouquet de la mariée à la salle', deuil: 'des fleurs pour dire au revoir', plantes: 'selon la lumière de chez vous', boutique: 'horaires, livraison, venir' }[p.id];
        return '<a class="coin ap d' + (i % 3) + '" href="#' + p.id + '"><span class="c-coin">' + p.coin + '</span><span class="c-nom">' + p.nom + '</span><span class="c-d">' + d + '</span><i class="fleche" aria-hidden="true"></i></a>';
      }).join('') + '</nav>') +
    vitre('<div class="g2 saison"><div>' + etiq('La saison') + titre('En ' + MOIS_NOMS[AUJ.getMonth()] + ', <em>à la serre</em>') +
        '<p class="p ap">Ce qui arrive en ce moment chez les fleuristes, selon les producteurs et les arrivages. Les fleurs de saison sont plus belles, et elles tiennent plus longtemps.</p></div>' +
      '<ul class="tags">' + MOIS_ICI.map(function (x, i) { return '<li class="tag ap d' + (i % 4) + '"><b>' + e(x[0]) + '</b><i>' + e(x[1]) + '</i></li>'; }).join('') + '</ul></div>') +
    (creations.length ? vitre(etiq('Vos créations') + titre('Sortis <em>de la serre</em>') +
      '<div class="vitrine n' + creations.length + '">' + creations.map(function (p) { return '<div class="carreau rv perso">' + img(p, 'Une création de ' + nom, '(max-width: 900px) 50vw, 18vw') + '</div>'; }).join('') + '</div>', 'large') : '') +
    vitre('<div class="avis">' + etiq('Ce qu’en disent vos clients') + '<p class="titre petit ap">Les mots de vos clients <em>viendront ici</em>.</p><p class="p ap">' + ici('Ici, les avis laissés sur Google, recopiés tels quels') + '</p>' +
      '<div class="cta ap"><a class="btn" href="#composer">Composer un bouquet</a><a class="btn creux" href="#bouquets">Entrer dans la serre</a></div></div>');

  /* ---------- bouquets : le coin des seaux ---------- */
  var STYLES = [['Le champêtre', 'Comme cueilli au jardin : des tiges libres, du mouvement, des fleurs qui se mélangent.'],
    ['Le rond', 'Serré, net et élégant. Il se pose partout et se tient tout seul.'],
    ['Le libre', 'Des hauteurs différentes, de l’air entre les fleurs, une tige qui dépasse.'],
    ['Le monochrome', 'Une seule couleur, plusieurs fleurs : l’effet est immédiat.']];
  var stPh = [sienne() || tire('livraison', 0), sienne() || tire('mains', 1), sienne() || tire('livraison', 1), sienne() || tire('seaux', 1)];
  var bouquets =
    fen('<div class="tete-p">' + etiq('Le coin des seaux') + '<h1 class="titre grand mots">Les <em>bouquets</em></h1>' +
      '<p class="chapeau ap d1">Des seaux pleins, rangés en gradins, et ce que l’hiver a de plus beau&nbsp;: tulipes, renoncules, anémones, mimosa. On choisit, on compose, on emballe.</p>' +
      '<div class="cta ap d2"><a class="btn" href="#composer">Composer le vôtre</a></div></div>', 'tete', '100svh') +
    vitre('<div class="g2"><figure>' + fenetre(tire('mains', 2), 'grand', '(max-width: 900px) 90vw, 24vw', [2, 2]) + '<figcaption class="leg">' + illu(tire('mains', 2)) + '</figcaption></figure><div>' +
      etiq('Du seau à vos mains') + titre('Composé <em>devant vous</em>') +
      '<p class="p ap">Dites l’occasion, la couleur, le budget. Les tiges sortent des seaux une à une, se croisent dans la main, et le bouquet se noue, s’emballe, reçoit sa carte. Pour un bouquet prêt à l’heure, un appel ou un message la veille suffit.</p></div></div>') +
    fen(legende('Tulipes, renoncules, anémones&nbsp;: <em>l’hiver a ses fleurs</em>.'), 'basse', '95svh') +
    vitre(etiq('Quatre façons de faire') + titre('Un bouquet, <em>une écriture</em>') +
      '<div class="styles" data-styles>' +
        '<div class="styles-vitrine">' + stPh.map(function (k, i) { return '<div class="carreau' + (i === 0 ? ' on' : '') + '" data-i="' + i + '">' + img(k, null, '(max-width: 900px) 25vw, 11vw') + '</div>'; }).join('') + '</div>' +
        '<div class="styles-noms" role="tablist">' + STYLES.map(function (s, i) { return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + s[0] + '</button>'; }).join('') + '</div>' +
        '<p class="p styles-t" aria-live="polite">' + STYLES[0][1] + '</p>' +
        '<p class="leg">' + (stPh.some(function (k) { return typeof k !== 'object'; }) ? '<span class="illu">photos d’illustration</span>' : '<em>' + e(nom) + '</em>') + '</p>' +
      '</div>', 'large') +
    vitre('<div class="g2"><div>' + etiq('Les occasions qui arrivent') + titre('Penser <em>aux fleurs</em> à temps') +
      '<p class="p ap">Les dates où l’on offre le plus de fleurs, calculées à partir d’aujourd’hui. Pour celles-là, mieux vaut commander quelques jours avant.</p></div>' +
      '<ul class="fetes">' + PROCHAINES.map(function (x, i) { return '<li class="ap d' + i + '"><span class="f-date">' + x.d.getDate() + ' <small>' + MOIS_NOMS[x.d.getMonth()] + '</small></span><span class="f-n"><b>' + e(x.n) + '</b><i>' + dans(x.d) + '</i><span>' + e(x.t) + '</span></span></li>'; }).join('') + '</ul></div>') +
    vitre(etiq('Pour qu’il tienne') + titre('Trois gestes, <em>des jours de plus</em>') +
      '<div class="gestes"><p class="ap"><b class="tag-m">La tige</b>Recoupez-la en biais, de deux centimètres, avec un couteau bien propre.</p>' +
      '<p class="ap d1"><b class="tag-m">L’eau</b>Changez-la tous les deux jours, dans un vase lavé, sans feuilles sous l’eau.</p>' +
      '<p class="ap d2"><b class="tag-m">La place</b>Loin du soleil direct, du radiateur et de la corbeille de fruits, qui fait faner plus vite.</p></div>' +
      '<div class="cta ap"><a class="btn" href="#composer">Composer mon bouquet</a></div>', 'large');

  /* ---------- composer : la table du milieu ---------- */
  var FLEURS = [['tulipe', 'Tulipes', 'fleurs-01'], ['renoncule', 'Renoncules', 'fleurs-02'], ['anemone', 'Anémones', 'fleurs-03'], ['rose', 'Roses', 'fleurs-08'],
    ['mimosa', 'Mimosa', 'fleurs-04'], ['hellebore', 'Hellébores', 'fleurs-07'], ['amaryllis', 'Amaryllis', 'fleurs-06'], ['eucalyptus', 'Eucalyptus', 'fleurs-05']];
  var NOMS_DEMANDE = { tulipe: 'des tulipes', renoncule: 'des renoncules', anemone: 'des anémones', rose: 'des roses', mimosa: 'du mimosa', hellebore: 'des hellébores', amaryllis: 'des amaryllis', eucalyptus: 'de l’eucalyptus' };
  var PAPIERS = [['kraft', 'Kraft', '#b88b5a', 'du papier kraft'], ['blanc', 'Blanc', '#f1ede4', 'un papier blanc'], ['sauge', 'Sauge', '#9fb09a', 'un papier vert sauge'],
    ['poudre', 'Poudré', '#e6c3bb', 'un papier rose poudré'], ['encre', 'Encre', '#2a2e36', 'un papier bleu encre']];
  var OCCAS = [['Pour offrir', 'pour offrir'], ['Un anniversaire', 'pour un anniversaire'], ['Merci', 'pour dire merci'], ['Je t’aime', 'pour dire je t’aime'],
    ['Une naissance', 'pour une naissance'], ['Pour la maison', 'pour la maison'], ['Un deuil', 'pour un deuil']];
  var composer =
    '<section class="compo"><div class="compo-panneau vitre" data-lenis-prevent>' +
      etiq('La table du milieu') + '<h1 class="titre mots">Composez <em>votre bouquet</em></h1>' +
      '<p class="p doux ap">Choisissez trois ou quatre fleurs et un papier&nbsp;: le bouquet se forme sur la table, au milieu de la serre. Il part ensuite avec votre demande.</p>' +
      '<fieldset class="choix-f"><legend>Les fleurs <span class="compte" aria-live="polite">0 sur 4</span></legend><div class="fleurs">' +
        FLEURS.map(function (f) { return '<button type="button" class="fl" aria-pressed="false" data-f="' + f[0] + '"><span class="fl-ph"><img src="../_commun/photos/' + f[2] + '-800.webp" alt="" loading="lazy" decoding="async"></span><span class="fl-n">' + f[1] + '</span></button>'; }).join('') +
      '</div></fieldset>' +
      '<fieldset class="choix-f"><legend>Le papier</legend><div class="papiers">' +
        PAPIERS.map(function (p, i) { return '<button type="button" class="pa" aria-pressed="' + (i === 0) + '" data-p="' + p[0] + '"><i style="background:' + p[2] + '"></i>' + p[1] + '</button>'; }).join('') +
      '</div></fieldset>' +
      '<div class="champs"><label>L’occasion<select id="c-occ">' + OCCAS.map(function (o, i) { return '<option value="' + i + '">' + o[0] + '</option>'; }).join('') + '</select></label>' +
        '<label>Pour quand<input id="c-date" type="date"></label>' +
        '<label>Retrait ou livraison<select id="c-liv"><option value="0">Je passe le chercher</option><option value="1">À livrer</option></select></label>' +
        '<label>Votre prénom<input id="c-pre" type="text" autocomplete="given-name" placeholder="Votre prénom"></label>' +
        '<label class="large">Le mot sur la carte<input id="c-mot" type="text" maxlength="140" placeholder="Facultatif"></label></div>' +
      '<div class="carte" aria-live="polite"><p class="carte-t" id="c-msg"></p></div>' +
      '<div class="cta" id="c-envoi"></div>' +
      '<p class="note">Rien ne part tout seul&nbsp;: le message s’ouvre sur votre téléphone, vous le relisez et vous l’envoyez. Le prix et la date se confirment ensuite.</p>' +
    '</div></section>';

  /* ---------- mariages : sous l'arche ---------- */
  var PROGRAMME = [['Le bouquet de la mariée', 'et son petit frère, celui qu’on lance'], ['La boutonnière', 'pour le marié, les témoins, les papas'], ['La cérémonie', 'l’arche, l’allée, la mairie ou l’église'],
    ['Les tables', 'centres de table, chemins de fleurs'], ['La voiture', 'un bouquet sur le capot, quelques rubans'], ['Les cheveux', 'une couronne, un peigne, quelques fleurs piquées']];
  var mariages =
    fen('<div class="tete-p">' + etiq('Sous l’arche') + '<h1 class="titre grand mots">Les <em>mariages</em></h1>' +
      '<p class="chapeau ap d1">Une arche de fer, des roses blanches, de l’eucalyptus&nbsp;: les fleurs du grand jour se pensent ensemble, à vos couleurs et à votre saison.</p>' +
      '<div class="cta ap d2"><a class="btn" href="#mariages" data-rdv>Prendre rendez-vous</a></div></div>', 'tete', '100svh') +
    vitre('<div class="g2"><div>' + etiq('Ce que l’on fleurit') + titre('Du bouquet <em>à la salle</em>') +
      '<ul class="programme">' + PROGRAMME.map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul></div>' +
      '<figure class="trio">' + fenetre(tire('mariage', 0), 'haut', '(max-width: 900px) 60vw, 16vw', [1, 3]) + fenetre(tire('mariage', 1), 'bas d1', '(max-width: 900px) 45vw, 14vw', [2, 1]) +
      '<figcaption class="leg"><span class="illu">photos d’illustration</span></figcaption></figure></div>') +
    fen(legende('Le blanc de l’hiver, <em>la douceur des roses</em>.'), 'basse', '90svh') +
    vitre('<div class="g2"><div>' + etiq('Votre date') + titre('Ce qui fleurira <em>ce jour-là</em>') +
      '<p class="p ap">Indiquez la date du mariage&nbsp;: vous saurez combien de temps il reste et quelles fleurs seront de saison.</p>' +
      '<label class="date-m ap">La date du mariage<input type="date" id="m-date"></label></div>' +
      '<div class="date-r" id="m-res" aria-live="polite"></div></div>') +
    vitre(etiq('Comment on travaille') + '<p class="facon ap">Tout commence par <em>un rendez-vous</em>&nbsp;: vos couleurs, le lieu, le nombre de tables, vos envies. Vient ensuite une proposition écrite, puis <em>le jour J</em>&nbsp;: la livraison, et la mise en place si vous le souhaitez, pour que vous n’ayez à penser à rien.</p>' +
      '<div class="cta ap"><a class="btn" href="#mariages" data-rdv>Prendre rendez-vous</a>' + BTN_TEL + '</div>', 'large');

  /* ---------- deuil : le coin calme (aucun jeu) ---------- */
  var COMPOS = [['La gerbe', 'posée sur le cercueil ou à ses pieds'], ['La couronne', 'ronde et pleine, la plus traditionnelle'], ['Le coussin', 'un cœur ou un coussin de fleurs serrées'],
    ['Le dessus de cercueil', 'une longue composition'], ['Le bouquet', 'pour la maison de la famille'], ['La plante', 'qui dure, pour se souvenir']];
  var deuil =
    fen('<div class="tete-p">' + etiq('Le coin calme') + '<h1 class="titre grand mots">Dire <em>au revoir</em></h1>' +
      '<p class="chapeau ap d1">Des fleurs pour accompagner, pour remercier, pour se souvenir. Appelez&nbsp;: on prend le temps de vous écouter et de vous conseiller.</p>' +
      (tel ? '<div class="cta ap d2"><a class="btn" ' + telLien + '>Appeler, ' + e(tel) + '</a></div>' : '') + '</div>', 'tete calme-p', '100svh') +
    vitre('<div class="g2"><div>' + etiq('Ce que l’on prépare') + titre('Avec <em>délicatesse</em>') +
      '<ul class="programme">' + COMPOS.map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul></div>' +
      '<figure>' + fenetre(tire('deuil', 0), 'grand', '(max-width: 900px) 90vw, 22vw', [2, 3]) + '<figcaption class="leg">' + illu(tire('deuil', 0)) + '</figcaption></figure></div>') +
    vitre(etiq('Le jour de la cérémonie') + '<p class="facon ap">Dites simplement <em>le lieu et l’heure</em>&nbsp;: le funérarium, l’église, le cimetière ou la maison. La livraison et le mot de la carte se règlent ensemble, au téléphone ou par message.</p>' +
      '<div class="cta ap">' + (tel ? '<a class="btn" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + '<a class="btn' + (tel ? ' creux' : '') + '" href="#boutique">Venir à la boutique</a></div>', 'large');

  /* ---------- plantes : sur l'établi ---------- */
  var LUM = [['Plein soleil', 'Plantes grasses, cactus, aloe vera, olivier en pot, agrumes', 'Près d’une fenêtre au sud, elles aiment la chaleur et un arrosage léger.', 'plantes', 0],
    ['Lumière douce', 'Orchidées, fougères, pilea, ficus, cyclamens', 'Une pièce claire, sans soleil direct sur les feuilles : la plupart des plantes d’intérieur s’y plaisent.', 'plantes', 1],
    ['Peu de lumière', 'Sansevieria, zamioculcas, pothos, aspidistra', 'Un couloir, une salle de bains, un coin un peu sombre : elles s’en contentent très bien.', 'plantes', 2]];
  var plantes =
    fen('<div class="tete-p">' + etiq('Sur l’établi') + '<h1 class="titre grand mots">Les <em>plantes</em></h1>' +
      '<p class="chapeau ap d1">Fougères, cyclamens, citronniers, plantes vertes&nbsp;: de quoi faire entrer un peu de serre chez soi, avec le conseil qui va avec.</p></div>', 'tete', '100svh') +
    vitre('<div class="g2"><div>' + etiq('Selon votre lumière') + titre('Dites-nous <em>où elle ira</em>') +
      '<div class="lum" role="tablist">' + LUM.map(function (l, i) { return '<button type="button" role="tab" aria-selected="' + (i === 1) + '" data-i="' + i + '">' + l[0] + '</button>'; }).join('') + '</div>' +
      '<p class="lum-noms" aria-live="polite">' + LUM[1][1] + '</p><p class="p lum-t">' + LUM[1][2] + '</p></div>' +
      '<figure class="lum-ph">' + LUM.map(function (l, i) { return '<div class="lp' + (i === 1 ? ' on' : '') + '">' + fenetre(tire(l[3], l[4]), 'grand', '(max-width: 900px) 90vw, 22vw', [2, 2]) + '</div>'; }).join('') +
      '<figcaption class="leg"><span class="illu">photo d’illustration</span></figcaption></figure></div>') +
    fen(legende('Une fougère, un cyclamen, <em>un citronnier qui passe l’hiver</em>.'), 'haute', '90svh') +
    vitre(etiq('À la serre, l’hiver') + titre('Selon <em>les arrivages</em>') +
      '<ul class="mots-l">' + ['Cyclamens', 'Hellébores en pot', 'Amaryllis', 'Fougères', 'Orchidées', 'Agrumes', 'Plantes vertes', 'Cache-pots'].map(function (x, i) { return '<li class="ap d' + (i % 4) + '">' + x + '</li>'; }).join('') + '</ul>' +
      '<p class="p ap">Une plante à offrir dure plus longtemps qu’un bouquet&nbsp;: elle s’emballe comme lui, avec une carte.</p>' +
      '<div class="cta ap"><a class="btn" href="#boutique">Venir la choisir</a></div>', 'large');

  /* ---------- la boutique : au comptoir ---------- */
  var mapsQ = encodeURIComponent((adr ? adr + ', ' : '') + (F.cp ? F.cp + ' ' : '') + ville + ', France');
  var boutique =
    fen('<div class="tete-p">' + etiq('Au comptoir') + '<h1 class="titre grand mots">La <em>boutique</em></h1>' +
      '<p class="chapeau ap d1">' + (adr ? e(adr) + ', ' + e((F.cp ? F.cp + ' ' : '') + ville) : 'À ' + e(ville)) + '. ' + (ETAT ? '<b class="ouvert' + (ETAT.oui ? ' oui' : '') + '">' + e(ETAT.t) + '</b>' : 'Passez, appelez ou écrivez.') + '</p>' +
      '<div class="cta ap d2"><a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=' + mapsQ + '" target="_blank" rel="noopener">L’itinéraire</a>' + BTN_TEL + '</div></div>', 'tete', '100svh') +
    vitre('<div class="g2"><div>' + etiq('Les horaires') + titre('Quand <em>pousser la porte</em>') +
      (HOR ? '<ul class="horaires">' + ORDRE.map(function (j) { return '<li class="' + (j === MAINT.j ? 'auj' : '') + '"><b>' + JOURS[j] + '</b><span>' + texteJour(j) + '</span></li>'; }).join('') + '</ul><p class="note">Horaires relevés sur OpenStreetMap, à confirmer.</p>'
        : '<p class="p ap">' + ici('Ici, vos horaires d’ouverture') + '</p>') + '</div>' +
      '<div>' + etiq('L’adresse') + '<p class="adresse ap">' + (adr ? e(adr) + '<br>' : '') + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' +
        (F.communes && F.communes.length ? '<p class="p ap"><b>Livraison</b> à ' + e(F.communes.join(', ')) + ' et ' + e(ville) + '.</p>' : '<p class="p ap"><b>La livraison</b>&nbsp;: ' + ici('ici, les communes livrées') + '</p>') +
      '</div></div>') +
    fen(legende('Le rouleau de kraft, les rubans, <em>les bouquets prêts à partir</em>.'), 'basse', '90svh') +
    vitre('<div class="g2"><div>' + etiq('Écrire à la boutique') + titre('Un mot, <em>une question</em>') +
      '<p class="p ap">Une commande, une question sur une plante, une date à réserver&nbsp;: le message s’écrit ici et part depuis votre téléphone.</p>' +
      '<div class="liens ap">' + [tel ? '<a ' + telLien + '>' + e(tel) + '</a>' : '', F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '', F.facebook ? '<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '', F.instagram ? '<a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : ''].filter(Boolean).join('') + '</div></div>' +
      '<form class="mot" id="mot" onsubmit="return false"><label>Votre message<textarea id="mot-t" rows="4" placeholder="Bonjour, je voudrais…"></textarea></label><label>Votre prénom<input id="mot-p" type="text" autocomplete="given-name"></label><div class="cta" id="mot-envoi"></div></form></div>');

  var CONTENUS = { accueil: accueil, bouquets: bouquets, composer: composer, mariages: mariages, deuil: deuil, plantes: plantes, boutique: boutique };

  /* ---------- la charpente ---------- */
  var plus = ['Abonnement de fleurs', 'Ateliers de composition', 'Fleurs séchées', 'Entreprises et événements', 'Cartes cadeaux'];
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="scene-fond" aria-hidden="true"><canvas id="serre"></canvas><div class="repli" style="background-image:url(../_commun/photos/' + (tire('serre', 0) || 'serre-01') + '.webp)"></div><div class="scrim"></div></div>' +
    '<p class="apercu haut"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages&nbsp;: tout se modifie selon vos goûts.</span>' + KZ + '</p>' +
    '<header class="tete-site"><a class="marque" href="#accueil"><span>' + e(nom) + '</span><small>fleuriste ' + e(aVille) + '</small></a>' +
      '<nav class="menu" aria-label="Les pages">' + PAGES.slice(1).map(function (p) { return '<a href="#' + p.id + '">' + p.nom + '</a>'; }).join('') + '</nav>' +
      (tel ? '<a class="btn petit" ' + telLien + '>Appeler</a>' : '<a class="btn petit" href="#composer">Commander</a>') +
      '<button type="button" class="burger" aria-expanded="false" aria-controls="tiroir">Menu</button></header>' +
    '<div class="tiroir" id="tiroir" hidden><nav aria-label="Les pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '"><small>' + p.coin + '</small>' + p.nom + '</a>'; }).join('') + '</nav>' + (tel ? '<a class="btn" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + '</div>' +
    '<main id="pages">' + PAGES.map(function (p) { return '<div class="page" id="p-' + p.id + '" data-page="' + p.id + '" hidden>' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-in">' +
      '<p class="pied-nom">' + e(nom) + '<em>fleuriste ' + e(aVille) + '</em></p>' +
      '<div class="pied-g"><div><h3>La boutique</h3><ul>' + (adr ? '<li>' + e(adr) + '</li>' : '') + '<li>' + e((F.cp ? F.cp + ' ' : '') + ville) + '</li>' + (tel ? '<li><a ' + telLien + '>' + e(tel) + '</a></li>' : '') + (F.mail ? '<li><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') + '</ul></div>' +
        '<div><h3>Les coins de la serre</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + p.nom + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>Et d’autres pages, si vous voulez</h3><ul>' + plus.map(function (t) { return '<li class="plus">' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez. Rien n’est en ligne, rien n’est figé&nbsp;: textes, photos et couleurs se modifient.</p></div></div>' +
      '<p class="credits">La serre est dessinée en 3D, en code, fleur par fleur. Photos d’illustration&nbsp;: Pexels, ' + e((F.credits || []).join(', ')) + '.</p>' +
      '<div class="pied-bas">' + KZ + '<span>Site imaginé par Kazura, créateur de sites pour les indépendants</span></div>' +
    '</div></footer>' +
    '<p class="apercu bas"><span>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</span></p>' +
    '<div class="passage" aria-hidden="true"><canvas></canvas><p class="passage-t"><small></small><span></span></p></div>' +
    (H.classList.contains('bonjour-actif') ? '<div class="bonjour" id="bonjour" aria-hidden="true"><canvas></canvas><p class="bj-2"></p></div>' : ''));

  /* ---------- le nom de la boutique : des mots entiers, à la plus grande taille qui tient ---------- */
  function ecrireNom() {
    var h1 = $('#nom'); if (!h1) return;
    h1.innerHTML = MOTS_NOM.map(function (m, i) { return '<span class="mot" style="--i:' + i + '"><span>' + e(m) + '</span></span>'; }).join(' ');
  }
  function ajusterNom() {
    var h1 = $('#nom'); if (!h1) return;
    var boite = h1.parentNode, larg = boite.clientWidth, vh = window.innerHeight;
    var maxH = (window.innerWidth < 760 ? 0.27 : 0.36) * vh;
    var t = Math.min(window.innerWidth < 760 ? 68 : 170, larg * 0.22);
    h1.style.fontSize = t + 'px';
    for (var k = 0; k < 40; k++) {
      var trop = false;
      $$('.mot', h1).forEach(function (m) { var r = m.getBoundingClientRect(); if (m.scrollWidth > larg + 1 || r.right > window.innerWidth - 8 || r.left < 8) trop = true; });
      if (!trop && h1.scrollHeight <= maxH) break;
      t *= 0.93; h1.style.fontSize = t + 'px';
    }
  }
  function decouperTitres() {
    $$('.titre.mots').forEach(function (h) {
      if (h.getAttribute('data-ok')) return; h.setAttribute('data-ok', 1);
      var k = 0;
      (function parcourir(n) {
        Array.prototype.slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var morceaux = c.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
            morceaux.forEach(function (m) {
              if (!m) return;
              if (/^\s+$/.test(m)) { frag.appendChild(document.createTextNode(' ')); return; }
              var s = document.createElement('span'); s.className = 'mot'; s.style.setProperty('--i', k++);
              var s2 = document.createElement('span'); s2.textContent = m; s.appendChild(s2); frag.appendChild(s);
            });
            n.replaceChild(frag, c);
          } else if (c.nodeType === 1) parcourir(c);
        });
      })(h);
    });
  }
  ecrireNom(); decouperTitres();

  /* ---------- la scène 3D ---------- */
  var canvas = $('#serre'), scene = null;
  var petit = window.innerWidth < 760;
  function lancerScene() {
    if (/[?&]sans3d/.test(Q) || !window.Serre3D) { H.classList.add('sans-3d'); return; }
    var police = { givre: 'italic 300 #px "Spectral", Georgia, serif', fonte: '400 #px "Gloock", Georgia, serif', verriere: 'italic 500 #px "EB Garamond", Georgia, serif' }[H.getAttribute('data-polices')] || null;
    scene = window.Serre3D.creer(canvas, { ambiance: PALETTE, enseigne: nom, mobile: petit || (navigator.hardwareConcurrency || 8) <= 4, policeOr: police });
    if (!scene) { H.classList.add('sans-3d'); return; }
    H.classList.add('avec-3d');
    cadrer();
  }
  function cadrer() {
    if (!scene) return;
    var large = window.innerWidth >= 1000;
    var dx = large ? (COTE === 'gauche' ? -0.2 : 0.2) : 0, dy = window.innerWidth < 760 ? 0.17 : 0;
    if (PAGE === 'composer') { dx = large ? (COTE === 'gauche' ? -0.24 : 0.24) : 0; dy = large ? 0 : 0.2; }
    if (PAGE === 'accueil' && DISPO === 'b' && large) dx = 0;
    scene.cadrage(dx, dy);
  }

  /* ---------- le défilement doux ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: calme ? 0.8 : 1.25, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true, touchMultiplier: 1.4 });
    (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(performance.now());
  }
  var hautPage = 1;
  function mesurer() { hautPage = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }
  function auDefilement() {
    var y = lenis ? lenis.scroll : window.scrollY;
    var pied = $('.pied'), finPage = pied ? Math.max(1, pied.offsetTop - window.innerHeight) : hautPage;
    if (scene) scene.progres(Math.min(1, Math.max(0, y / finPage)));
    H.classList.toggle('defile', y > 40);
  }
  if (lenis) lenis.on('scroll', auDefilement); else window.addEventListener('scroll', auDefilement, { passive: true });

  /* ---------- les apparitions ---------- */
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); obs.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function observer(racine) { $$('.ap, .rv, .titre.mots, .vitre, .tete-p .mots', racine).forEach(function (el) { if (obs) obs.observe(el); else el.classList.add('vu'); }); }

  /* ---------- la buée : un voile de condensation dessiné en 2D, que l'on essuie ---------- */
  var CB = PALETTE === 'avant-jour' ? [26, 34, 50] : PALETTE === 'aube' ? [244, 234, 230] : PALETTE === 'soleil-bas' ? [246, 238, 224] : PALETTE === 'brume' ? [226, 230, 228] : [232, 239, 244];
  function buee(l, h, graine) {
    var c = document.createElement('canvas'); c.width = l; c.height = h;
    var x = c.getContext('2d'), s = graine || 1;
    function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    x.fillStyle = 'rgba(' + CB + ',0.8)'; x.fillRect(0, 0, l, h);
    for (var i = 0; i < 140; i++) {
      var px = r() * l, py = r() * h, rr = (0.05 + r() * 0.22) * Math.max(l, h);
      var g = x.createRadialGradient(px, py, 0, px, py, rr), a = 0.06 + r() * 0.14;
      var clair = r() < 0.5;
      g.addColorStop(0, clair ? 'rgba(255,255,255,' + a + ')' : 'rgba(' + CB.map(function (v) { return Math.round(v * 0.86); }) + ',' + a + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    // le bas de la vitre, plus chargé
    var gb = x.createLinearGradient(0, h * 0.55, 0, h); gb.addColorStop(0, 'rgba(' + CB + ',0)'); gb.addColorStop(1, 'rgba(' + CB + ',0.55)');
    x.fillStyle = gb; x.fillRect(0, 0, l, h);
    return c;
  }
  function texteMasque(l, h, txt, taille, police, y) {
    var c = document.createElement('canvas'); c.width = l; c.height = h;
    var x = c.getContext('2d'); x.font = police.replace('#', taille); x.textAlign = 'center'; x.textBaseline = 'middle';
    while (x.measureText(txt).width > l * 0.86 && taille > 20) { taille -= 4; x.font = police.replace('#', taille); }
    x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = taille * 0.07; x.strokeStyle = '#000'; x.fillStyle = '#000';
    x.strokeText(txt, l / 2, y); x.fillText(txt, l / 2, y);
    var m = x.measureText(txt).width;
    return { c: c, x0: (l - m) / 2 - taille * 0.1, x1: (l + m) / 2 + taille * 0.1 };
  }
  function policeTitre() { return { givre: 'italic 300 #px Spectral, Georgia, serif', fonte: '400 #px Gloock, Georgia, serif', verriere: 'italic 500 #px "EB Garamond", Georgia, serif' }[H.getAttribute('data-polices')] || 'italic 300 #px Spectral, Georgia, serif'; }
  /* des coulures : quelques gouttes qui glissent et essuient la buée en descendant */
  function coulures(x, l, h, t, graine, n) {
    var s = graine;
    function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    x.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var px = r() * l, y0 = r() * h * 0.5, v = 0.12 + r() * 0.35, d = r() * 0.6, w = (2 + r() * 2.5) * (l / 1600 + 0.5);
      var long = Math.max(0, Math.min(h, (t - d) * v * h));
      if (long <= 0) continue;
      x.lineWidth = w; x.beginPath(); x.moveTo(px, y0); x.quadraticCurveTo(px + Math.sin(i) * 6, y0 + long * 0.5, px + Math.sin(i * 1.7) * 4, y0 + long); x.stroke();
      x.beginPath(); x.arc(px + Math.sin(i * 1.7) * 4, y0 + long, w * 0.9, 0, Math.PI * 2); x.fill();
    }
  }

  /* ---------- le volet Bonjour : écrit du doigt dans la buée d'une vitre ---------- */
  function bonjour(fini) {
    var V = $('#bonjour'); if (!V) { fini(); return; }
    var c = $('canvas', V), dpr = Math.min(1.5, window.devicePixelRatio || 1);
    var l = Math.round(window.innerWidth * dpr), h = Math.round(window.innerHeight * dpr);
    c.width = l; c.height = h;
    var x = c.getContext('2d');
    var voile = buee(Math.round(l / 2), Math.round(h / 2), 4 + GRAINE);
    var mot = qui ? 'Bonjour ' + qui + ',' : 'Bonjour,';
    var taille = Math.min(l * (l < 900 ? 0.15 : 0.11), h * 0.24);
    var m1 = texteMasque(l, h, mot, Math.round(taille), policeTitre(), h * 0.44);
    var l2 = $('.bj-2', V); l2.innerHTML = 'voici le site de <b>' + e(nom) + '</b>';
    var t0 = 0, duree = calme ? 1.6 : 3.0, fin = false;
    x.drawImage(voile, 0, 0, l, h);
    var parti = false;
    function partir() { if (parti) return; parti = true; t0 = performance.now(); requestAnimationFrame(image); }
    if (scene && scene.pret) scene.pret(partir); else partir();
    setTimeout(partir, 900);
    function image(now) {
      if (fin) return;
      var t = (now - t0) / 1000, k = duree / 3.0;
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, l, h);
      x.drawImage(voile, 0, 0, l, h);
      x.globalCompositeOperation = 'destination-out';
      // le doigt écrit : de gauche à droite, en 1,2 s
      var ec = Math.min(1, Math.max(0, (t - 0.25 * k) / (1.2 * k)));
      var xs = m1.x0 + (m1.x1 - m1.x0) * (1 - Math.pow(1 - ec, 1.6));
      if (ec > 0) { x.save(); x.beginPath(); x.rect(0, 0, xs, h); x.clip(); x.drawImage(m1.c, 0, 0); x.restore(); }
      x.fillStyle = '#000'; x.strokeStyle = '#000';
      x.globalAlpha = 0.7; coulures(x, l, h, t / k, 77 + GRAINE, 6); x.globalAlpha = 1;
      // puis on essuie toute la vitre, d'un grand geste en biais
      var es = Math.min(1, Math.max(0, (t - 2.25 * k) / (0.7 * k)));
      if (es > 0) {
        var ee = es * es * (3 - 2 * es), dia = Math.hypot(l, h);
        var g = x.createLinearGradient(0, h, l, 0);
        var p = ee * 1.25;
        g.addColorStop(Math.max(0, Math.min(1, p - 0.25)), 'rgba(0,0,0,1)'); g.addColorStop(Math.max(0, Math.min(1, p)), 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(0, 0, l, h);
        if (dia && es > 0.15 && !V.classList.contains('part')) { V.classList.add('part'); H.classList.remove('bonjour-actif'); H.classList.add('bonjour-fini'); var n = $('#nom'); if (n) n.classList.add('vu'); }
      }
      if (t > 1.3 * k) V.classList.add('l2');
      if (t < duree) requestAnimationFrame(image); else { fin = true; V.classList.add('fini'); setTimeout(function () { V.remove(); }, 500); fini(); }
    }
  }

  /* ---------- le passage d'un coin à l'autre : la caméra traverse la serre, la buée gagne les bords ---------- */
  var PAGE = null, enCours = false;
  var PASSAGE = $('.passage'), PC = $('canvas', PASSAGE), PX = PC.getContext('2d'), voilePassage = null;
  function dessinerPassage(t, nomP) {
    var l = PC.width, h = PC.height;
    PX.globalCompositeOperation = 'source-over'; PX.clearRect(0, 0, l, h);
    if (!voilePassage) voilePassage = buee(Math.round(l / 2), Math.round(h / 2), 9 + GRAINE);
    var a = Math.sin(Math.min(1, t) * Math.PI);
    PX.globalAlpha = a; PX.drawImage(voilePassage, 0, 0, l, h); PX.globalAlpha = 1;
    // le centre reste clair : on voit la serre défiler à travers une vitre embuée
    PX.globalCompositeOperation = 'destination-out';
    var g = PX.createRadialGradient(l / 2, h / 2, 0, l / 2, h / 2, Math.max(l, h) * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55 - 0.15 * a, 'rgba(0,0,0,0.92)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    PX.fillStyle = g; PX.fillRect(0, 0, l, h);
  }
  function aller(id, depuisHash) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    if (id === PAGE) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    var premiere = PAGE === null;
    var de = PAGE;
    PAGE = id;
    H.setAttribute('data-page', id);
    $$('.menu a, .tiroir a').forEach(function (a) { a.classList.toggle('actif', a.getAttribute('href') === '#' + id); if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    fermerTiroir();
    if (!depuisHash && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    function montrer() {
      $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0);
      mesurer();
      if (id === 'accueil') ajusterNom();
      observer($('#p-' + id));
      cadrer();
      auDefilement();
      if (id === 'composer') majCompo();
    }
    if (premiere) { if (scene) scene.page(id, true); montrer(); return; }
    // la page s'efface, la caméra voyage, le nom du coin s'inscrit, la nouvelle page arrive
    enCours = true;
    H.classList.add('en-passage');
    var dpr = Math.min(1.25, window.devicePixelRatio || 1);
    PC.width = Math.round(window.innerWidth * dpr / 1.5); PC.height = Math.round(window.innerHeight * dpr / 1.5); voilePassage = null;
    var pg = pageDe(id);
    $('.passage-t small', PASSAGE).textContent = pg.coin;
    $('.passage-t span', PASSAGE).textContent = pg.nom;
    PASSAGE.classList.add('on');
    var t0 = performance.now(), duree = calme ? 1.1 : 2.1, change = false;
    setTimeout(function () { if (scene) scene.page(id); montrer(); change = true; }, calme ? 150 : 380);
    (function image(now) {
      var t = (now - t0) / 1000 / duree;
      dessinerPassage(t, pg.nom);
      if (t < 1) requestAnimationFrame(image);
      else { PASSAGE.classList.remove('on'); H.classList.remove('en-passage'); enCours = false; PX.clearRect(0, 0, PC.width, PC.height); }
    })(t0);
    void de; void change;
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (a.hasAttribute('data-rdv')) { ev.preventDefault(); rdvMariage(); return; }
    if (IDS.indexOf(id) >= 0) { ev.preventDefault(); aller(id); }
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1), true); });

  /* ---------- le menu du téléphone ---------- */
  var burger = $('.burger'), tiroir = $('#tiroir');
  function fermerTiroir() { if (!tiroir.hidden) { tiroir.classList.remove('ouvert'); burger.setAttribute('aria-expanded', 'false'); setTimeout(function () { tiroir.hidden = true; }, 350); H.classList.remove('tiroir-ouvert'); } }
  burger.addEventListener('click', function () {
    if (tiroir.hidden) { tiroir.hidden = false; requestAnimationFrame(function () { tiroir.classList.add('ouvert'); }); burger.setAttribute('aria-expanded', 'true'); H.classList.add('tiroir-ouvert'); }
    else fermerTiroir();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerTiroir(); });

  /* ---------- quatre façons de faire ---------- */
  $$('[data-styles]').forEach(function (b) {
    var boutons = $$('.styles-noms button', b), carreaux = $$('.carreau', b), t = $('.styles-t', b);
    function choisir(i) {
      boutons.forEach(function (x, j) { x.setAttribute('aria-selected', j === i); });
      carreaux.forEach(function (x, j) { x.classList.toggle('on', j === i); });
      t.textContent = STYLES[i][1];
    }
    boutons.forEach(function (x, i) { x.addEventListener('click', function () { choisir(i); }); });
    carreaux.forEach(function (x, i) { x.addEventListener('click', function () { choisir(i); }); });
  });

  /* ---------- la lumière de chez vous (plantes) ---------- */
  (function () {
    var b = $$('.lum button'), ph = $$('.lum-ph .lp');
    b.forEach(function (x, i) {
      x.addEventListener('click', function () {
        b.forEach(function (y, j) { y.setAttribute('aria-selected', i === j); });
        ph.forEach(function (y, j) { y.classList.toggle('on', i === j); });
        $('.lum-noms').textContent = LUM[i][1]; $('.lum-t').textContent = LUM[i][2];
      });
    });
  })();

  /* ---------- votre date (mariages) ---------- */
  (function () {
    var inp = $('#m-date'), res = $('#m-res');
    function maj() {
      if (!inp.value) { res.innerHTML = '<p class="d-vide">Choisissez une date&nbsp;: les fleurs de ce mois-là s’afficheront ici.</p>'; return; }
      var p = inp.value.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
      var n = Math.round((d - jour0) / 864e5), mois = Math.round(n / 30.4);
      var quand = n < 0 ? 'Cette date est passée.' : n < 45 ? 'Dans ' + n + ' jours&nbsp;: appelez vite.' : 'Dans ' + mois + ' mois&nbsp;: le bon moment pour en parler.';
      res.innerHTML = '<p class="d-quand">' + quand + '</p><p class="d-mois">En ' + MOIS_NOMS[d.getMonth()] + '</p><ul class="tags">' + MOIS[d.getMonth()].map(function (x) { return '<li class="tag"><b>' + e(x[0]) + '</b><i>' + e(x[1]) + '</i></li>'; }).join('') + '</ul>';
    }
    if (inp) { inp.addEventListener('input', maj); maj(); }
  })();
  function lienSMS(msg, sujet) {
    var b = [];
    if (F.sms) b.push('<a class="btn" href="sms:' + e(F.sms) + '?&amp;body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>');
    if (F.mail) b.push('<a class="btn' + (F.sms ? ' creux' : '') + '" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent(sujet) + '&amp;body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>');
    if (!b.length && tel) b.push('<a class="btn" ' + telLien + '>Appeler, ' + e(tel) + '</a>');
    if (!b.length) b.push('<span class="ici">Ici, votre numéro de portable pour recevoir les demandes</span>');
    return b.join('');
  }
  function rdvMariage() {
    var d = $('#m-date') && $('#m-date').value, txt = 'Bonjour, nous nous marions' + (d ? ' le ' + new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '') + ' et nous aimerions vous rencontrer pour parler des fleurs. Quand seriez-vous disponible ?';
    if (F.sms) location.href = 'sms:' + F.sms + '?&body=' + encodeURIComponent(txt);
    else if (F.mail) location.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Fleurs de mariage') + '&body=' + encodeURIComponent(txt);
    else if (F.telLien) location.href = 'tel:' + F.telLien;
  }

  /* ---------- composer son bouquet ---------- */
  var choix = [], papier = 'kraft', EXEMPLE = ['tulipe', 'renoncule', 'eucalyptus'];
  function liste(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]; }
  function majCompo() {
    $$('.fl').forEach(function (b) { b.setAttribute('aria-pressed', choix.indexOf(b.getAttribute('data-f')) >= 0); });
    $$('.pa').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === papier); });
    var ct = $('.compte'); if (ct) ct.textContent = choix.length + ' sur 4' + (choix.length && choix.length < 3 ? ', encore ' + (3 - choix.length) + ' au moins' : '');
    var occ = OCCAS[+($('#c-occ') || {}).value || 0], liv = ($('#c-liv') || {}).value === '1', d = ($('#c-date') || {}).value, pre = (($('#c-pre') || {}).value || '').trim(), mot = (($('#c-mot') || {}).value || '').trim();
    var pa = PAPIERS.filter(function (p) { return p[0] === papier; })[0];
    var msg = 'Bonjour, je voudrais un bouquet' + (choix.length ? ' avec ' + liste(choix.map(function (f) { return NOMS_DEMANDE[f]; })) : '') + ', emballé dans ' + pa[3] + ', ' + occ[1] +
      (d ? ', pour le ' + new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '') + '. ' + (liv ? 'Il serait à livrer.' : 'Je passerai le chercher.') +
      (mot ? ' Sur la carte : « ' + mot + ' ».' : '') + ' Pouvez-vous me dire si c’est possible, et à quel prix ?' + (pre ? ' ' + pre : '');
    var m = $('#c-msg'); if (m) m.textContent = msg;
    var env = $('#c-envoi'); if (env) env.innerHTML = choix.length >= 3 ? lienSMS(msg, 'Demande de bouquet') : '<p class="attente">Encore ' + (3 - choix.length) + ' fleur' + (3 - choix.length > 1 ? 's' : '') + ' à choisir, et la demande sera prête.</p>';
    if (scene) scene.bouquet(choix.length ? choix : EXEMPLE, papier);
  }
  $$('.fl').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f'), i = choix.indexOf(f);
      if (i >= 0) choix.splice(i, 1); else { choix.push(f); if (choix.length > 4) choix.shift(); }
      majCompo();
    });
  });
  $$('.pa').forEach(function (b) { b.addEventListener('click', function () { papier = b.getAttribute('data-p'); majCompo(); }); });
  ['#c-occ', '#c-liv', '#c-date', '#c-pre', '#c-mot'].forEach(function (s) { var el = $(s); if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', majCompo); });

  /* ---------- écrire à la boutique ---------- */
  (function () {
    var t = $('#mot-t'), p = $('#mot-p'), z = $('#mot-envoi');
    function maj() { var msg = (t.value.trim() || 'Bonjour, ') + (p.value.trim() ? ' ' + p.value.trim() : ''); z.innerHTML = lienSMS(msg, 'Message pour ' + nom); }
    if (t) { t.addEventListener('input', maj); p.addEventListener('input', maj); maj(); }
  })();

  /* ---------- départ ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  function demarrer() {
    lancerScene();
    aller(IDS.indexOf(depart) >= 0 ? depart : 'accueil', true);
    // un bouquet d'exemple attend sur la table, pour que la page Composer ne soit jamais vide
    if (scene) scene.bouquet(EXEMPLE, 'kraft', true);
    function nomVu() { var n = $('#nom'); if (n) setTimeout(function () { n.classList.add('vu'); }, 120); }
    if (H.classList.contains('bonjour-actif')) bonjour(function () { H.classList.remove('bonjour-actif'); H.classList.add('bonjour-fini'); nomVu(); });
    else { H.classList.add('bonjour-fini'); nomVu(); }
  }
  var pret = false;
  function go() { if (pret) return; pret = true; demarrer(); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 1200); } else go();
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { petit = window.innerWidth < 760; mesurer(); if (PAGE === 'accueil') ajusterNom(); cadrer(); if (lenis) lenis.resize(); }, 150); });
  window.addEventListener('load', mesurer);
})();
