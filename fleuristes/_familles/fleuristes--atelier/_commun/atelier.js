/* Famille « fleuristes, DA L’atelier » (02/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py). Un beau livre de fleurs : vraies photos en grand, typographie éditoriale, mouvement lent.
   Ce qui bouge : la fleur qui s’ouvre (anneaux d’une même photo qui tournent jusqu’à se rejoindre), le pétale qui tombe,
   le papier qui s’enroule (passage d’une page à l’autre, emballage du bouquet), les photos dévoilées par des masques.
   Un seul moment interactif : composer son bouquet, qui devient la demande envoyée par SMS ou mail depuis le téléphone du
   visiteur. Ne lit jamais prefers-reduced-motion : ?calme=1 adoucit, ?sansbonjour saute l’ouverture.
   Essais : ?palette=lin|craie|poudre|kraft|nuit|encre  ?polices=didone|instrument|grotesque|livre  ?dispo=a|b|c  ?date=2027-05-01 */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/&#39;/g, '’').replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;'); }
  function heure(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var calme = H.classList.contains('calme');

  /* ---------------- les forçages d’essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var GRAINE = F.graine || 7;

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, NB = F.nb || {}, PERSO = (F.photos || []).slice();
  function cle(g, i) { return g + '-' + (i < 10 ? '0' : '') + i; }
  function groupe(g) { var r = []; for (var i = 1; i <= (NB[g] || 0); i++) r.push(cle(g, i)); return r; }
  function prem(g) { return NB[g] ? cle(g, 1) : null; }
  var ALT = {
    macro: 'Une fleur vue de très près', bouquet: 'Un bouquet de fleurs', ton: 'Un bouquet de fleurs', atelier: 'L’atelier d’un fleuriste',
    mains: 'Des mains qui composent un bouquet', mariage: 'Des fleurs de mariage', deuil: 'Des fleurs blanches', lum: 'Une plante en pot',
    plantes: 'Une plante en pot', offrir: 'Un bouquet que l’on offre', tige: 'Une fleur sur sa tige' };
  function srcDe(k) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    var s = srcDe(k);
    var a = alt || (typeof k === 'object' ? 'Une création de ' + (F.nom || 'la boutique') : ALT[k.split('-')[0]] || '');
    return '<img src="' + e(s) + '.webp" srcset="' + e(s) + '-800.webp 800w, ' + e(s) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') +
      '" alt="' + e(a) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function cadre(k, cls, tailles, alt, charge) {
    if (!k) return '';
    return '<div class="ph ' + (cls || '') + (typeof k === 'object' ? ' perso' : '') + '">' + img(k, alt, tailles, charge) + '</div>';
  }
  function illu(k) { return k && typeof k !== 'object' ? '<span class="illu">photo d’illustration</span>' : ''; }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(cat, i) { var l = P[cat] || []; return l.length ? l[i % l.length] : null; }

  // la fleur qui s’ouvre : des photos bien centrées, choisies par l’empreinte
  var ECLO = [['macro-05', '50% 42%', 'Rose', 'Rosa'], ['macro-10', '50% 50%', 'Renoncule', 'Ranunculus'], ['macro-14', '52% 50%', 'Dahlia', 'Dahlia'], ['macro-16', '50% 46%', 'Dahlia', 'Dahlia'], ['macro-06', '44% 50%', 'Rose', 'Rosa'], ['macro-07', '48% 46%', 'Renoncule', 'Ranunculus'], ['macro-15', '56% 52%', 'Dahlia', 'Dahlia']];
  function ecloLeg(i) { var x = ECLO[(GRAINE + i) % ECLO.length]; return '<em>' + x[2] + '</em><i class="it">' + x[3] + '</i><span class="illu">photo d’illustration</span>'; }
  function eclo(i, cls) {
    var x = ECLO[(GRAINE + i) % ECLO.length];
    var im = '<img src="../_commun/photos/' + x[0] + '.webp" alt="" loading="lazy" decoding="async" style="object-position:' + x[1] + '">';
    return '<div class="eclo ' + (cls || '') + '" role="img" aria-label="Une fleur qui s’ouvre, vue de très près"><i>' + im + '</i><i>' + im + '</i><i>' + im + '</i><i>' + im + '</i><i>' + im + '</i></div>';
  }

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
  // un tiret seul ou un signe isolé reste collé au mot d’avant (jamais en tête de ligne)
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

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
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // ce qui arrive de saison chez un fleuriste en France, mois par mois (nom, nom botanique)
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
    [['Amaryllis', 'Hippeastrum'], ['Roses de Noël', 'Helleborus niger'], ['Branches de sapin', 'Abies'], ['Houx', 'Ilex aquifolium'], ['Poinsettias', 'Euphorbia pulcherrima']]
  ];
  var MOIS_ICI = MOIS[AUJ.getMonth()];

  /* les fêtes où l’on offre des fleurs, calculées pour les douze mois qui viennent */
  function paques(a) { var b = a % 19, c = Math.floor(a / 100), d = a % 100, f = Math.floor(c / 4), g = c % 4, h = Math.floor((c + 8) / 25), i = Math.floor((c - h + 1) / 3), k = (19 * b + c - f - i + 15) % 30, l = Math.floor(d / 4), m = d % 4, n = (32 + 2 * g + 2 * l - k - m) % 7, o = Math.floor((b + 11 * k + 22 * n) / 451), mo = Math.floor((k + n - 7 * o + 114) / 31), j = ((k + n - 7 * o + 114) % 31) + 1; return new Date(a, mo - 1, j); }
  function dimanche(a, mois, rang) { var d = new Date(a, mois, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (rang - 1)); return d; }
  function dernierDimanche(a, mois) { var d = new Date(a, mois + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function fetes(a) {
    var meres = dernierDimanche(a, 4), pent = paques(a); pent.setDate(pent.getDate() + 49);
    if (meres.getMonth() === pent.getMonth() && meres.getDate() === pent.getDate()) meres = dimanche(a, 5, 1);
    return [
      { n: 'La Saint-Valentin', g: 'fete-valentin', d: new Date(a, 1, 14), t: 'Des roses rouges, bien sûr. Ou tout simplement ses fleurs préférées.' },
      { n: 'La fête des grands-mères', g: 'ton-poudre', d: dimanche(a, 2, 1), t: 'Un bouquet de printemps, ou une plante qui dure.' },
      { n: 'Le 1er mai', g: 'fete-muguet', d: new Date(a, 4, 1), t: 'Le brin de muguet, qui porte bonheur.' },
      { n: 'La fête des mères', g: 'fete-meres', d: meres, t: 'Le grand jour des fleuristes : on commande quelques jours avant.' },
      { n: 'La fête des pères', g: 'lum-douce', d: dimanche(a, 5, 3), t: 'Une plante, un bouquet champêtre, pourquoi pas.' },
      { n: 'La Toussaint', g: 'fete-toussaint', d: new Date(a, 10, 1), t: 'Les chrysanthèmes et les compositions pour fleurir les tombes.' },
      { n: 'Noël', g: 'fete-noel', d: new Date(a, 11, 25), t: 'Amaryllis, houx, sapin : la table et la porte en fête.' }
    ];
  }
  var jour0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var PROCHAINES = fetes(AUJ.getFullYear()).concat(fetes(AUJ.getFullYear() + 1)).filter(function (x) { return x.d >= jour0; }).slice(0, 5);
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

  /* ---------------- le compositeur : ses fleurs, ses teintes, ses papiers ---------------- */
  var ESPECES = [['rose', 'Roses', 'Rosa'], ['pivoine', 'Pivoines', 'Paeonia'], ['renoncule', 'Renoncules', 'Ranunculus'], ['tulipe', 'Tulipes', 'Tulipa'],
    ['anemone', 'Anémones', 'Anemone'], ['gerbera', 'Gerberas', 'Gerbera'], ['pavot', 'Pavots', 'Papaver'], ['sechees', 'Fleurs séchées', 'Lunaria, Cortaderia'],
    ['lys', 'Lys', 'Lilium'], ['chrysantheme', 'Chrysanthèmes', 'Chrysanthemum'], ['orchidee', 'Orchidées', 'Phalaenopsis'], ['gypsophile', 'Gypsophile', 'Gypsophila'],
    ['feuillage', 'Eucalyptus', 'Eucalyptus']].filter(function (x) { return NB['tige-' + x[0]] || (x[0] === 'orchidee' && NB['lum-douce'] >= 7); });
  var ESP_PH = { rose: 3, anemone: 2, renoncule: 1, tulipe: 1, sechees: 2 };
  // pour un deuil ou un mariage, la rose et la renoncule sont blanches
  var ESP_BLANC = { rose: 1, renoncule: 2 };
  function phEsp(f, blanc) {
    if (f === 'orchidee') return NB['tige-orchidee'] ? cle('tige-orchidee', 1) : cle('lum-douce', 7);
    var n = NB['tige-' + f] || 0; return n ? cle('tige-' + f, Math.min(n, (blanc && ESP_BLANC[f]) || ESP_PH[f] || 1)) : null;
  }
  // les fleurs que le compositeur propose selon l’occasion (index de OCCAS)
  var ESP_OCC = { def: ['rose', 'pivoine', 'renoncule', 'tulipe', 'anemone', 'gerbera', 'pavot', 'sechees'],
    2: ['rose', 'pivoine', 'renoncule', 'tulipe', 'anemone', 'pavot'], 4: ['renoncule', 'pivoine', 'rose', 'tulipe', 'gypsophile'],
    6: ['pivoine', 'rose', 'renoncule', 'gypsophile', 'feuillage', 'lys'], 7: ['lys', 'rose', 'chrysantheme', 'orchidee', 'feuillage'] };
  var TONS = [['poudre', 'Poudré', '#efc6bd', 'dans les tons poudrés'], ['blanc', 'Blanc', '#f6f2ea', 'dans les blancs'], ['vif', 'Vif', '#c2263a', 'dans les tons vifs'],
    ['solaire', 'Solaire', '#efb02c', 'dans les jaunes et les orangés'], ['champetre', 'Champêtre', 'conic-gradient(#e0574a 0 25%,#f0b52e 0 50%,#6b7bd1 0 75%,#f2ede4 0)', 'champêtre, de toutes les couleurs'],
    ['violet', 'Violet', '#7b4a9c', 'dans les violets et les mauves'], ['sec', 'Séché', '#c9b089', 'en fleurs séchées']].filter(function (x) { return NB['ton-' + x[0]]; });
  var TAILLES = [['petit', 'Petit', .84, 'un petit bouquet'], ['moyen', 'Moyen', .94, 'un bouquet moyen'], ['genereux', 'Généreux', 1.04, 'un bouquet généreux']];
  var PAPIERS = [['kraft', 'Kraft', '#c49a68', 'emballé dans du papier kraft'], ['soie', 'Soie blanche', '#f6f1ea', 'emballé dans du papier de soie blanc'],
    ['poudre', 'Poudré', '#ecc9c1', 'emballé dans un papier poudré'], ['noir', 'Noir', '#2b2826', 'emballé dans un papier noir'], ['sans', 'Sans papier', '#cdb489', 'sans papier, simplement noué de raphia']];
  // [bouton, dans la demande, teinte proposée, mot d’exemple sur la carte]
  var OCCAS = [['Pour offrir', 'pour offrir', '', 'Avec toute mon affection.'], ['Un anniversaire', 'pour un anniversaire', '', 'Joyeux anniversaire, maman.'],
    ['Je t’aime', 'pour dire je t’aime', 'vif', 'Je t’aime.'], ['Merci', 'pour dire merci', 'champetre', 'Merci pour tout !'],
    ['Une naissance', 'pour une naissance', 'poudre', 'Bienvenue, petite Jeanne !'], ['Pour la maison', 'pour la maison', '', 'Rien, ou quelques mots.'],
    ['Un mariage', 'pour un mariage', 'blanc', ''], ['Un deuil', 'pour un deuil', 'blanc', 'À notre ami, avec toute notre affection.']];
  var FORMES = [['gerbe', 'Une gerbe', 'une gerbe'], ['couronne', 'Une couronne', 'une couronne'], ['coussin', 'Un coussin', 'un coussin de fleurs'],
    ['dessus', 'Un dessus de cercueil', 'un dessus de cercueil'], ['bouquet', 'Un bouquet', 'un bouquet pour la famille'], ['plante', 'Une plante', 'une plante']];
  // une photo par fête : les fleurs de chaque fête
  function phFete(g) { var l = groupe(g); return l.length ? l[GRAINE % l.length] : tire('bouquet', 5); }

  /* ================= les pages ================= */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', v: nom },
    { id: 'bouquets', nom: 'Bouquets', v: 'Les bouquets' },
    { id: 'plantes', nom: 'Plantes', v: 'Les plantes' },
    { id: 'mariages', nom: 'Mariages', v: 'Les mariages' },
    { id: 'deuil', nom: 'Deuil', v: 'Le deuil' },
    { id: 'cadeaux', nom: 'Cadeaux', v: 'Offrir' },
    { id: 'commander', nom: 'Commander', v: 'Votre bouquet' },
    { id: 'venir', nom: 'Venir', v: 'La boutique' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });

  /* ---------- l’accueil ---------- */
  var heroPh = [], nHero = DISPO === 'c' ? 4 : DISPO === 'a' ? 2 : 0;
  for (var i = 0; i < nHero; i++) heroPh.push(sienne() || (i === 0 ? tire('bouquet', 0) : i === 1 ? tire('atelier', 0) : i === 2 ? tire('mains', 0) : tire('macro', 0)));
  var resteP = PERSO.slice(persoPris);
  var creations = resteP.length >= 2 ? resteP.slice(0, 8) : [];
  persoPris += creations.length;
  var atPh = [sienne() || tire('mains', 1), sienne() || tire('atelier', 1)];

  // la double page : une photo d’atelier assez riche pour tenir toute la largeur (pas les deux boutons sur fond blanc)
  var SPREAD = (P.atelier || []).filter(function (k) { return k !== heroPh[1] && !/^atelier-1[67]$/.test(k); })[0] || tire('atelier', 0);
  var lignesNom ='<h1 class="nom lettres" id="nom" aria-label="' + e(nom) + '"></h1>';
  var metier = '<p class="h-metier"><span class="maj">Fleuriste</span>' + (ville ? '<span class="maj">' + e(aVille) + '</span>' : '') + '</p>';
  var dit = '<p class="h-dit ap d2">Bouquets de saison, plantes, mariages et deuil. <b>Des fleurs fraîches, composées pour vous</b>' + (adr ? ', au ' + e(adr) + '.' : ', ' + e(aVille) + '.') + '</p>';
  var cta = '<div class="cta ap d3"><a class="btn" href="#commander">Composer un bouquet</a>' + (tel ? '<a class="btn creux" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '<a class="btn creux" href="#venir">Venir à la boutique</a>') + '</div>';
  var hPhotos;
  if (DISPO === 'a') hPhotos = '<div class="h-photos">' + cadre(heroPh[0], 'ph1 arche rv', '(max-width: 900px) 80vw, 34vw', null, 'eager') + cadre(heroPh[1], 'ph2 rv d1', '(max-width: 900px) 45vw, 18vw', null, 'eager') +
    '<p class="h-leg ap d2"><em>' + (typeof heroPh[0] === 'object' ? 'À la boutique' : 'De saison') + '</em>' + illu(heroPh[0]) + '</p></div>';
  else if (DISPO === 'b') hPhotos = '<div class="h-photos">' + eclo(0, 'h-eclo') + '<p class="h-leg ap d2">' + ecloLeg(0) + '</p></div>';
  else hPhotos = '<div class="h-photos">' + heroPh.map(function (k, i) { return cadre(k, 'rv' + (i === 1 ? ' arche' : ''), '(max-width: 900px) 33vw, 18vw', null, 'eager'); }).join('') + '</div>';
  var hTexte = DISPO === 'c'
    ? '<div class="h-texte">' + metier + lignesNom + '<div class="h-bas">' + dit + cta + '</div></div>'
    : '<div class="h-texte">' + metier + lignesNom + dit + cta + '</div>';

  var faits = [];
  if (F.creation) faits.push('<div><b>' + e(F.creation) + '</b><span>l’année d’ouverture</span></div>');
  if (NB_JOURS) faits.push('<div><b>' + NB_JOURS + ' jours</b><span>sur 7, ouverts</span></div>');
  if (F.communes && F.communes.length) faits.push('<div><b>' + F.communes.length + ' communes</b><span>livrées autour ' + (ville ? (/^[aeiouyâàéèêîïôûœh]/i.test(ville) ? 'd’' : 'de ') + e(ville) : '') + '</span></div>');

  var accueil =
    '<section class="heros" id="heros"><div class="l">' + (DISPO === 'b' || DISPO === 'c' ? hPhotos + hTexte : hTexte + hPhotos) + '</div></section>' +
    '<section class="bloc atelier"><div class="l atelier-g"><div>' +
      '<p class="kick maj ap"><b>L’atelier</b></p>' +
      '<p class="t at-phrase ap">Ici, les fleurs arrivent fraîches, se choisissent une à une et repartent <em>en bouquet</em>.</p>' +
      '<div class="at-mots ap d1">' + (F.description ? '<p class="at-cite">« ' + e(F.description) + ' »</p><p class="doux">' + e(qui || nom) + '</p>'
        : '<p class="p">Un bouquet pour un anniversaire, une plante pour la maison, les fleurs d’un mariage ou celles d’un dernier au revoir&nbsp;: dites ce que vous imaginez, il se compose avec ce que la saison offre de plus beau.</p>') +
      (faits.length ? '<div class="faits">' + faits.join('') + '</div>' : '') + '</div></div>' +
      '<div class="at-ph">' + cadre(atPh[0], 'rv', '(max-width: 900px) 50vw, 22vw') + cadre(atPh[1], 'rv fente', '(max-width: 900px) 50vw, 22vw') + '</div>' +
    '</div></section>' +
    '<section class="spread"><div class="l"><figure>' + '<div class="ph rv fente grande"><div class="px-in" data-px="-.07">' + img(SPREAD, '', '100vw') + '</div></div>' +
      '<figcaption class="leg"><em>L’atelier, un matin</em>' + illu(SPREAD) + '</figcaption></figure></div></section>' +
    '<section class="bloc saison profond"><div class="l saison-g"><div>' +
      '<p class="t mois lettres"><em>La saison</em>' + cap(MOIS_NOMS[AUJ.getMonth()]) + '</p>' +
      '<ul class="especes">' + MOIS_ICI.map(function (x, i) { return '<li class="ap d' + Math.min(3, i) + '"><b>' + e(x[0]) + '</b><i>' + e(x[1]) + '</i></li>'; }).join('') + '</ul>' +
      '<p class="p ap" style="margin-top:22px">Ce qui arrive en ce moment chez les fleuristes, selon les producteurs et les arrivages.</p></div>' +
      '<div>' + eclo(DISPO === 'b' ? 3 : 1, 'lente') + '<p class="leg">' + ecloLeg(DISPO === 'b' ? 3 : 1) + '</p></div>' +
    '</div></section>' +
    (creations.length ? '<section class="bloc creations"><div class="l"><p class="kick maj ap"><b>Vos créations</b></p><h2 class="ap">Sortis <em>de l’atelier</em></h2>' +
      '<div class="mur n' + Math.min(creations.length, 4) + '">' + creations.map(function (p) { return '<div class="ph rv perso" style="--r:' + borne(p.r, .66, 1.5) + '">' + img(p, 'Une création de ' + nom, '(max-width: 900px) 50vw, 25vw') + '</div>'; }).join('') + '</div></div></section>' : '') +
    '<section class="bloc sommaire"><div class="l"><p class="kick maj ap"><b>Le site</b></p><h2 class="ap">Feuilleter <em>la boutique</em></h2><nav class="som" aria-label="Les pages du site">' +
      [['bouquets', 'Bouquets', 'de saison, à composer', tire('bouquet', 1)], ['plantes', 'Plantes', 'selon votre lumière', tire('plantes', 0)], ['mariages', 'Mariages', 'du bouquet à la salle', tire('mariee', 0)],
        ['deuil', 'Deuil', 'dire au revoir avec des fleurs', tire('deuil', 0)], ['cadeaux', 'Cadeaux', 'les fêtes qui arrivent', tire('offrir', 0)], ['commander', 'Commander', 'votre bouquet en quelques choix', tire('bouquet', 2)]]
        .map(function (x, i) { return '<a class="ap d' + (i % 2) + '" href="#' + x[0] + '"><span><span class="s-n">' + x[1] + '</span><span class="s-d">' + x[2] + '</span></span>' + cadre(x[3], '', '160px') + '</a>'; }).join('') +
    '</nav></div></section>' +
    '<section class="bloc boutique"><div class="l"><div class="boutique-g"><div>' +
      '<p class="kick maj ap"><b>La boutique</b></p>' +
      '<p class="t adresse-g lettres">' + (adr ? e(adr) : 'À ' + e(ville)) + '</p>' +
      (adr ? '<p class="doux ap" style="margin-top:12px;font-size:19px">' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' : '<p class="ap" style="margin-top:14px">' + ici('Ici, votre adresse') + '</p>') +
      (ETAT ? '<p class="ouvert ap' + (ETAT.oui ? ' oui' : '') + '">' + e(ETAT.t) + '</p>' : '') +
      '<div class="cta ap"><a class="btn" href="#venir">Horaires et accès</a>' + (tel ? '<a class="btn creux" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div></div>' +
      '<figure>' + cadre(tire('atelier', 2), 'rv rond', '(max-width: 900px) 100vw, 50vw') + '<figcaption class="leg">' + illu(tire('atelier', 2)) + '</figcaption></figure></div>' +
      '<div class="avis ap"><p class="maj doux">Ce qu’en disent vos clients</p><p class="t">Les mots de vos clients viendront ici.</p><p class="p">' + ici('Ici, les avis laissés sur Google, recopiés tels quels') + '</p></div>' +
    '</div></section>';

  /* ---------- bouquets ---------- */
  var mosaK = [sienne() || tire('bouquet', 3), sienne() || tire('bouquet', 4), sienne() || tire('mains', 2), sienne() || tire('atelier', 3)];
  var PL = ['I', 'II', 'III', 'IV'];
  var bouquets =
    '<section class="p-tete"><div class="l p-tete-g"><div><p class="kick maj ap"><b>Bouquets</b></p><h1 class="t titre-p lettres">Les <em>bouquets</em></h1></div>' +
      '<div><p class="chapeau ap d1">Ronds ou déstructurés, petits ou généreux, ils suivent la saison. Dites l’occasion, la couleur, le budget&nbsp;: le bouquet se compose pour vous.</p>' +
      '<div class="cta ap d2"><a class="btn" href="#commander">Composer le vôtre</a></div></div></div></section>' +
    '<section class="bloc" style="padding-top:20px"><div class="l"><div class="mosa">' +
      mosaK.map(function (k, i) { return '<figure class="m' + (i + 1) + '"' + (i === 1 || i === 2 ? ' data-px="' + (i === 1 ? .05 : -.04) + '"' : '') + '>' + cadre(k, 'rv' + (i === 0 ? ' arche' : i === 3 ? ' fente' : ''), i === 0 ? '(max-width: 900px) 100vw, 42vw' : '(max-width: 900px) 50vw, 26vw') +
        '<figcaption class="leg"><em>Planche ' + PL[i] + '</em>' + (typeof k === 'object' ? '<span>une création de ' + e(nom) + '</span>' : illu(k)) + '</figcaption></figure>'; }).join('') +
      '</div><ul class="styles">' +
        '<li class="ap"><b>Le <em>champêtre</em></b><span>Comme cueilli au jardin&nbsp;: des tiges libres, du mouvement, des fleurs qui se mélangent.</span></li>' +
        '<li class="ap d1"><b>Le <em>rond</em></b><span>Serré, net et élégant. Il se pose partout et se tient tout seul.</span></li>' +
        '<li class="ap d2"><b>Le <em>déstructuré</em></b><span>Des hauteurs différentes, de l’air entre les fleurs, une tige qui dépasse.</span></li>' +
        '<li class="ap d3"><b>Le <em>monochrome</em></b><span>Une seule couleur, plusieurs fleurs&nbsp;: l’effet est immédiat.</span></li>' +
      '</ul></div></section>' +
    '<section class="bloc tenir profond"><div class="l tenir-g"><div>' + eclo(2, 'lente') + '<p class="leg" style="justify-content:center">' + ecloLeg(2) + '</p></div>' +
      '<div class="gestes"><p class="kick maj ap"><b>Pour qu’il tienne</b></p><h2 class="ap" style="margin-bottom:34px">Trois gestes, <em>des jours</em> de plus</h2>' +
      '<p class="ap"><em>Recoupez</em> les tiges en biais, de deux centimètres, avec un couteau bien propre.</p>' +
      '<p class="ap d1"><em>Changez l’eau</em> tous les deux jours, dans un vase lavé, sans feuilles sous l’eau.</p>' +
      '<p class="ap d2"><em>Éloignez-le</em> du soleil direct, du radiateur et de la corbeille de fruits, qui fait faner plus vite.</p></div>' +
    '</div></section>' +
    '<section class="bloc"><div class="l appel"><p class="t lettres">Le vôtre, <em>en quelques choix</em></p><a class="btn ap" href="#commander">Composer mon bouquet</a></div></section>';

  /* ---------- plantes ---------- */
  var LUM = [['soleil', 'Plein soleil', 'Cactus, plantes grasses, aloe vera, olivier en pot, lavande', 'Près d’une fenêtre au sud, elles aiment la chaleur et un arrosage léger.'],
    ['douce', 'Lumière douce', 'Orchidées, monstera, ficus, pilea, dracaena', 'Une pièce claire, sans soleil direct sur les feuilles&nbsp;: la plupart des plantes d’intérieur s’y plaisent.'],
    ['ombre', 'Peu de lumière', 'Sansevieria, zamioculcas, pothos, calathea, aspidistra', 'Un couloir, une salle de bains, un coin un peu sombre&nbsp;: elles s’en contentent très bien.']];
  var plantes =
    '<section class="p-tete"><div class="l h-plante"><div><p class="kick maj ap"><b>Plantes</b></p><h1 class="t titre-p lettres">Les <em>plantes</em></h1>' +
      '<p class="chapeau ap d1" style="margin-top:26px">Plantes vertes, orchidées, plantes fleuries de saison&nbsp;: de quoi faire entrer un peu de jardin chez soi, avec le conseil qui va avec.</p></div>' +
      '<figure>' + cadre(tire('plantes', 0), 'rv fente', '(max-width: 900px) 100vw, 55vw') + '<figcaption class="leg">' + illu(tire('plantes', 0)) + '</figcaption></figure></div></section>' +
    '<section class="bloc" style="padding-top:40px"><div class="l"><p class="kick maj ap"><b>Selon votre lumière</b></p><h2 class="ap">Dites-nous <em>où elle ira</em></h2>' +
      '<ul class="lum">' + LUM.map(function (x, i) {
        var g = groupe('lum-' + x[0]), k = g.length ? g[(GRAINE + i) % g.length] : tire('plantes', i + 1); if (k === tire('plantes', 0) && g.length > 1) k = g[(GRAINE + i + 1) % g.length];
        return '<li class="ap d' + i + '">' + cadre(k, 'rv' + (i === 1 ? ' arche' : ''), '(max-width: 900px) 100vw, 30vw') + '<p class="t">' + x[1] + '</p><p class="noms">' + x[2] + '</p><p class="p">' + x[3] + '</p></li>'; }).join('') +
      '</ul></div></section>' +
    '<section class="bloc" style="padding-top:20px"><div class="l"><p class="kick maj ap"><b>À la boutique</b></p><h2 class="ap">Selon <em>les arrivages</em></h2>' +
      '<ul class="liste-mots">' + ['Plantes vertes', 'Orchidées', 'Plantes fleuries', 'Plantes grasses', 'Cache-pots', 'Conseils de rempotage', 'Compositions en coupe'].map(function (x, i) { return '<li class="ap d' + (i % 4) + '">' + x + '</li>'; }).join('') + '</ul>' +
      '<p class="p ap" style="margin-top:30px">Une plante à offrir dure plus longtemps qu’un bouquet&nbsp;: elle se livre comme lui, avec une carte.</p></div></section>';

  /* ---------- mariages ---------- */
  var PROGRAMME = [['Le bouquet de la mariée', 'et son petit frère, celui qu’on lance'], ['La boutonnière', 'pour le marié, les témoins, les papas'], ['La cérémonie', 'l’arche, l’allée, la mairie ou l’église'],
    ['Les tables', 'centres de table, chemins de fleurs, plan de table'], ['La voiture', 'un bouquet sur le capot, quelques rubans'], ['Les cheveux', 'une couronne, un peigne, quelques fleurs piquées']];
  var mariages =
    '<section class="fairepart"><div class="l fp-g">' + cadre(tire('mariee', 0), 'arche rv', '(max-width: 900px) 100vw, 24vw') +
      '<div class="fp-mid"><p class="kick maj ap" style="justify-content:center"><b>Mariages</b></p><h1 class="t titre-p lettres">Le jour J, <em>en fleurs</em></h1>' +
      '<p class="chapeau ap d1">Du bouquet de la mariée aux centres de table, les fleurs se pensent ensemble, à vos couleurs et à votre saison.</p>' +
      '<div class="cta ap d2" style="justify-content:center"><a class="btn" href="#commander" data-occ="6">Parlons de votre date</a></div></div>' +
      cadre(tire('tables', 0), 'arche rv', '(max-width: 900px) 100vw, 24vw') + '</div></section>' +
    '<section class="bloc" style="padding-top:20px"><div class="l"><ul class="programme">' + PROGRAMME.map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
      '<div class="mosa-m">' + [[tire('mariee', 1), 'Le bouquet de la mariée'], [tire('boutonniere', 0), 'La boutonnière'], [tire('ceremonie', 0), 'La cérémonie'], [tire('tables', 1), 'Les tables']].map(function (x, i) {
        return '<figure>' + cadre(x[0], 'rv' + (i % 2 ? ' fente' : ''), '(max-width: 900px) 50vw, 24vw') + '<figcaption class="leg"><em>' + x[1] + '</em></figcaption></figure>'; }).join('') + '</div>' +
      '<p class="leg" style="justify-content:flex-end"><span class="illu">photos d’illustration</span></p></div></section>' +
    '<section class="bloc profond"><div class="l"><p class="kick maj ap"><b>Le calendrier des fleurs</b></p><h2 class="ap">Chaque mois <em>a ses fleurs</em></h2>' +
      '<ul class="calendrier">' + MOIS.map(function (m, i) { return '<li class="ap d' + (i % 4) + (i === AUJ.getMonth() ? ' ici-m' : '') + '"><b>' + cap(MOIS_NOMS[i]) + '</b><span>' + m.slice(0, 3).map(function (x) { return x[0]; }).join(', ') + '</span></li>'; }).join('') + '</ul>' +
      '<p class="p ap" style="margin-top:34px">Choisir des fleurs de saison, c’est la garantie de fleurs plus belles, qui tiennent toute la journée. Celles qu’on aime pour un mariage&nbsp;: pivoines, roses de jardin, renoncules, gypsophile, eucalyptus, en blanc, en ivoire ou en poudré.</p></div></section>' +
    '<section class="bloc"><div class="l"><p class="kick maj ap"><b>Comment on travaille</b></p><p class="facon ap">Tout commence par <em>un rendez-vous</em>&nbsp;: vos couleurs, le lieu, le nombre de tables, vos envies. Vient ensuite une proposition écrite, puis <em>le jour J</em>, la livraison et la mise en place si vous le souhaitez, pour que vous n’ayez à penser à rien.</p>' +
      '<div class="cta ap"><a class="btn" href="#commander" data-occ="6">Demander un rendez-vous</a></div></div></section>';

  /* ---------- deuil ---------- */
  var COMPOS = [['La gerbe', 'posée sur le cercueil ou à ses pieds'], ['La couronne', 'ronde et pleine, la plus traditionnelle'], ['Le coussin', 'un cœur ou un coussin de fleurs serrées'],
    ['Le dessus de cercueil', 'une longue composition'], ['Le bouquet', 'pour la maison de la famille'], ['La plante', 'qui dure, pour se souvenir']];
  var BLANCS = [['lys', 'Lys', 'Lilium'], ['rose', 'Roses blanches', 'Rosa'], ['chrysantheme', 'Chrysanthèmes', 'Chrysanthemum'], ['orchidee', 'Orchidées', 'Phalaenopsis'], ['feuillage', 'Feuillage', 'Eucalyptus']]
    .filter(function (x) { return phEsp(x[0], true); });
  var P_GERBE = (P.gerbe || []).slice(0, 2);
  var LEG_DEUIL = { 'adieu-04': 'Une gerbe de lys et de roses blanches', 'adieu-05': 'Des lys blancs, pour la maison de la famille', 'adieu-06': 'Lys, chrysanthèmes et feuillage' };
  var deuil =
    '<section class="deuil-t bloc"><div class="l deuil-g">' + cadre(tire('deuil', 0), 'rv', '(max-width: 900px) 100vw, 46vw') +
      '<div class="deuil-col"><p class="kick maj ap"><b>Deuil</b></p><h1 class="t titre-p lettres">Dire <em>au revoir</em></h1>' +
      '<p class="chapeau ap d1" style="margin-top:26px">Des fleurs pour accompagner, pour remercier, pour se souvenir. Appelez&nbsp;: dites-nous l’occasion et votre budget, on vous propose un bouquet.</p>' +
      '<ul class="compos">' + COMPOS.map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
      '<p class="p ap">Les fleurs peuvent être portées au funérarium, à l’église, au cimetière ou chez la famille, avec un ruban et quelques mots.</p>' +
      '<p class="p ap">' + ici('Ici, les communes et les délais de livraison') + '</p>' +
      (tel ? '<div class="ap" style="margin-top:40px"><p class="maj doux" style="margin-bottom:10px">Par téléphone</p><a class="tel-g" ' + telLien + '>' + e(tel) + '</a></div>' : '<div class="cta ap"><a class="btn" href="#commander" data-occ="7">Écrire une demande</a></div>') +
      '</div></div></section>' +
    '<section class="bloc"><div class="l"><p class="kick maj ap"><b>Les fleurs du souvenir</b></p><h2 class="ap">Des fleurs <em>blanches</em>, le plus souvent</h2>' +
      '<p class="p ap" style="margin-top:20px;max-width:40em">Le blanc, le crème, un vert tendre&nbsp;: ce sont les couleurs que l’on choisit le plus pour dire au revoir. Les fleurs préférées de la personne ont aussi toute leur place&nbsp;: dites-le simplement.</p>' +
      '<ul class="blancs">' + BLANCS.map(function (x, i) { return '<li class="ap d' + (i % 4) + '">' + cadre(phEsp(x[0], true), 'rv', '(max-width: 900px) 50vw, 19vw', x[1]) + '<p class="t">' + x[1] + '</p><p class="noms">' + x[2] + '</p></li>'; }).join('') + '</ul>' +
      '<div class="deuil-ph">' + P_GERBE.map(function (k, i) { return '<figure>' + cadre(k, 'rv' + (i ? ' fente' : ''), '(max-width: 900px) 100vw, 45vw') + '<figcaption class="leg"><em>' + (LEG_DEUIL[k] || 'Des fleurs blanches') + '</em>' + illu(k) + '</figcaption></figure>'; }).join('') + '</div>' +
      '<div class="cta ap" style="margin-top:44px"><a class="btn" href="#commander" data-occ="7">Préparer une demande</a></div></div></section>';

  /* ---------- cadeaux ---------- */
  var offK = sienne() || tire('offrir', 0);
  var OCC_C = [[4, tire('naissance', 0), 'Une naissance', 'Renoncules, roses poudrées, gypsophile', 'Des tons tendres et légers, pour la maman et pour la maison.'],
    [2, phFete('fete-valentin'), 'Je t’aime', 'Roses rouges, pivoines, renoncules', 'Des roses rouges, bien sûr. Ou ses fleurs à elle, à lui.'],
    [1, tire('offrir', 1), 'Un anniversaire', 'Ses couleurs, ses fleurs préférées', 'Un bouquet qui lui ressemble, et un mot sur la carte.'],
    [3, phFete('ton-champetre'), 'Merci', 'Un bouquet champêtre', 'Pour une hôtesse, une maîtresse, un voisin&nbsp;: un merci qui se voit.']];
  var cadeaux =
    '<section class="p-tete"><div class="l offrir-g">' + cadre(offK, 'rv arche', '(max-width: 900px) 100vw, 50vw') +
      '<div><p class="kick maj ap"><b>Cadeaux</b></p><h1 class="t titre-p lettres">Offrir <em>des fleurs</em></h1>' +
      '<p class="chapeau ap d1" style="margin-top:26px">Pour un anniversaire, un merci, une naissance, ou sans raison. Avec une carte et quelques mots, à emporter ou à faire porter.</p>' +
      '<div class="cta ap d2"><a class="btn" href="#commander">Composer un bouquet</a></div><p class="leg">' + illu(offK) + '</p></div></div></section>' +
    '<section class="bloc" style="padding-top:30px"><div class="l"><p class="kick maj ap"><b>Pour chaque occasion</b></p><h2 class="ap">À chacun <em>ses fleurs</em></h2>' +
      '<ul class="occas">' + OCC_C.map(function (x, i) { return '<li class="ap d' + i + '"><a href="#commander" data-occ="' + x[0] + '">' + cadre(x[1], 'rv' + (i === 1 ? ' arche' : ''), '(max-width: 900px) 50vw, 24vw') + '<p class="t">' + x[2] + '</p><p class="noms">' + x[3] + '</p><p class="p">' + x[4] + '</p></a></li>'; }).join('') + '</ul>' +
      '<p class="leg" style="justify-content:flex-end"><span class="illu">photos d’illustration</span></p></div></section>' +
    '<section class="bloc profond"><div class="l"><p class="kick maj ap"><b>À noter</b></p><h2 class="ap">Les prochaines <em>fêtes à fleurs</em></h2>' +
      '<ul class="ephem">' + PROCHAINES.map(function (x, i) { return '<li class="ap d' + (i % 4) + '">' + cadre(phFete(x.g), 'rv', '(max-width: 1100px) 40vw, 17vw', x.n) + '<span class="j">' + x.d.getDate() + '</span><p class="n">' + e(x.n) + '<small>' + MOIS_NOMS[x.d.getMonth()] + ', ' + dans(x.d) + '</small></p><p class="x">' + e(x.t) + '</p></li>'; }).join('') + '</ul></div></section>' +
    '<section class="bloc"><div class="l entreprise-g"><div><p class="kick maj ap"><b>Entreprises</b></p><h2 class="ap">Fleurir <em>un accueil</em></h2>' +
      '<p class="p ap" style="margin-top:20px">Un bouquet à l’accueil chaque semaine, les tables d’un séminaire, des fleurs pour remercier un client ou fêter un départ&nbsp;: on en parle et on prévoit ensemble.</p>' +
      '<div class="cta ap"><a class="btn creux" href="#commander">Écrire une demande</a></div></div>' +
      cadre(tire('atelier', 4), 'rv fente', '(max-width: 900px) 100vw, 52vw') + '</div></section>';

  /* ---------- commander : le compositeur ---------- */
  var commander =
    '<section class="p-tete"><div class="l p-tete-g"><div><p class="kick maj ap"><b>Commander</b></p><h1 class="t titre-p lettres">Votre <em>bouquet</em></h1></div>' +
      '<p class="chapeau ap d1">Composez l’idée de votre bouquet. On vous répond avec les plus belles fleurs du moment.</p></div></section>' +
    '<section class="bloc" style="padding-top:10px"><div class="l compo" id="compo">' +
      '<div class="c-scene"><div class="bq" id="bq" data-papier="kraft"><div class="bq-ph" id="bqPh"></div><div class="bq-pp"><i class="g papier-t"></i><i class="d papier-t"></i></div><span class="bq-lien"></span>' +
        '<div class="bq-etiq" aria-live="polite"><b id="etiqT"></b><span id="etiqS"></span></div></div><div class="c-choisies" id="choisies" aria-hidden="true"></div>' +
        '<p class="leg"><span class="illu">photo d’illustration, le bouquet suit vos choix</span></p></div>' +
      '<div class="c-choix">' +
        '<div class="c-q c-occ"><h3>L’occasion</h3><div class="puces" id="cOcc">' + OCCAS.map(function (x, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === 0) + '">' + x[0] + '</button>'; }).join('') + '</div></div>' +
        '<div class="c-q"><h3>Les fleurs <small id="cFlSous">plusieurs, si vous voulez</small></h3><div class="especes-c">' + ESPECES.map(function (x) {
          return '<button type="button" class="esp" data-f="' + x[0] + '" aria-pressed="false"' + (ESP_OCC.def.indexOf(x[0]) < 0 ? ' hidden' : '') + '><span class="esp-ph">' + cadre(phEsp(x[0]), 'esp-c', '120px', x[1]) + cadre(phEsp(x[0], true), 'esp-b', '120px', x[1]) + '</span><span><b class="esp-n">' + x[1] + '</b><i>' + x[2] + '</i></span></button>'; }).join('') + '</div>' +
          '<p class="p" style="margin-top:14px;font-size:15px">Selon la saison et l’arrivage&nbsp;: ce qui manque est remplacé par ce qui est le plus beau du moment.</p></div>' +
        '<div class="c-q" id="qTon"><h3>La teinte</h3><div class="puces" id="cTon">' + TONS.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '"><span class="pastille" style="background:' + x[2] + '"></span>' + x[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="c-q" id="qForme" hidden><h3>La composition</h3><div class="puces" id="cForme">' + FORMES.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="c-q" id="qTaille"><h3>La taille</h3><div class="puces" id="cTaille">' + TAILLES.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 1) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="c-q" id="qPapier"><h3>Le papier</h3><div class="puces" id="cPapier">' + PAPIERS.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '"><span class="pastille" style="background:' + x[2] + '"></span>' + x[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="c-q"><h3>Un mot, si vous voulez</h3><div hidden><div id="cMode"></div><input id="cDate" type="date"><div id="cOuW"><label for="cOu"></label><input id="cOu" type="text"></div></div>' +
          '<div class="champ"><label for="cCarte" id="cCarteL">Le mot sur la carte</label><textarea id="cCarte" maxlength="240" placeholder="Avec toute mon affection."></textarea></div>' +
          '<div class="champ"><label for="cPrenom">Votre prénom</label><input id="cPrenom" type="text" autocomplete="given-name"></div></div>' +
        '<div class="bon papier-t"><p class="maj">Votre demande, prête à partir</p><p class="msg" id="msg"></p><div class="cta" id="envoi"></div><small>Le message s’ouvre dans votre téléphone ou votre messagerie&nbsp;: vous le relisez, puis vous l’envoyez vous-même.</small></div>' +
      '</div></div></section>' +
    '<section class="bloc"><div class="l"><p class="kick maj ap"><b>Autrement</b></p><h2 class="ap">D’autres façons <em>de commander</em></h2><ul class="autres">' +
      '<li class="ap"><b>Par téléphone</b><span>' + (tel ? '<a ' + telLien + '>' + e(tel) + '</a>, aux heures d’ouverture.' : ici('Ici, votre numéro')) + '</span></li>' +
      '<li class="ap d1"><b>À la boutique</b><span>' + (adr ? e(adr) + ', ' + e(ville) + '.' : 'À ' + e(ville) + '. ' + ici('Ici, votre adresse') + '.') + ' On choisit ensemble, sur place.</span></li>' +
      '<li class="ap d2"><b>En livraison</b><span>Dites l’adresse et le jour&nbsp;: on vous répond si c’est possible, et à quel prix. ' + (F.communes && F.communes.length ? 'Communes livrées&nbsp;: ' + e(F.communes.join(', ')) + '.' : ici('Ici, vos communes livrées')) + '</span></li>' +
    '</ul></div></section>';

  /* ---------- venir ---------- */
  var mapsQ = encodeURIComponent([nom, adr, F.cp, ville].filter(Boolean).join(' '));
  var adrLignes = (function () { var m = /^(\d+\s*(?:bis|ter)?)\s+(.+)$/i.exec(adr); return m ? [m[1] + ' ' + m[2]] : [adr]; })();
  var venir =
    '<section class="p-tete"><div class="l"><p class="kick maj ap"><b>Venir</b></p><h1 class="t titre-p lettres">Venir <em>à la boutique</em></h1></div></section>' +
    '<section class="bloc venir" style="padding-top:10px"><div class="l venir-g"><div>' +
      '<p class="t adresse-xl ap">' + (adr ? adrLignes.map(e).join('<br>') + '<br><em>' + e((F.cp ? F.cp + ' ' : '') + ville) + '</em>' : '<em>' + e(ville) + '</em>') + '</p>' +
      (adr ? '' : '<p class="ap" style="margin-top:16px">' + ici('Ici, votre adresse') + '</p>') +
      '<div class="cta ap"><a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=' + mapsQ + '" target="_blank" rel="noopener">L’itinéraire</a>' + (tel ? '<a class="btn creux" ' + telLien + '>' + e(tel) + '</a>' : '') + (F.mail ? '<a class="btn creux" href="mailto:' + e(F.mail) + '">Écrire</a>' : '') + '</div>' +
      '<div class="ap" style="margin-top:50px"><p class="maj doux">Les horaires</p>' + (ETAT ? '<p class="ouvert' + (ETAT.oui ? ' oui' : '') + '">' + e(ETAT.t) + '</p>' : '') +
        (HOR ? '<ul class="horaires">' + ORDRE.map(function (j) { return '<li' + (j === MAINT.j ? ' class="auj"' : '') + '><b>' + JOURS[j] + '</b><span>' + texteJour(j) + '</span></li>'; }).join('') + '</ul><p class="p" style="font-size:14.5px;margin-top:10px">Horaires relevés sur OpenStreetMap, à confirmer ensemble.</p>'
          : '<p class="p" style="margin-top:14px">' + ici('Ici, vos horaires, jour par jour') + '</p>') + '</div>' +
      '<div class="ap" style="margin-top:44px"><p class="maj doux">Livraison</p>' + (F.communes && F.communes.length ? '<ul class="communes">' + F.communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p class="p" style="margin-top:12px">' + ici('Ici, les communes où vous livrez') + '</p>') + '</div>' +
      (F.facebook || F.instagram || F.mail ? '<p class="p ap" style="margin-top:34px">' + [F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '', F.facebook ? '<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '', F.instagram ? '<a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : ''].filter(Boolean).join(', ') + '</p>' : '') +
    '</div><figure>' + cadre(tire('atelier', 5), 'rv arche', '(max-width: 900px) 100vw, 42vw') + '<figcaption class="leg">' + illu(tire('atelier', 5)) + '</figcaption></figure></div></section>';

  var CONTENUS = { accueil: accueil, bouquets: bouquets, plantes: plantes, mariages: mariages, deuil: deuil, cadeaux: cadeaux, commander: commander, venir: venir };

  /* ================= le squelette ================= */
  var navHtml = PAGES.slice(1).filter(function (p) { return p.id !== 'commander'; }).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var plus = ['Abonnement de fleurs', 'Ateliers de composition', 'Fleurs séchées', 'Fleurs pour les entreprises', 'Le journal de la saison', 'Vos créations en photos'];
  // l’ouverture (07/12, remplace le volet Bonjour) : le papier de l’atelier fermé, une fleur qui s’assemble, le nom en italique
  var ouvHtml = '<div class="ouv" id="ouv" aria-hidden="true"><i class="pan g papier-t"></i><i class="pan d papier-t"></i>' +
    '<p class="ouv-nom">' + e(nom) + '</p><div class="ouv-fl"><div class="eclo"><i></i><i></i><i></i><i></i><i></i></div></div></div>';
  document.body.innerHTML = fr(
    ouvHtml +
    '<p class="apercu haut"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages&nbsp;: tout se modifie selon vos goûts.</span>' + KZ + '</p>' +
    '<header class="tete" id="tete"><div class="l tete-l"><a class="marque" href="#accueil">' + MOTS_NOM.map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' ') + '<small>Fleuriste' + (ville ? ' ' + e(aVille) : '') + '</small></a>' +
      '<nav class="nav" aria-label="Pages">' + navHtml + '</nav><a class="btn petit" href="#commander">Commander</a><button class="burger" id="burger" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>' +
    '<div class="menu papier-t" id="menu" aria-hidden="true"><button class="fermer" id="fermer" type="button">Fermer</button><nav aria-label="Menu">' +
      PAGES.map(function (p, i) { return '<a href="#' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' + (tel ? '<a class="m-tel" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div>' +
    '<div class="voile" id="voile" aria-hidden="true"><i class="pan g papier-t"></i><i class="pan d papier-t"></i><p class="v-nom"><span><small></small><b></b></span></p></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '">' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="l">' +
      '<p class="t pied-nom">' + e(nom) + '<br><em>fleuriste ' + e(aVille) + '</em></p>' +
      '<div class="pied-g"><div><h3>La boutique</h3><ul>' + (adr ? '<li>' + e(adr) + '</li>' : '') + '<li>' + e((F.cp ? F.cp + ' ' : '') + ville) + '</li>' + (tel ? '<li><a ' + telLien + '>' + e(tel) + '</a></li>' : '') + (F.mail ? '<li><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') + '</ul>' +
        (F.siret ? '<p class="note">SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
        '<div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>Et d’autres, si vous voulez</h3><ul>' + plus.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez. Rien n’est en ligne, rien n’est figé&nbsp;: textes, photos et couleurs se modifient.</p></div></div>' +
      '<p class="credits">' + (PERSO.length ? 'Les photos de vos créations sont les vôtres. ' : '') + 'Photos d’illustration, à remplacer par les vôtres&nbsp;: Pexels (' + e((F.credits || []).join(', ')) + ').</p>' +
      '<div class="pied-bas">' + KZ + '<span>Site imaginé par Kazura, créateur de sites pour les indépendants</span></div>' +
    '</div></footer>' +
    '<p class="apercu bas"><span>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</span></p>');
  document.title = F.titre || nom;

  /* ================= le nom, ajusté sans jamais couper un mot ================= */
  var hNom = $('#nom'), mesureur = document.createElement('span');
  mesureur.className = 'nom t';
  mesureur.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;font-size:100px;white-space:nowrap';
  document.body.appendChild(mesureur);
  var cache = {};
  function largeur(txt, acc) {
    var k = (acc ? '1' : '0') + txt;
    if (cache[k] == null) { mesureur.innerHTML = '<span class="ln' + (acc ? ' acc' : '') + '">' + e(txt) + '</span>'; cache[k] = mesureur.firstChild.getBoundingClientRect().width; }
    return cache[k];
  }
  function decoupes(mots, n) {
    if (n === 1) return [[mots]];
    var r = [];
    for (var i = 1; i <= mots.length - n + 1; i++) decoupes(mots.slice(i), n - 1).forEach(function (s) { r.push([mots.slice(0, i)].concat(s)); });
    return r;
  }
  var nomCle = '';
  function ajusterNom() {
    if (!hNom) return;
    var box = hNom.parentNode, W = box.getBoundingClientRect().width;
    var large = innerWidth >= 900;
    var Hmax = large ? innerHeight * (DISPO === 'c' ? .22 : .44) : innerHeight * .3;
    var maxPx = large ? 300 : 150;
    var best = null, nMax = Math.min(4, MOTS_NOM.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS_NOM, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return largeur(m.join(' '), n > 1 && i === n - 1); }));
      var t = Math.min(W * 100 / (w * 1.03), Hmax / (n * .92), maxPx);
      var score = t * (n === 2 ? 1.08 : 1);
      if (!best || score > best.s) best = { s: score, t: t, l: l };
    });
    if (!best) return;
    hNom.style.fontSize = Math.floor(best.t) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k === nomCle) return;
    nomCle = k;
    var idx = 0, vu = hNom.classList.contains('vu');
    hNom.innerHTML = best.l.map(function (m, i) {
      return '<span class="ln' + (best.l.length > 1 && i === best.l.length - 1 ? ' acc' : '') + '" aria-hidden="true">' + m.map(function (mot) {
        return '<span class="mot">' + Array.prototype.map.call(mot, function (c) { return '<span class="le" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
    if (vu) hNom.classList.add('vu');
  }
  // les autres titres : lettre à lettre, mot par mot (jamais coupés)
  $$('.lettres').forEach(function (t) {
    if (t === hNom) return;
    var idx = 0;
    (function marcher(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (m) {
            if (!m) return;
            if (/^\s+$/.test(m)) { f.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'mot';
            s.innerHTML = Array.prototype.map.call(m, function (ch) { return '<span class="le" style="--i:' + (idx++) + '">' + e(ch) + '</span>'; }).join('');
            f.appendChild(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1 && !c.classList.contains('le')) marcher(c);
      });
    })(t);
  });

  /* ================= le pétale qui tombe ================= */
  function petale(parent, x, y, dx, dy, opts) {
    if (calme || !parent) return;
    opts = opts || {};
    var p = document.createElement('i');
    p.className = 'petale';
    p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--x:' + dx + 'px;--y:' + dy + 'px;--w:' + (opts.w || 38) + ';--t:' + (opts.t || 6.5) + 's;--fin:' + (opts.fin == null ? 1 : opts.fin) +
      ';--img:url(../_commun/photos/macro-01-800.webp);--bp:' + (opts.bp || '40% 38%') + ';animation-delay:' + (opts.d || 0) + 's';
    parent.appendChild(p);
    requestAnimationFrame(function () { p.classList.add('tombe'); });
    if (opts.fin === 0) setTimeout(function () { p.remove(); }, ((opts.t || 6.5) + (opts.d || 0)) * 1000 + 200);
    return p;
  }
  function petaleHeros() {
    var h = $('#heros'); if (!h || calme) return;
    var W = h.clientWidth, Hh = h.clientHeight, large = innerWidth >= 900;
    var x = W * (DISPO === 'b' ? .44 : large ? .56 : .78);
    petale(h, x, -70, -W * (large ? .12 : .34), Hh + 40, { w: large ? 58 : 40, t: 9, d: .5, fin: 0, bp: '50% 30%' });
  }
  function pluie() {
    var pg = $('.page[data-page=mariages] .fairepart'); if (!pg || calme) return;
    $$('.petale', pg).forEach(function (p) { p.remove(); });
    var W = pg.clientWidth, Hh = pg.clientHeight;
    for (var i = 0; i < 9; i++) {
      var x = W * (.08 + ((i * 37 + GRAINE) % 84) / 100);
      petale(pg, x, -60, (i % 2 ? 1 : -1) * W * (.04 + (i % 3) * .03), Hh * (.55 + (i % 4) * .1), { w: 26 + (i % 3) * 8, t: 6 + (i % 4), d: i * .45, fin: 0, bp: (20 + i * 7) + '% ' + (30 + i * 5) + '%' });
    }
  }

  /* ================= apparitions ================= */
  // une photo masquée (clip-path) n’est jamais « vue » par l’observateur : on regarde son parent à sa place
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var t = x.target;
      (t._cibles || [t]).forEach(function (c) { c.classList.add(c.classList.contains('eclo') ? 'ouverte' : 'vu'); });
      vigie.unobserve(t);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .08 }) : null;
  function observer(page) {
    $$('.rv, .ap, .lettres, .eclo', page).forEach(function (el) {
      if (el === hNom || el.closest('.ouv')) return;
      if (calme || !vigie) { el.classList.add(el.classList.contains('eclo') ? 'ouverte' : 'vu'); return; }
      var cible = el.classList.contains('rv') ? el.parentNode : el;
      if (!cible._cibles) cible._cibles = []; if (cible._cibles.indexOf(el) < 0) cible._cibles.push(el);
      vigie.observe(cible);
    });
  }

  /* ================= défilement doux et photos qui flottent ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.15 });
  var flottants = [];
  function mesurerFlottants() {
    flottants = $$('.page.on [data-px]').map(function (el) { el.style.transform = ''; var r = el.getBoundingClientRect(); return { el: el, c: r.top + scrollY + r.height / 2, k: +el.getAttribute('data-px') }; });
  }
  var tete = $('#tete'), ombre = false, dernierY = -1;
  function auDefilement(y) {
    if (y === dernierY) return; dernierY = y;
    var o = y > 40; if (o !== ombre) { ombre = o; tete.classList.toggle('ombre', o); }
    if (innerWidth < 900) return;
    var mil = y + innerHeight / 2;
    for (var i = 0; i < flottants.length; i++) { var f = flottants[i], d = f.c - mil; if (Math.abs(d) < innerHeight * 1.3) f.el.style.transform = 'translate3d(0,' + (d * f.k).toFixed(1) + 'px,0)'; }
  }
  function boucle(t) { if (lenis) lenis.raf(t); auDefilement(window.scrollY); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= les pages et le papier qui s’enroule ================= */
  var voile = $('#voile'), courante = null, enCours = false;
  // 10/12 : les titres du sommaire (« Commander » le plus long) tiennent toujours à côté de leur photo ; tous à la même taille
  function ajusterSom() {
    var ns = $$('.som .s-n'), k = 1;
    ns.forEach(function (n) { n.style.fontSize = ''; });
    ns.forEach(function (n) { if (n.clientWidth && n.scrollWidth > n.clientWidth) k = Math.min(k, n.clientWidth / n.scrollWidth); });
    if (k < 1) ns.forEach(function (n) { n.style.fontSize = (parseFloat(getComputedStyle(n).fontSize) * k * .97).toFixed(1) + 'px'; });
  }
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    if (id === 'accueil') setTimeout(ajusterSom, 30);
    $$('.nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    courante = id;
    var pg = $('.page[data-page="' + id + '"]');
    enHaut();
    observer(pg);
    setTimeout(mesurerFlottants, 60);
    if (id === 'mariages') setTimeout(pluie, 500);
    if (lenis) lenis.resize();
  }
  function aller(id, avecVoile) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo(0, 0); return; }
    if (!avecVoile || calme || enCours) { montrer(id); return; }
    enCours = true;
    /* 10/12 nuit, passe de fond : au téléphone le voile se ferme et s'ouvre en 1 s au lieu de 2 s (CSS assorti en fin d'atelier.css) */
    var KV = innerWidth <= 700 ? 0.55 : 1;
    var p = PAGES[IDS.indexOf(id)];
    $('.v-nom small', voile).textContent = id === 'accueil' ? 'Fleuriste ' + aVille : nom;
    $('.v-nom b', voile).textContent = p.v;
    voile.className = 'voile ferme';
    setTimeout(function () {
      montrer(id);
      voile.className = 'voile ferme ouvre';
      setTimeout(function () { voile.className = 'voile'; enCours = false; }, 1000 * KV);
    }, 980 * KV);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    if (a.hasAttribute('data-occ')) choisirOcc(+a.getAttribute('data-occ'));
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  /* le menu du téléphone */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('deroule')) return; menu.classList.remove('deroule'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menu.classList.add('deroule'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 300); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= le compositeur ================= */
  var S = { fleurs: [], ton: TONS.length ? TONS[0][0] : '', taille: 'moyen', papier: 'kraft', occ: 0, mode: 'retrait', forme: 'gerbe' };
  var compo = $('#compo');
  function nomEsp(f) { var x = trouver(ESPECES, f); return S.occ === 7 && f === 'rose' ? 'Roses blanches' : S.occ === 7 && f === 'renoncule' ? 'Renoncules blanches' : x[1]; }
  var bq = $('#bq'), bqPh = $('#bqPh'), imgsTon = {};
  function trouver(l, v) { for (var i = 0; i < l.length; i++) if (l[i][0] === v) return l[i]; return null; }
  function photoTon(t) {
    if (!imgsTon[t]) {
      var k = t === '#deuil' ? (tire('gerbe', 0) || tire('deuil', 1)) : t === '#mariage' ? tire('mariee', 2) : groupe('ton-' + t)[0];
      var d = document.createElement('div'); d.innerHTML = img(k, t === '#deuil' ? 'Des fleurs blanches pour un deuil' : t === '#mariage' ? 'Un bouquet de mariée' : 'Un bouquet ' + (trouver(TONS, t) || ['', ''])[3], '(max-width: 980px) 82vw, 34vw', 'eager');
      imgsTon[t] = d.firstChild; bqPh.appendChild(imgsTon[t]);
    }
    return imgsTon[t];
  }
  function presser(boite, v) { $$('button', boite).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  function dateJolie(v) { if (!v) return ''; var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return JOURS[d.getDay()].toLowerCase() + ' ' + d.getDate() + ' ' + MOIS_NOMS[d.getMonth()]; }
  function message() {
    var ton = trouver(TONS, S.ton), taille = trouver(TAILLES, S.taille), pap = trouver(PAPIERS, S.papier);
    var noms = S.fleurs.map(function (f) { return nomEsp(f).toLowerCase(); });
    var avec = !noms.length ? '' : noms.length === 1 ? ', avec des ' + noms[0] : ', avec des ' + noms.slice(0, -1).join(', des ') + ' et des ' + noms[noms.length - 1];
    avec = avec.replace('des fleurs séchées', 'des fleurs séchées');
    var date = dateJolie($('#cDate').value), carte = $('#cCarte').value.trim(), prenom = $('#cPrenom').value.trim(), ou = $('#cOu').value.trim();
    var l = ['Bonjour,'];
    if (S.occ === 7) {
      var fo = trouver(FORMES, S.forme) || FORMES[0];
      l.push('je voudrais ' + fo[2] + ' pour des obsèques' + (ton && S.ton !== 'blanc' ? ', ' + ton[3] : ', dans les blancs') + avec + '.');
      if (carte) l.push('Sur le ruban : « ' + carte + ' »');
      l.push('Que pouvez-vous me proposer avec les fleurs du moment, et à quel prix ?');
    } else if (S.occ === 6) {
      l.push('nous nous marions bientôt et nous aimerions parler des fleurs avec vous' + (ton ? ', plutôt ' + ton[3] : '') + avec + '.');
      l.push('Pourriez-vous nous proposer un rendez-vous ?');
    } else {
      l.push('je voudrais ' + taille[3] + (ton ? ' ' + ton[3] : '') + avec + ', ' + pap[3] + '.');
      l.push('C’est ' + OCCAS[S.occ][1] + '.');
      if (carte) l.push('Sur la carte : « ' + carte + ' »');
      l.push('Que pouvez-vous me proposer avec les fleurs du moment, et à quel prix ?');
    }
    l.push('Merci' + (prenom ? ', ' + prenom : '') + ' !');
    return l.join('\n');
  }
  function majCompo(enrouler) {
    var ton = trouver(TONS, S.ton), taille = trouver(TAILLES, S.taille), pap = trouver(PAPIERS, S.papier);
    var deuilM = S.occ === 7, mariM = S.occ === 6;
    if (ton || deuilM || mariM) { var im = photoTon(deuilM && tire('gerbe', 0) ? '#deuil' : mariM && S.ton === 'blanc' && tire('mariee', 2) ? '#mariage' : S.ton); Object.keys(imgsTon).forEach(function (k) { imgsTon[k].classList.toggle('on', imgsTon[k] === im); }); }
    bq.style.setProperty('--taille', taille[2]);
    if (bq.getAttribute('data-papier') !== S.papier || enrouler) {
      bq.setAttribute('data-papier', S.papier);
      if (S.papier !== 'sans') { bq.classList.remove('enroule'); void bq.offsetWidth; bq.classList.add('enroule'); }
    }
    $('#etiqT').textContent = deuilM ? (trouver(FORMES, S.forme) || FORMES[0])[1] + ', ' + (ton ? ton[1] : 'Blanc').toLowerCase() : mariM ? 'Mariage, ' + (ton ? ton[1] : 'Blanc').toLowerCase() : (ton ? ton[1] : 'Bouquet') + ', ' + taille[1].toLowerCase();
    $('#etiqS').textContent = S.fleurs.length ? S.fleurs.map(nomEsp).join(', ') : deuilM ? 'Des fleurs blanches' : 'Les fleurs du moment';
    $('#choisies').innerHTML = S.fleurs.map(function (f) { return cadre(phEsp(f, deuilM || mariM), '', '60px'); }).join('');
    var msg = message();
    $('#msg').textContent = msg;
    var b = [];
    if (F.sms) b.push('<a class="btn" href="sms:' + e(F.sms) + '?&amp;body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>');
    if (F.mail) b.push('<a class="btn' + (F.sms ? ' creux' : '') + '" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent(S.occ === 6 ? 'Fleurs de mariage' : S.occ === 7 ? 'Fleurs pour un deuil' : 'Demande de bouquet') + '&amp;body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>');
    if (!F.sms && tel) b.push('<a class="btn' + (F.mail ? ' creux' : '') + '" ' + telLien + '>Appeler, ' + e(tel) + '</a>');
    if (!b.length) b.push('<button class="btn" type="button" id="copier">Copier la demande</button>');
    $('#envoi').innerHTML = b.join('');
    var cp = $('#copier'); if (cp) cp.addEventListener('click', function () { try { navigator.clipboard.writeText(msg); cp.textContent = 'Copiée'; } catch (x) {} });
  }
  function appliquerOcc() {
    var o = OCCAS[S.occ], liste = ESP_OCC[S.occ] || ESP_OCC.def, deuilM = S.occ === 7, mariM = S.occ === 6;
    presser($('#cOcc'), S.occ);
    // les fleurs de l’occasion, dans son ordre ; celles qui n’en sont pas sont retirées du bouquet
    var box = $('.especes-c');
    liste.forEach(function (f) { var b = $('.esp[data-f="' + f + '"]', box); if (b) box.appendChild(b); });
    $$('.esp', box).forEach(function (b) { var f = b.getAttribute('data-f'), dedans = liste.indexOf(f) >= 0; b.hidden = !dedans; $('.esp-n', b).textContent = nomEsp(f); });
    S.fleurs = S.fleurs.filter(function (f) { return liste.indexOf(f) >= 0; });
    $$('.esp', box).forEach(function (b) { b.setAttribute('aria-pressed', String(S.fleurs.indexOf(b.getAttribute('data-f')) >= 0)); });
    $('#cFlSous').textContent = deuilM ? 'des fleurs blanches, le plus souvent' : mariM ? 'blanc, ivoire, poudré' : S.occ === 4 ? 'des tons tendres' : 'plusieurs, si vous voulez';
    if (o[2] && trouver(TONS, o[2])) { S.ton = o[2]; presser($('#cTon'), S.ton); }
    compo.classList.toggle('mode-deuil', deuilM); compo.classList.toggle('mode-mariage', mariM);
    $('#qForme').hidden = !deuilM; $('#qTaille').hidden = deuilM || mariM; $('#qPapier').hidden = deuilM || mariM; $('#qTon').hidden = deuilM;
    if (deuilM && S.papier !== 'sans') { S.papier = 'sans'; presser($('#cPapier'), 'sans'); }
    $('#cCarteL').textContent = deuilM ? 'Le mot sur le ruban' : 'Le mot sur la carte';
    $('#cCarte').placeholder = o[3] || 'Quelques mots, si vous voulez.';
    $('#cCarte').closest('.champ').hidden = mariM;
    $('#cOu').previousElementSibling.textContent = deuilM ? 'Livrée à (funérarium, église, commune)' : 'Livré à (commune)';
  }
  function choisirOcc(i) { S.occ = i; appliquerOcc(); majCompo(); }
  $$('.esp').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f'), k = S.fleurs.indexOf(f);
      if (k < 0) S.fleurs.push(f); else S.fleurs.splice(k, 1);
      b.setAttribute('aria-pressed', String(k < 0)); majCompo();
    });
  });
  [['#cTon', 'ton'], ['#cTaille', 'taille'], ['#cPapier', 'papier'], ['#cOcc', 'occ'], ['#cMode', 'mode'], ['#cForme', 'forme']].forEach(function (x) {
    $(x[0]).addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v'); S[x[1]] = x[1] === 'occ' ? +v : v; presser($(x[0]), v);
      if (x[1] === 'mode') $('#cOuW').hidden = v !== 'livraison';
      if (x[1] === 'occ') appliquerOcc();
      majCompo();
    });
  });
  ['#cDate', '#cCarte', '#cPrenom', '#cOu'].forEach(function (s) { $(s).addEventListener('input', function () { majCompo(); }); });
  (function () { var d = new Date(jour0); $('#cDate').min = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })();
  majCompo();

  /* ================= le départ ================= */
  var depart = (location.hash || '').slice(1);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  function entreeHeros() { if (hNom) hNom.classList.add('vu'); petaleHeros(); }
  var pret = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  pret.then(function () { cache = {}; nomCle = ''; ajusterNom(); mesurerFlottants(); ajusterSom(); });
  ajusterNom();
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(function () { ajusterNom(); mesurerFlottants(); ajusterSom(); if (lenis) lenis.resize(); }, 150); });

  /* ================= l’ouverture (07/12 : remplace le volet Bonjour) =================
     Le chargement : le papier de l’atelier (les deux pans des passages de page) est fermé ; au milieu, la photo de l’accueil
     s’assemble en cinq anneaux qui tournent et se remettent en place (le geste de « la fleur qui s’ouvre »), le nom en
     italique dessous. Quand les polices et cette photo sont prêtes (1 s au moins, 2,5 s au plus), le papier s’enroule vers
     le haut comme dans les passages de page, et la fleur, devenue une seule photo, se pose exactement à sa place dans
     l’accueil (cercle de la disposition b, arche des dispositions a et c) : c’est la même photo, rien ne saute. Si sa
     place est hors de l’écran (téléphone), elle monte avec le papier. ?ouverture=x fige l’image (0 à 1 : le chargement ;
     1 à 2 : la transition), pour les captures. */
  var ouvEl = $('#ouv');
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  var cible = courante === 'accueil' ? $(DISPO === 'b' ? '#heros .h-eclo' : DISPO === 'c' ? '#heros .h-photos .arche' : '#heros .ph1') : null;
  var cibleImg = cible && $('img', cible);
  if (H.classList.contains('ouverture') && !calme && ouvEl && cibleImg) ouvrir();
  else { H.classList.remove('ouverture'); if (ouvEl) ouvEl.parentNode.removeChild(ouvEl); setTimeout(entreeHeros, 120); }

  function attendre(imgs, max) {
    var l = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    imgs.forEach(function (im) {
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1000;
    if (innerWidth <= 700) { T_MIN = 650; T_MAX = 1700; T_TR = 650; } /* 10/12 nuit, passe de fond : ouverture plus courte au téléphone */
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var heros = $('#heros'), pg = $('.pan.g', ouvEl), pd = $('.pan.d', ouvEl), nomEl = $('.ouv-nom', ouvEl), vol = $('.ouv-fl', ouvEl), ec = $('.eclo', vol);
    var anneaux = $$('i', ec);
    // la photo de l’accueil dans les anneaux (même fichier, même cadrage)
    var src = cibleImg.currentSrc || cibleImg.getAttribute('src'), pos = getComputedStyle(cibleImg).objectPosition;
    anneaux.forEach(function (a) { var im = document.createElement('img'); im.alt = ''; im.src = src; im.style.objectPosition = pos; a.appendChild(im); });
    var une = document.createElement('img'); une.alt = ''; une.src = src; une.className = 'ouv-une'; une.style.objectPosition = pos; vol.appendChild(une);
    // les apparitions de l’accueil attendent que le papier se lève
    if (vigie) $$('.rv, .ap, .eclo', heros).forEach(function (el) { vigie.unobserve(el.classList.contains('rv') ? el.parentNode : el); });
    // la place d’arrivée prend tout de suite son état final (sans transition), cachée jusqu’à ce que la fleur s’y pose
    var trans = [cible].concat($$('i, img', cible));
    trans.forEach(function (x) { x.style.transition = 'none'; });
    cible.classList.add(DISPO === 'b' ? 'ouverte' : 'vu'); cible.classList.add('ouv-cible');
    var R0 = [-18, 34, -52, 70, -90], S0 = [1.28, 1.42, 1.6, 1.85, 2.2];
    function e3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function e4(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
    function sortie(t) { return 1 - Math.pow(1 - t, 3); }
    var D, C, cercle;
    function mesurer() {
      var vw = innerWidth, vh = innerHeight, S = Math.round(Math.min(vh * .46, vw * .62, 440));
      D = { x: (vw - S) / 2, y: vh * .45 - S / 2, w: S, h: S, r: [S / 2, S / 2, S / 2, S / 2] };
      nomEl.style.top = (D.y + S + Math.min(34, vh * .04)) + 'px';
      var r = cible.getBoundingClientRect(), arche = DISPO !== 'b';
      cercle = r.width > 0 && r.top < vh - 80 && r.bottom > 80;
      C = { x: r.left, y: r.top, w: r.width, h: r.height, r: arche ? [r.width / 2, r.width / 2, 0, 0] : [r.width / 2, r.width / 2, r.width / 2, r.width / 2] };
    }
    function boite(b) {
      vol.style.left = b.x.toFixed(1) + 'px'; vol.style.top = b.y.toFixed(1) + 'px'; vol.style.width = b.w.toFixed(1) + 'px'; vol.style.height = b.h.toFixed(1) + 'px';
      vol.style.borderRadius = b.r.map(function (v) { return v.toFixed(1) + 'px'; }).join(' ');
    }
    function pan(el, e, cote) {
      el.style.transform = 'translate(' + (cote * 30 * e).toFixed(2) + '%,' + (-118 * e).toFixed(2) + '%) rotate(' + (cote * 14 * e).toFixed(2) + 'deg)';
    }
    // l’image de l’ouverture : t en ms pendant le chargement (k null), puis k de 0 à 1 pendant la transition
    function dessiner(t, k) {
      var p = borne(t / T_MIN, 0, 1), apparait = sortie(borne(t / 380, 0, 1));
      if (k == null) {
        boite(D); vol.style.opacity = apparait; vol.style.transform = 'scale(' + (.9 + .1 * apparait).toFixed(4) + ')';
        anneaux.forEach(function (a, i) {
          var u = e3(borne((p - i * .05) / .8, 0, 1));
          a.style.transform = 'rotate(' + (R0[i] * (1 - u)).toFixed(2) + 'deg) scale(' + (1 + (S0[i] - 1) * (1 - u)).toFixed(4) + ')';
        });
        nomEl.style.opacity = sortie(borne((t - 250) / 600, 0, 1)); nomEl.style.transform = 'translateY(' + (12 * (1 - sortie(borne((t - 250) / 700, 0, 1)))).toFixed(1) + 'px)';
        pan(pg, 0, -1); pan(pd, 0, 1);
        return;
      }
      // la fleur assemblée devient une seule photo, qui se pose à sa place (ou monte avec le papier)
      ec.style.display = 'none'; une.style.display = 'block'; vol.style.transform = '';
      var u = e4(borne(k / .92, 0, 1));
      if (cercle) {
        boite({ x: D.x + (C.x - D.x) * u, y: D.y + (C.y - D.y) * u, w: D.w + (C.w - D.w) * u, h: D.h + (C.h - D.h) * u, r: D.r.map(function (v, i) { return v + (C.r[i] - v) * u; }) });
        vol.style.opacity = 1; vol.style.boxShadow = '0 24px 60px rgba(40,28,16,' + (.22 * (1 - u)).toFixed(3) + ')';
      } else {
        boite(D); vol.style.transform = 'translateY(' + (-innerHeight * .7 * u).toFixed(1) + 'px)'; vol.style.opacity = (1 - u).toFixed(3);
      }
      nomEl.style.opacity = (1 - sortie(borne(k / .25, 0, 1))).toFixed(3); nomEl.style.transform = 'translateY(' + (-30 * e3(borne(k / .4, 0, 1))).toFixed(1) + 'px)';
      pan(pg, e4(borne(k * T_TR / 900, 0, 1)), -1); pan(pd, e4(borne((k * T_TR - 60) / 900, 0, 1)), 1);
    }
    var revele = false;
    function reveler() {
      if (revele) return; revele = true;
      entreeHeros(); observer(heros);
    }
    function finir() {
      cible.classList.remove('ouv-cible');
      H.classList.remove('ouverture'); ouvEl.parentNode.removeChild(ouvEl);
      if (lenis) lenis.start();
      requestAnimationFrame(function () { requestAnimationFrame(function () { trans.forEach(function (x) { x.style.transition = ''; }); }); });
    }
    mesurer(); dessiner(0, null);
    if (fige != null) {
      attendre([cibleImg, une], T_MAX).then(function () {
        mesurer();
        if (fige <= 1) dessiner(fige * T_MIN, null);
        else { reveler(); dessiner(T_MIN, Math.min(1, fige - 1)); }
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre([cibleImg, une], T_MAX).then(function () { pret = true; });
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = now; mesurer(); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((now - tOuv) / T_TR, 0, 1);
      if (k != null && k > .22) reveler();
      dessiner(tOuv == null ? t : T_MIN, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
})();
