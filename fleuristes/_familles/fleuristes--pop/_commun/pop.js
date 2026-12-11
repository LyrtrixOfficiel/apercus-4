/* Famille « fleuristes, DA Le grand bouquet » (02/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py) et de window.FLEURS (les fleurs détourées, voir _outils/fleurs.py).
   Une affiche de magazine floral : grands aplats francs, grotesque énorme et serrée, vraies fleurs photographiées et
   détourées qui se posent sur les aplats, s’inclinent au passage de la souris ou du doigt, et reviennent.
   Le fil : le bouquet grandit. À l’accueil, une scène épinglée où les fleurs entrent une à une dans le cadre pendant qu’on
   défile ; chaque page fait entrer les siennes ; le passage d’une page à l’autre pose une grande fleur sur un aplat.
   Un seul moment interactif : poser ses fleurs une à une sur la table (page Commander) ; le bouquet devient la demande
   envoyée par SMS ou par mail depuis le téléphone du visiteur. Ne lit jamais prefers-reduced-motion : ?calme=1 adoucit,
   ?sansbonjour saute l’ouverture (le chargement : les fleurs de l’affiche composent un bouquet, puis vont se poser à leur
   place). ?ouverture=0.4 fige l’ouverture à 40 % du chargement (1.5 : à la moitié de la transition), pour les captures.
   Essais : ?palette=coquelicot|pomme|mimosa|orange|creme|fuchsia  ?polices=archivo|anton|bricolage  ?dispo=a|b|c  ?date=2027-05-01 */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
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
  // un hasard toujours le même pour un fleuriste (tiré de l’empreinte de son slug)
  var hasard = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(GRAINE * 7919);
  function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* ---------------- les fleurs détourées ---------------- */
  // 09/12 : retirées à la demande de Mathéo : détourage raté (halos, bords déchirés) ou fleur à l'envers ou couchée
  var RETIREES = ['pavot-1', 'dahlia-2', 'poudre-1', 'rose-1', 'rose-3', 'rose-6', 'rose-8', 'blanche-8', 'renoncule-1', 'tournesol-1', 'arum-3'];
  var FL = (window.FLEURS || []).filter(function (f) { return RETIREES.indexOf(f.k) < 0; });
  var PAR = {};
  FL.forEach(function (f) { (PAR[f.g] = PAR[f.g] || []).push(f); });
  Object.keys(PAR).forEach(function (g) { PAR[g] = melange(PAR[g]); });
  var curseur = {};
  // la prochaine fleur d’un genre (tige, tete, feuille, blanche), sans répétition tant qu’il en reste
  function prend(g) { var l = PAR[g] || PAR.tete || FL; if (!l.length) return null; curseur[g] = (curseur[g] || 0) + 1; return l[(curseur[g] - 1) % l.length]; }
  function parCle(k) { for (var i = 0; i < FL.length; i++) if (FL[i].k === k) return FL[i]; return null; }
  /* 06/12 : chaque occasion a ses fleurs (champ o de fleurs.js) : deuil (blanc et feuillage), mariage (blanc, ivoire,
     poudré), amour (roses rouges), naissance (pastel), meres, plante. fo = la forme : tige, tete, feuille, plante. */
  function forme(f) { return f.fo || f.g; }
  var POCC = {}, cOcc = {};
  function prendOcc(occ, fo) {
    var c = occ + '|' + fo, fs = (fo || '').split(',');
    if (!POCC[c]) POCC[c] = melange(FL.filter(function (f) { return f.o && f.o.indexOf(occ) >= 0 && (!fo || fs.indexOf(forme(f)) >= 0); }));
    var l = POCC[c];
    if (!l.length) return prend(fs[0] || 'tete');
    cOcc[c] = (cOcc[c] || 0) + 1;
    return l[(cOcc[c] - 1) % l.length];
  }
  function fleurDe(cles) { for (var i = 0; i < cles.length; i++) { var f = parCle(cles[i]); if (f) return f; } return null; }
  function espece(mot) {
    var m = mot.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    // la rose de Noël est une hellébore : pas de rose détourée pour elle
    if (/de noel/.test(m)) return null;
    var l = FL.filter(function (f) { var n = f.e.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return f.g !== 'blanche' && !/^branche/.test(f.k) && m.indexOf(n.split(' ')[0].slice(0, 5)) === 0; });
    return l.length ? l[(GRAINE + l.length) % l.length] : null;
  }
  /* une fleur posée : x, y = où tombe son point de pivot (le pied de la tige, ou le centre d’une tête), en % du cadre ;
     w = sa largeur en % du cadre ; r = son inclinaison ; de = d’où elle entre (g, d, h, b) ; d = son retard */
  function fleur(f, o) {
    if (!f) return '';
    o = o || {};
    var dirs = { g: '-70vw,6vh', d: '70vw,-4vh', h: '4vw,-80vh', b: '-3vw,90vh' }, de = (dirs[o.de || 'b'] || dirs.b).split(',');
    // une tige ou un feuillage se règle plus juste par sa hauteur (cadre carré) : largeur = hauteur x rapport
    var w = o.w != null ? o.w : Math.round(o.h * f.r * 10) / 10;
    var wm = o.wm != null ? o.wm : (o.hm != null ? Math.round(o.hm * f.r * 10) / 10 : null);
    var st = '--x:' + o.x + ';--y:' + o.y + ';--w:' + w + (o.xm != null ? ';--xm:' + o.xm : '') + (o.ym != null ? ';--ym:' + o.ym : '') + (wm != null ? ';--wm:' + wm : '') + ';--px:' + (f.px * 100).toFixed(1) + '%;--py:' + (f.py * 100).toFixed(1) + '%;--r:' + (o.r || 0) + 'deg;--dx:' + de[0] + ';--dy:' + de[1] +
      ';--dr:' + (o.dr != null ? o.dr : (o.de === 'g' ? -40 : o.de === 'd' ? 40 : 18)) + 'deg;--d:' + (o.d || 0) + 's;--rr:' + f.r + (o.z ? ';z-index:' + o.z : '');
    var src = '../_commun/fleurs/' + f.k + (o.grand ? '' : '-500') + '.webp';
    return '<i class="fl ' + (o.cls || '') + '" style="' + st + '" data-g="' + f.g + '" data-fo="' + forme(f) + '"><b class="fe"><img src="' + src + '" alt="' + e(o.alt == null ? f.e : o.alt) + '" width="' + Math.round(500 * Math.min(1, f.r)) + '" height="' + Math.round(500 * Math.min(1, 1 / f.r)) + '" loading="' + (o.tot ? 'eager' : 'lazy') + '" decoding="async"></b>' + (o.leg ? '<em class="leg">' + e(f.e) + '<i>' + e(f.l) + '</i></em>' : '') + '</i>';
  }
  /* un bouquet : des places (pivots qui se rejoignent au pied) remplies par genre */
  function bouquet(places, cls, opts) {
    opts = opts || {};
    return '<div class="bq ' + (cls || '') + '"' + (opts.attr || '') + '>' + places.map(function (p, i) {
      var f = p.f || (p.o ? prendOcc(p.o, p.g) : prend(p.g));
      return fleur(f, { x: p.x, y: p.y, w: p.w, h: p.h, xm: p.xm, ym: p.ym, wm: p.wm, hm: p.hm, r: p.r, de: p.de, d: p.d != null ? p.d : i * .09, z: p.z, cls: p.cls, leg: opts.leg, grand: p.grand || opts.grand, tot: opts.tot });
    }).join('') + '</div>';
  }

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, PERSO = (F.photos || []).slice();
  function srcDe(k) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k; }
  var ALT = { 'bouquet-couleur': 'Un bouquet de fleurs', fleuriste: 'Chez un fleuriste', plantes: 'Une plante en pot', mariage: 'Des fleurs de mariage',
    offrir: 'Un bouquet que l’on offre', deuil: 'Des fleurs blanches', 'fond-couleur': 'Des fleurs sur un fond de couleur', entreprise: 'Des fleurs dans un lieu de travail' };
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    var s = srcDe(k);
    var a = alt || (typeof k === 'object' ? 'Une création de ' + (F.nom || 'la boutique') : ALT[k.replace(/-\d+$/, '')] || '');
    return '<img src="' + e(s) + '.webp" srcset="' + e(s) + '-800.webp 800w, ' + e(s) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') +
      '" alt="' + e(a) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function cadre(k, cls, tailles, alt, charge) {
    if (!k) return '';
    return '<figure class="ph ' + (cls || '') + (typeof k === 'object' ? ' perso' : '') + '">' + img(k, alt, tailles, charge) + (typeof k === 'object' ? '' : '<figcaption>photo d’illustration</figcaption>') + '</figure>';
  }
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
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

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
  function deMois(i) { return /^[ao]/.test(MOIS_NOMS[i]) ? 'd’' + MOIS_NOMS[i] : 'de ' + MOIS_NOMS[i]; }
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
    [['Amaryllis', 'Hippeastrum'], ['Roses de Noël', 'Helleborus niger'], ['Branches de sapin', 'Abies'], ['Houx', 'Ilex aquifolium'], ['Eucalyptus', 'Eucalyptus']]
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
      { n: 'Saint-Valentin', d: new Date(a, 1, 14), t: 'Des roses rouges, bien sûr. Ou tout simplement ses fleurs préférées.', f: 'rose', k: ['rose-11', 'rose-8', 'rose-10'] },
      { n: 'Fête des grands-mères', d: dimanche(a, 2, 1), t: 'Un bouquet de printemps, ou une plante qui dure.', f: 'tulipe' },
      { n: 'Premier mai', d: new Date(a, 4, 1), t: 'Le brin de muguet, qui porte bonheur.', f: '', k: ['muguet-1'] },
      { n: 'Fête des mères', d: meres, t: 'Le grand jour des fleuristes : on commande quelques jours avant.', f: 'pivoine', k: ['pivoine-1', 'pivoine-3', 'poudre-1'] },
      { n: 'Fête des pères', d: dimanche(a, 5, 3), t: 'Une plante, un bouquet champêtre, pourquoi pas.', f: 'tournesol' },
      { n: 'Toussaint', d: new Date(a, 10, 1), t: 'Les chrysanthèmes et les compositions pour fleurir les tombes.', f: '', k: ['blanche-8', 'blanche-3'], sobre: true },
      { n: 'Noël', d: new Date(a, 11, 25), t: 'Amaryllis, houx, eucalyptus : la table et la porte en fête.', f: 'eucalyptus' }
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
    for (var i = 0; i < p.length; i++) if (MAINT.h >= p[i][0] && MAINT.h < p[i][1]) return { oui: true, c: 'Ouvert', t: 'jusqu’à ' + heure(p[i][1]) };
    for (i = 0; i < p.length; i++) if (MAINT.h < p[i][0]) return { oui: false, c: 'Fermé', t: 'ouvre à ' + heure(p[i][0]) };
    for (var k = 1; k <= 7; k++) { var j = (MAINT.j + k) % 7, q = plages(j); if (q && q.length) return { oui: false, c: 'Fermé', t: 'ouvre ' + (k === 1 ? 'demain' : JOURS[j].toLowerCase()) + ' à ' + heure(q[0][0]) }; }
    return null;
  })();
  var NB_JOURS = HOR ? ORDRE.filter(function (j) { var p = plages(j); return p && p.length; }).length : 0;

  /* ================= les pages ================= */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', c: 'a' },
    { id: 'bouquets', nom: 'Bouquets', c: 'b' },
    { id: 'plantes', nom: 'Plantes', c: 'p' },
    { id: 'mariages', nom: 'Mariages', c: 'po' },
    { id: 'deuil', nom: 'Deuil', c: 'n' },
    { id: 'cadeaux', nom: 'Offrir', c: 'b' },
    { id: 'commander', nom: 'Commander', c: 'a' },
    { id: 'venir', nom: 'Venir', c: 'p' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function grosTitre(t, cls) { return '<h2 class="gt lettres ' + (cls || '') + '">' + t + '</h2>'; }

  /* ---------- l’accueil ---------- */
  var heroPh = DISPO === 'c' ? (sienne() || tire('bouquet-couleur', 0)) : null;
  var metier = '<p class="h-metier ap">Fleuriste' + (ville ? ' ' + e(aVille) : '') + '</p>';
  var dit = '<p class="h-dit ap d1">Bouquets de saison, plantes, mariages et deuil. <b>Des fleurs fraîches, composées pour vous' + (adr ? ', au ' + e(adr) : '') + '.</b></p>';
  var cta = '<div class="cta ap d2"><a class="btn" href="#commander">Composer un bouquet</a>' + (tel ? '<a class="btn creux" ' + telLien + '>Appeler le ' + e(tel) + '</a>' : '<a class="btn creux" href="#venir">Venir à la boutique</a>') + '</div>';
  // x, y, w : ordinateur (en % de l’affiche) ; xm, ym, wm : téléphone
  var HERO_PL = {
    a: [{ g: 'feuille', x: 5, y: 108, w: 15, r: 20, de: 'g', z: 1, xm: 2, ym: 106, wm: 34 }, { g: 'tige', x: 13, y: 110, w: 8.5, r: 9, de: 'b', z: 3, xm: 14, ym: 110, wm: 20 },
      { g: 'tete', x: 6, y: 24, w: 11, r: -10, de: 'g', z: 3, xm: 14, ym: 8, wm: 28 }, { g: 'tige', x: 87, y: 110, w: 8.5, r: -10, de: 'b', z: 3, xm: 86, ym: 110, wm: 20 },
      { g: 'feuille', x: 96, y: 108, w: 15, r: -22, de: 'd', z: 1, xm: 98, ym: 106, wm: 34 }, { g: 'tete', x: 94, y: 27, w: 11, r: 10, de: 'd', z: 3, xm: 86, ym: 9, wm: 28 },
      { g: 'tete', x: 64, y: 10, w: 8, r: 6, de: 'h', z: 1, xm: 50, ym: 6, wm: 20 }, { g: 'tete', x: 27, y: 8, w: 7, r: -6, de: 'h', z: 1, xm: 36, ym: 105, wm: 18 }],
    b: [{ g: 'feuille', x: 46, y: 92, h: 70, r: -34, de: 'g' }, { g: 'feuille', x: 54, y: 92, h: 66, r: 30, de: 'd' }, { g: 'tige', x: 47, y: 94, h: 76, r: -16, de: 'b' }, { g: 'tige', x: 53, y: 94, h: 76, r: 14, de: 'b' },
      { g: 'tige', x: 50, y: 95, h: 82, r: 0, de: 'h' }, { g: 'tete', x: 30, y: 46, w: 34, r: -10, de: 'g' }, { g: 'tete', x: 70, y: 44, w: 34, r: 10, de: 'd' }, { g: 'tete', x: 50, y: 30, w: 32, r: 0, de: 'h' }, { g: 'tete', x: 50, y: 58, w: 40, r: 2, de: 'b' }],
    c: [{ g: 'feuille', x: 4, y: 104, w: 30, r: 26, de: 'g', z: 1 }, { g: 'tete', x: 10, y: 22, w: 24, r: -8, de: 'h', z: 4 }, { g: 'tige', x: 92, y: 106, w: 22, r: -12, de: 'd', z: 4 }, { g: 'tete', x: 88, y: 64, w: 26, r: 10, de: 'd', z: 4 }, { g: 'tete', x: 16, y: 86, w: 22, r: 6, de: 'b', z: 4 }]
  };
  var heros =
    '<section class="heros h-' + DISPO + '" id="heros">' +
      (DISPO === 'b' ? '<div class="h-gauche"><div class="h-txt">' + metier + '<h1 class="nom" id="nom" aria-label="' + e(nom) + '"></h1>' + dit + cta + '</div></div><div class="h-droite">' + bouquet(HERO_PL.b, 'h-bq', { tot: true, grand: true }) + '</div>'
      : DISPO === 'c' ? '<div class="h-txt-c">' + metier + '<h1 class="nom" id="nom" aria-label="' + e(nom) + '"></h1></div><div class="h-cadre">' + cadre(heroPh, 'h-ph', '(max-width: 900px) 90vw, 46vw', null, 'eager') + bouquet(HERO_PL.c, 'h-deb', { tot: true }) + '</div><div class="h-bas">' + dit + cta + '</div>'
      : bouquet(HERO_PL.a, 'h-fl', { tot: true, grand: true }) + '<div class="h-scene"><div class="h-txt-a">' + metier + '<h1 class="nom" id="nom" aria-label="' + e(nom) + '"></h1></div></div><div class="h-bas">' + dit + cta + '</div>') +
    '</section>';

  // le bouquet qui grandit (scène épinglée) : neuf fleurs entrent l’une après l’autre, leur nom s’écrit à côté
  var GRANDIT = [{ g: 'feuille', x: 45, y: 90, h: 66, r: -36, de: 'g' }, { g: 'feuille', x: 55, y: 90, h: 62, r: 34, de: 'd' }, { g: 'tige', x: 47, y: 92, h: 70, r: -19, de: 'g' },
    { g: 'tige', x: 53, y: 92, h: 70, r: 17, de: 'd' }, { g: 'tige', x: 50, y: 93, h: 76, r: -2, de: 'h' }, { g: 'tete', x: 28, y: 48, w: 36, r: -12, de: 'g' },
    { g: 'tete', x: 72, y: 46, w: 36, r: 12, de: 'd' }, { g: 'tete', x: 50, y: 32, w: 33, r: 0, de: 'h' }, { g: 'tete', x: 50, y: 58, w: 42, r: 4, de: 'b' }];
  GRANDIT.forEach(function (p) { p.f = prend(p.g); });
  var grandit =
    '<section class="grandit" id="grandit"><div class="g-colle">' +
      '<div class="g-txt"><p class="sur">Comment naît un bouquet</p><h2 class="gt g-t">Fleur après fleur.</h2>' +
        '<p class="p g-p">Chez ' + e(nom) + ', un bouquet se compose à la main, tige par tige, avec les fleurs du moment. On l’équilibre, on le lie, on le protège. Il ne ressemble qu’au vôtre.</p>' +
        '<ol class="g-noms" aria-hidden="true">' + (function () { var vus = {}; return GRANDIT.map(function (p) { var t = p.f ? p.f.e : '', dbl = t && vus[t]; vus[t] = 1; return '<li' + (dbl ? ' class="dbl"' : '') + '>' + e(t) + '</li>'; }).join(''); })() + '</ol>' +
        '<a class="btn" href="#commander">Composer le mien</a></div>' +
      '<div class="g-scene">' + bouquet(GRANDIT, 'g-bq', { grand: true }) + '</div>' +
    '</div></section>';

  var faits = [];
  if (F.creation) faits.push(['Depuis', F.creation]);
  if (NB_JOURS) faits.push(['Ouvert', NB_JOURS + ' jours sur 7']);
  if (F.communes && F.communes.length) faits.push(['Livraison', F.communes.length + ' communes']);
  var boutPh = sienne() || tire('fleuriste', 0);
  var boutique =
    '<section class="boutique bloc aplat-b"><div class="l bt-grille">' +
      '<div class="bt-txt"><p class="sur ap">La boutique</p>' +
        '<h2 class="gt bt-adr lettres">' + (adr ? e(adr) : 'Ici, votre adresse') + '</h2><p class="bt-ville ap">' + e(F.cp ? F.cp + ' ' + ville : ville) + '</p>' +
        (F.description ? '<blockquote class="cite ap">« ' + e(F.description) + ' »' + (qui ? '<cite>' + e(qui) + '</cite>' : '') + '</blockquote>' : '<p class="p ap">Des fleurs coupées, des plantes, des compositions pour toutes les occasions, et des conseils pour qu’elles durent. ' + ici('Ici, quelques mots sur vous, à votre façon.') + '</p>') +
        (faits.length ? '<dl class="faits">' + faits.map(function (x, i) { return '<div class="ap d' + i + '"><dt>' + e(x[0]) + '</dt><dd>' + e(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        (ETAT ? '<p class="etat ap ' + (ETAT.oui ? 'oui' : 'non') + '"><b>' + ETAT.c + '</b> ' + e(ETAT.t) + '</p>' : '') +
      '</div><div class="bt-ph">' + cadre(boutPh, 'rond rv', '(max-width: 900px) 80vw, 36vw') + bouquet([{ g: 'tige', x: 82, y: 104, w: 34, r: -18, de: 'd' }, { g: 'tete', x: 14, y: 20, w: 30, r: -8, de: 'h' }], 'bt-fl') + '</div>' +
    '</div></section>';

  var saison =
    '<section class="saison bloc aplat-p" id="saison"><div class="l">' +
      '<p class="sur ap">Ce mois-ci chez le fleuriste</p><h2 class="gt s-t lettres">' + cap(MOIS_NOMS[AUJ.getMonth()]) + '</h2>' +
      '<p class="p s-p ap">Ce qui arrive de saison en ' + MOIS_NOMS[AUJ.getMonth()] + ', selon les arrivages. Passez la souris ou touchez un nom.</p>' +
      '<ul class="s-liste">' + MOIS_ICI.map(function (x, i) {
        var f = espece(x[0]);
        return '<li class="ap d' + (i % 3) + (f ? ' a-fl' : '') + '" tabindex="0"><b>' + e(x[0]) + '</b><i>' + e(x[1]) + '</i>' + (f ? fleur(f, { x: 0, y: 0, w: 100, r: (i % 2 ? 8 : -8), alt: '', cls: 's-fl' }) : '') + '</li>';
      }).join('') + '</ul>' +
    '</div></section>';

  var resteP = PERSO.slice(persoPris);
  var creations = resteP.length >= 2 ? resteP.slice(0, 8) : [];
  persoPris += creations.length;
  var creaHtml = creations.length ?
    '<section class="crea bloc aplat-a"><div class="l"><p class="sur ap">Vos créations</p><h2 class="gt lettres">Sorties de chez ' + e(nom) + '</h2>' +
      '<div class="crea-mur n' + Math.min(creations.length, 6) + '">' + creations.map(function (p, i) { return '<figure class="ph rv perso" style="--r:' + borne(p.r, .66, 1.5) + ';--t:' + ((i % 3) - 1) * 2 + 'deg">' + img(p, 'Une création de ' + nom, '(max-width: 900px) 50vw, 25vw') + '</figure>'; }).join('') + '</div></div></section>' :
    // sans photos du fleuriste : trois bouquets d’illustration, posés comme sur une affiche
    '<section class="couleurs bloc aplat-a"><div class="l coul-g"><div class="coul-t"><p class="sur ap">Les couleurs du moment</p><h2 class="gt lettres">Des bouquets qui ont du caractère</h2>' +
      '<p class="p ap">Vif ou poudré, rond ou en liberté : dites une couleur, une envie, une personne, et le bouquet se compose autour. Ici, vos propres créations prendront la place de ces photos.</p></div>' +
      '<div class="coul-ph">' + [tire('fond-couleur', 0), tire('bouquet-couleur', 5), tire('fond-couleur', 1)].map(function (k, i) { return cadre(k, 'rv c' + i, '(max-width: 900px) 45vw, 22vw'); }).join('') +
      bouquet([{ g: 'tete', x: 36, y: 12, w: 20, r: -10, de: 'h' }, { g: 'tige', x: 96, y: 104, w: 15, r: -12, de: 'd' }], 'coul-fl') + '</div></div></section>';

  var SOMM = [['bouquets', 'Bouquets', 'de saison, ronds, champêtres, sur mesure', prend('tete')], ['plantes', 'Plantes', 'selon la lumière de chez vous', prendOcc('plante', 'plante,feuille')],
    ['mariages', 'Mariages', 'du bouquet de la mariée aux tables', prendOcc('mariage', 'tete')], ['cadeaux', 'Offrir', 'les fêtes, les entreprises', prend('tete')],
    ['deuil', 'Deuil', 'gerbes, couronnes, livraison', fleurDe(['blanche-11', 'blanche-3'])], ['venir', 'Venir', adr ? adr : 'l’adresse et les horaires', prend('tige')]];
  var sommaire =
    '<section class="somm bloc aplat-n"><div class="l"><p class="sur ap">Dans la boutique</p>' +
      '<ul class="somm-l">' + SOMM.map(function (x, i) {
        return '<li class="ap d' + (i % 3) + '"><a href="#' + x[0] + '"><b>' + e(x[1]) + '</b><span>' + e(x[2]) + '</span>' + fleur(x[3], { x: 0, y: 0, w: 100, r: x[0] === 'deuil' ? 0 : -6, alt: '', cls: 'somm-fl' + (x[0] === 'deuil' ? ' sobre-fl' : '') }) + '</a></li>';
      }).join('') + '</ul></div></section>';

  var avis =
    '<section class="avis bloc aplat-p"><div class="l av-g"><p class="av-guil" aria-hidden="true">«</p><div><h2 class="gt av-t lettres">Ce que disent vos clients</h2>' +
      '<p class="p ap">' + ici('Ici, trois ou quatre avis de vos clients, tels qu’ils les ont écrits (fiche Google, Facebook, petits mots).') + '</p></div></div></section>';

  var accueil = heros + grandit + boutique + saison + creaHtml + sommaire + avis;

  /* ---------- tête de page commune (le titre en très grand, des fleurs qui se posent) ---------- */
  function tetePage(id, titre, chapo, places, cls) {
    // sur le téléphone, les fleurs se posent en bas de la tête, sous le texte, plus grandes
    places = places.map(function (p, i) {
      var q = {}; Object.keys(p).forEach(function (k) { q[k] = p[k]; });
      if (q.xm == null) { q.xm = [72, 90, 14, 40, 58][i % 5]; q.ym = q.g === 'tete' ? 80 + (i % 2) * 7 : 108; q.wm = q.g === 'tete' ? Math.min(40, (q.w || 12) * 2.6) : Math.min(38, (q.w || 12) * 2.4); }
      return q;
    });
    return '<section class="tp tp-' + id + ' ' + (cls || '') + '"><div class="l tp-l"><h1 class="gt tp-t lettres">' + titre + '</h1><p class="tp-chapo ap d1">' + chapo + '</p></div>' + bouquet(places, 'tp-fl', { grand: true }) + '</section>';
  }

  /* ---------- bouquets ---------- */
  var ECR = [['Champêtre', 'Des fleurs comme cueillies au jardin, des tiges de hauteurs différentes, du feuillage léger. Le bouquet qui a l’air de ne pas y toucher.', 'tige'],
    ['Rond', 'Serré, généreux, les têtes à la même hauteur. Le classique qui fait toujours plaisir, en une seule couleur ou en mélange.', 'tete'],
    ['Déstructuré', 'Des lignes qui s’échappent, du vide, une grande fleur qui dépasse. Plus graphique, presque une sculpture.', 'feuille'],
    ['Monochrome', 'Une seule couleur, plusieurs fleurs : tout en blanc, tout en rouge, tout en jaune. Simple et très chic.', 'tete']];
  var bouquets =
    tetePage('bouquets', 'Bouquets', 'Pour offrir, pour la maison, pour dire merci. Composés le jour même avec les fleurs du moment, à la taille que vous voulez.',
      [{ g: 'tete', x: 80, y: 46, w: 16, r: 10, de: 'd' }, { g: 'tige', x: 92, y: 104, w: 12, r: -12, de: 'b' }, { g: 'feuille', x: 70, y: 106, w: 18, r: 26, de: 'b' }, { g: 'tete', x: 62, y: 20, w: 10, r: -6, de: 'h' }], 'aplat-b') +
    '<section class="ecr bloc aplat-p"><div class="l"><p class="sur ap">Quatre façons de faire un bouquet</p>' + ECR.map(function (x, i) {
      var k = sienne() || tire('bouquet-couleur', i + 1);
      return '<article class="ecr-a ' + (i % 2 ? 'inv' : '') + '"><div class="ecr-t"><h2 class="gt lettres">' + x[0] + '</h2><p class="p ap">' + x[1] + '</p></div><div class="ecr-ph">' + cadre(k, 'rv ' + (i % 2 ? 'arrondi-g' : 'arrondi-d'), '(max-width: 900px) 90vw, 40vw') +
        bouquet([{ g: x[2], x: i % 2 ? 12 : 88, y: i % 2 ? 98 : 96, w: 30, r: i % 2 ? 14 : -14, de: i % 2 ? 'g' : 'd' }], 'ecr-fl') + '</div></article>';
    }).join('') + '</div></section>' +
    '<section class="tient bloc aplat-a"><div class="l"><p class="sur ap">Pour qu’il tienne</p>' +
      '<p class="tient-l ap"><b>Recoupez</b> les tiges en biais, un ou deux centimètres, avant de les mettre dans l’eau.</p>' +
      '<p class="tient-l ap"><b>Changez l’eau</b> tous les deux jours, dans un vase bien propre.</p>' +
      '<p class="tient-l ap"><b>Loin</b> du soleil direct, du radiateur et de la corbeille de fruits.</p>' +
      bouquet([{ g: 'tige', x: 90, y: 102, w: 16, r: -8, de: 'd' }], 'tient-fl') +
    '</div></section>' +
    '<section class="appel bloc aplat-n"><div class="l appel-l"><h2 class="gt lettres">Le vôtre, on le compose&nbsp;?</h2><a class="btn" href="#commander">Poser mes fleurs</a></div></section>';

  /* ---------- plantes : selon la lumière ---------- */
  var LUM = [['soleil', 'Plein soleil', 'Cactus, plantes grasses, aloe vera, olivier en pot, lavande', 'Près d’une fenêtre au sud, elles aiment la chaleur et un arrosage léger, quand la terre est bien sèche.', 'a'],
    ['douce', 'Lumière douce', 'Monstera, pilea, calathea, orchidée, ficus', 'À un ou deux mètres d’une fenêtre, sans soleil brûlant. Arrosez quand le dessus de la terre est sec.', 'b'],
    ['ombre', 'Peu de lumière', 'Pothos, zamioculcas, sansevieria, fougère, aspidistra', 'Un couloir, une pièce au nord : elles s’en contentent très bien, et demandent peu d’eau.', 'n']];
  var plPh = [sienne() || tire('plantes', 0), tire('plantes', 1), tire('plantes', 2)];
  var plantes =
    tetePage('plantes', 'Plantes', 'Des plantes vertes et fleuries, des cache-pots, et un conseil pour choisir celle qui vivra bien chez vous.',
      [{ g: 'feuille', o: 'plante', x: 80, y: 106, w: 24, r: -16, de: 'd' }, { g: 'feuille', o: 'plante', x: 62, y: 108, w: 19, r: 22, de: 'b' },
        { g: 'plante', f: parCle('blanche-7') || prend('feuille'), x: 93, y: 104, w: 15, r: 0, de: 'd', xm: 84, ym: 104, wm: 36 }], 'aplat-p') +
    '<section class="lum bloc" id="lum" data-lum="soleil"><div class="l lum-g"><div class="lum-t"><p class="sur ap">Chez vous, la lumière est plutôt…</p>' +
      '<div class="lum-choix" role="group" aria-label="La lumière de la pièce">' + LUM.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      LUM.map(function (x, i) { return '<div class="lum-r" data-r="' + x[0] + '"' + (i ? ' hidden' : '') + '><h2 class="gt">' + x[2] + '</h2><p class="p">' + x[3] + '</p></div>'; }).join('') +
      '</div><div class="lum-ph">' + plPh.map(function (k, i) { return '<div class="lum-p" data-r="' + LUM[i][0] + '">' + cadre(k, 'rond', '(max-width: 900px) 80vw, 34vw') + '</div>'; }).join('') + '</div></div></section>' +
    '<section class="mots bloc aplat-a"><div class="l"><p class="sur ap">À la boutique</p><p class="mots-l">' +
      ['Plantes vertes', 'Orchidées', 'Plantes fleuries', 'Plantes grasses', 'Cache-pots', 'Rempotage', 'Compositions en coupe', 'Conseils'].map(function (x, i) { return '<span class="ap d' + (i % 3) + '">' + x + '</span>'; }).join(' ') + '</p>' +
      '<div class="mots-ph">' + [tire('plantes', 3), tire('plantes', 5), tire('plantes', 4)].map(function (k, i) { return cadre(k, 'rv t' + i, '(max-width: 900px) 33vw, 22vw'); }).join('') + '</div>' +
    '</div></section>';

  /* ---------- mariages ---------- */
  var PROG = [['Le bouquet de la mariée', 'et son petit frère, celui qu’on lance', 'tete'], ['La boutonnière', 'pour le marié, les témoins, les papas', 'tige'], ['La cérémonie', 'l’arche, l’allée, la mairie ou l’église', 'tige'],
    ['Les tables', 'centres de table, bouts de table, la table d’honneur', 'tete'], ['La voiture', 'le capot, les poignées, les rubans', 'tige'], ['Les cheveux', 'couronnes, peignes, fleurs piquées', 'tete']];
  var marPh = [sienne() || tire('mariage', 0), tire('mariage', 1), tire('mariage', 2)];
  var mariages =
    tetePage('mariages', 'Mariages', 'Le bouquet, la boutonnière, la cérémonie et les tables : on en parle ensemble, autour de vos couleurs et de la saison.',
      [{ g: 'feuille', o: 'mariage', x: 95, y: 106, w: 17, r: -26, de: 'd' }, { g: 'tige', o: 'mariage', x: 74, y: 108, w: 16, r: -10, de: 'b' }, { g: 'tige', o: 'mariage', x: 84, y: 110, w: 14, r: 8, de: 'b' },
        { g: 'tete', o: 'mariage', x: 88, y: 38, w: 14, r: 10, de: 'd' }, { g: 'tete', o: 'mariage', x: 66, y: 28, w: 11, r: -8, de: 'h' }], 'aplat-po') +
    '<section class="prog bloc aplat-p"><div class="l"><p class="sur ap">Ce que l’on prépare</p><ul class="prog-l">' +
      PROG.map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><b>' + x[0] + '</b><span>' + x[1] + '</span>' + fleur(prendOcc('mariage', x[2]), { x: 0, y: 0, w: 100, r: (i % 2 ? 10 : -10), alt: '', cls: 'prog-fl' }) + '</li>'; }).join('') +
      '</ul><div class="mar-ph">' + marPh.map(function (k, i) { return cadre(k, 'rv m' + i, '(max-width: 900px) 50vw, 30vw'); }).join('') + '</div></div></section>' +
    '<section class="date bloc aplat-po"><div class="l date-g"><div><p class="sur ap">Votre date</p><h2 class="gt lettres">Quand est le grand jour&nbsp;?</h2>' +
      '<label class="date-c ap"><span>La date du mariage</span><input type="date" id="dMar"></label><p class="date-r" id="dRes" aria-live="polite">Choisissez la date : on vous dit combien de temps il reste et ce qui fleurit ce mois-là.</p></div>' +
      '<ol class="cal" id="cal">' + MOIS.map(function (m, i) { return '<li data-m="' + i + '"' + (i === AUJ.getMonth() ? ' class="ici-m"' : '') + '><b>' + cap(MOIS_NOMS[i]) + '</b><span>' + m.slice(0, 3).map(function (x) { return x[0]; }).join(', ') + '</span></li>'; }).join('') + '</ol></div></section>' +
    '<section class="facon bloc aplat-p"><div class="l"><p class="facon-p ap">On se voit d’abord, <b>à la boutique ou par téléphone</b>, avec vos idées, vos photos, vos couleurs. On vous envoie ensuite <b>une proposition et un devis</b>. Et le jour venu, <b>tout est prêt à l’heure</b>, livré là où il faut.</p>' +
      '<a class="btn" href="#commander" data-occ="mariage">Demander un rendez-vous</a></div></section>';

  /* ---------- deuil (sobre : un aplat sombre, une seule fleur blanche, aucun jeu) ---------- */
  var BL = parCle('blanche-3') || prend('blanche');
  // la gerbe : feuillages, lys, rose blanche, arums, orchidée, chrysanthème blanc ; rien ne bouge, rien ne penche
  var GERBE = [{ f: fleurDe(['eucalyptus-2', 'olivier-1']), x: 40, y: 97, h: 66, r: -32 }, { f: fleurDe(['olivier-1', 'eucalyptus-2']), x: 60, y: 97, h: 56, r: 32 },
    { f: fleurDe(['blanche-11', 'blanche-4']), x: 47, y: 97, h: 78, r: -12 }, { f: fleurDe(['blanche-14', 'blanche-4']), x: 54, y: 97, h: 72, r: 14 },
    { f: fleurDe(['blanche-6']), x: 57, y: 97, h: 60, r: 30 }, { f: fleurDe(['blanche-9']), x: 50, y: 98, h: 48, r: -2 },
    { f: fleurDe(['blanche-8', 'blanche-7', 'blanche-5']), x: 38, y: 64, w: 26, r: -8 }, { f: BL, x: 52, y: 98, h: 46, r: 4 }];
  var dlPh = [tire('deuil', 0), tire('deuil', 1)];
  var COMPOS = [['La gerbe', 'posée sur le cercueil ou à ses pieds'], ['La couronne', 'ronde et pleine, la plus traditionnelle'], ['Le coussin', 'un cœur ou un coussin de fleurs serrées'],
    ['Le dessus de cercueil', 'une composition longue et basse'], ['Le bouquet', 'pour la famille, ou à poser simplement'], ['La plante', 'qui reste, au cimetière ou à la maison']];
  var deuil =
    '<section class="dl"><div class="l dl-g"><div class="dl-t"><p class="sur">Deuil</p><h1 class="dl-titre">Pour dire au revoir</h1>' +
      '<p class="p">Dans ces moments, on vous écoute et on s’occupe de tout. Par téléphone ou à la boutique, nous choisissons ensemble les fleurs et le mot qui les accompagne, puis nous les livrons au funérarium, à l’église, au temple ou au cimetière.</p>' +
      (tel ? '<p class="dl-tel"><a ' + telLien + '>' + e(tel) + '</a><span>appelez-nous, même pour une simple question</span></p>' : '') +
      '<ul class="dl-l">' + COMPOS.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
      '<p class="p dl-n">Le ruban peut porter un message : « À notre maman », « Tes amis du club », un prénom. Les fleurs sont livrées à l’heure convenue, avec la carte.</p></div>' +
      '<div class="dl-fl">' + bouquet(GERBE.filter(function (p) { return p.f; }).map(function (p, i) { p.cls = 'calme-fl'; p.de = 'b'; p.d = .2 + i * .22; return p; }), 'dl-bq', { grand: true }) + '</div></div></section>' +
    (dlPh.filter(Boolean).length ? '<section class="dl2"><div class="l dl2-g">' + dlPh.map(function (k, i) { return cadre(k, 'rv d' + i, '(max-width: 900px) 90vw, 34vw', 'Des fleurs blanches de deuil'); }).join('') +
      '<p class="p ap">Des fleurs blanches, du feuillage, parfois une touche de couleur douce si elle ressemble à la personne. Dites-nous simplement ce qu’elle aimait.</p></div></section>' : '');

  /* ---------- offrir ---------- */
  var offPh = [sienne() || tire('entreprise', 0), tire('entreprise', 1)];
  // chaque occasion a ses fleurs ; un lien ouvre la table avec l’occasion déjà choisie
  var POUR = [['anniv', 'Un anniversaire', 'ses couleurs préférées, un bouquet qui lui ressemble', prend('tete')], ['amour', 'Je t’aime', 'des roses rouges, ou une seule, très belle', fleurDe(['rose-11', 'rose-8', 'rose-10'])],
    ['naissance', 'Une naissance', 'des tons doux, poudrés, pastel', prendOcc('naissance', 'tige')], ['merci', 'Merci', 'un petit bouquet de saison, tout simple', prend('tige')],
    ['maison', 'Pour la maison', 'une plante, un bouquet qui dure', prendOcc('plante', 'plante,feuille')]];
  var cadeaux =
    tetePage('cadeaux', 'Offrir', 'Un anniversaire, un merci, une naissance, juste comme ça. Et les jours de fête, où il vaut mieux commander un peu avant.',
      [{ g: 'tete', x: 82, y: 40, w: 15, r: 12, de: 'd' }, { g: 'tige', x: 66, y: 106, w: 13, r: 10, de: 'b' }, { g: 'tete', x: 94, y: 82, w: 12, r: -8, de: 'd' }], 'aplat-b') +
    '<section class="fetes bloc aplat-p"><div class="l"><p class="sur ap">Les prochaines fêtes à fleurs</p><ol class="fetes-l">' +
      PROCHAINES.map(function (x, i) { var f = (x.k && fleurDe(x.k)) || (x.f ? espece(x.f) : null); return '<li class="ap d' + (i % 3) + '"><span class="j">' + x.d.getDate() + '</span><span class="m">' + MOIS_NOMS[x.d.getMonth()] + '</span><div class="n"><b>' + e(x.n) + '</b><small>' + dans(x.d) + '</small><p>' + e(x.t) + '</p></div>' + (f ? fleur(f, { x: 0, y: 0, w: 100, r: x.sobre ? 0 : (i % 2 ? 10 : -10), alt: '', cls: 'fete-fl' + (x.sobre ? ' sobre-fl' : '') }) : '') + '</li>'; }).join('') +
    '</ol></div></section>' +
    '<section class="pour bloc aplat-b"><div class="l"><p class="sur ap">Pour chaque occasion, ses fleurs</p><ul class="prog-l pour-l">' +
      POUR.map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><a href="#commander" data-occ="' + x[0] + '"><b>' + e(x[1]) + '</b><span>' + e(x[2]) + '</span></a>' + fleur(x[3], { x: 0, y: 0, w: 100, r: (i % 2 ? 8 : -8), alt: '', cls: 'prog-fl' }) + '</li>'; }).join('') +
    '</ul></div></section>' +
    '<section class="off bloc aplat-a"><div class="l off-g">' + cadre(offPh[0], 'rv arrondi-d', '(max-width: 900px) 90vw, 40vw') +
      '<div><h2 class="gt lettres">Pour les entreprises</h2><p class="p ap">Un bouquet chaque semaine à l’accueil, des plantes pour les bureaux, des fleurs pour un événement ou un départ. Une facture claire, et des fleurs qui changent avec la saison.</p>' +
      '<a class="btn ap" href="#commander">Nous écrire</a></div>' + cadre(offPh[1], 'rv rond off-p2', '(max-width: 900px) 50vw, 20vw') + '</div></section>';

  /* ---------- commander : la table où l’on pose ses fleurs ---------- */
  // le rayon : une fleur par espèce et par couleur ; selon l’occasion, ses fleurs d’abord (deuil et mariage : seulement elles)
  var RAYON_TOUT = (function () {
    var vu = {}, l = [];
    FL.forEach(function (f) { if (forme(f) === 'plante') return; var k = f.e + '|' + f.c; if (!vu[k]) { vu[k] = 1; l.push(f); } });
    return l;
  })();
  function rayonPour(occ) {
    var a = { deuil: 1, mariage: 1, amour: 1, naissance: 1 }[occ] ? occ : null;
    var siennes = a ? RAYON_TOUT.filter(function (f) { return f.o && f.o.indexOf(a) >= 0; }) : [];
    if (a === 'deuil' || a === 'mariage') return siennes;
    var vives = RAYON_TOUT.filter(function (f) { return f.g !== 'blanche' && siennes.indexOf(f) < 0; });
    var blanches = RAYON_TOUT.filter(function (f) { return f.g === 'blanche' && siennes.indexOf(f) < 0; }).slice(0, 3);
    return siennes.concat(vives.slice(0, 18 - siennes.length), blanches);
  }
  function rayonHtml(occ) {
    /* 10/12 passe de fond : deux fleurs du même nom (« Dahlia », « Dahlia ») se distinguent par leur couleur */
    var liste = rayonPour(occ), nb = {};
    liste.forEach(function (f) { nb[f.e] = (nb[f.e] || 0) + 1; });
    var nomR = function (f) { if (nb[f.e] < 2 || !f.c || /blanc|rose|rouge|jaune|poudr/i.test(f.e.split(' ').slice(1).join(' '))) return f.e; return f.e + ' ' + (f.e.toLowerCase() === f.c ? 'pâle' : f.c === 'blanc' && /e$/.test(f.e) ? 'blanche' : f.c); };
    return liste.map(function (f) {
      return '<button type="button" class="r-f" data-k="' + f.k + '" aria-label="Poser : ' + e(nomR(f)) + '"><span class="r-im"><img src="../_commun/fleurs/' + f.k + '-500.webp" alt="" loading="lazy" decoding="async"></span><span class="r-n">' + e(nomR(f)) + '</span></button>';
    }).join('');
  }
  var OCC_MOT = { deuil: 'Pour un deuil : des fleurs blanches et du feuillage, sans couleur vive.', mariage: 'Pour un mariage : du blanc, de l’ivoire et du poudré.',
    amour: 'Pour dire je t’aime : les roses rouges d’abord.', naissance: 'Pour une naissance : des tons doux et pastel d’abord.' };
  var OCC_CARTE = { offrir: 'Avec toute mon amitié', anniv: 'Joyeux anniversaire, Maman !', amour: 'Je t’aime', merci: 'Merci pour tout !', naissance: 'Bienvenue au monde !',
    maison: '', mariage: '', deuil: 'Avec toute notre affection' };
  var PAPIERS = [['kraft', 'Kraft', '#c9a06b', 'emballé dans du papier kraft'], ['rose', 'Papier rose', '#f2b6c8', 'emballé dans un papier rose'], ['noir', 'Papier noir', '#26201f', 'emballé dans un papier noir'],
    ['blanc', 'Papier blanc', '#f7f1e6', 'emballé dans un papier blanc'], ['sans', 'Sans papier', '', 'sans papier, simplement noué']];
  var TAILLES = [['petit', 'Petit', .8, 'un petit bouquet'], ['moyen', 'Moyen', .92, 'un bouquet moyen'], ['genereux', 'Généreux', 1.04, 'un bouquet généreux']];
  var OCCAS = [['offrir', 'Pour offrir', 'pour offrir'], ['anniv', 'Un anniversaire', 'pour un anniversaire'], ['amour', 'Je t’aime', 'pour dire je t’aime'], ['merci', 'Merci', 'pour dire merci'],
    ['naissance', 'Une naissance', 'pour une naissance'], ['maison', 'Pour la maison', 'pour la maison'], ['mariage', 'Un mariage', 'pour un mariage'], ['deuil', 'Un deuil', 'pour un deuil']];
  var commander =
    '<section class="cmd" id="cmd"><div class="cmd-g">' +
      '<div class="table" id="table"><div class="t-tete"><p class="sur">Votre bouquet</p><p class="t-compte" id="tCompte">Posez une première fleur</p></div>' +
        '<div class="t-scene" id="tScene"><div class="t-carre"><div class="papier" id="papier" data-p="kraft"><i></i></div><div class="lien" aria-hidden="true"></div><div class="bq t-bq vu" id="tBq"></div></div>' +
        '<p class="t-vide" id="tVide">Choisissez vos fleurs à droite :<br>elles se posent ici, une à une.</p></div>' +
        '<div class="t-pris" id="tPris"></div><p class="t-aide" id="tAide" hidden>Touchez une fleur pour la retirer.</p></div>' +
      '<div class="cmd-c"><h1 class="gt cmd-titre lettres">Composez</h1><p class="p ap">Posez les fleurs une à une, choisissez le papier et la taille. ' + e(nom) + ' vous répond avec les plus belles fleurs du moment.</p>' +
        '<h3 class="c-q">L’occasion</h3><div class="puces" id="cOcc">' + OCCAS.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<h3 class="c-q">Les fleurs</h3><p class="r-occ" id="rOcc" hidden></p><div class="rayon" id="rayon">' + rayonHtml('offrir') + '</div>' +
        '<h3 class="c-q">Le papier</h3><div class="puces" id="cPapier">' + PAPIERS.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + (x[2] ? '<span class="pastille" style="background:' + x[2] + '"></span>' : '') + x[1] + '</button>'; }).join('') + '</div>' +
        '<h3 class="c-q">La taille</h3><div class="puces" id="cTaille">' + TAILLES.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 1) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="champs"><div hidden><input type="date" id="cDate"><div id="cMode"></div><label id="cOuW"><span></span><input type="text" id="cOu"></label></div>' +
          '<label class="large"><span>Le mot sur la carte</span><input type="text" id="cCarte" maxlength="140" placeholder="Avec toute mon amitié"></label>' +
          '<label><span>Votre prénom</span><input type="text" id="cPrenom" autocomplete="given-name"></label></div>' +
        '<div class="demande"><p class="sur">Votre demande</p><pre id="msg"></pre><div class="envoi" id="envoi"></div><p class="note">Rien ne part tout seul : le message s’ouvre dans votre téléphone ou votre messagerie, vous le relisez et vous l’envoyez.</p></div>' +
      '</div></div></section>' +
    '<section class="autres bloc aplat-n"><div class="l autres-g"><p class="sur ap">Ou tout simplement</p>' +
      (tel ? '<a class="autre ap" ' + telLien + '><b>Appeler</b><span>' + e(tel) + '</span></a>' : '') +
      '<a class="autre ap d1" href="#venir"><b>Passer</b><span>' + (adr ? e(adr) : e(ville)) + '</span></a>' +
      (F.mail ? '<a class="autre ap d2" href="mailto:' + e(F.mail) + '"><b>Écrire</b><span>' + e(F.mail) + '</span></a>' : '') + '</div></section>';

  /* ---------- venir ---------- */
  var mapsQ = encodeURIComponent([nom, adr, F.cp, ville].filter(Boolean).join(' '));
  var venir =
    '<section class="vn bloc aplat-p"><div class="l vn-g"><div><p class="sur ap">Venir à la boutique</p><h1 class="gt vn-adr lettres">' + (adr ? e(adr) : e(ville)) + '</h1>' +
      '<p class="vn-ville ap">' + (adr ? e((F.cp ? F.cp + ' ' : '') + ville) : ici('Ici, votre adresse')) + '</p>' +
      (adr ? '<a class="btn ap" href="https://www.google.com/maps/search/?api=1&amp;query=' + mapsQ + '" target="_blank" rel="noopener">L’itinéraire</a>' : '') +
      (ETAT ? '<p class="etat grand ap ' + (ETAT.oui ? 'oui' : 'non') + '"><b>' + ETAT.c + '</b> ' + e(ETAT.t) + '</p>' : '') + '</div>' +
      '<div class="vn-h"><h2 class="sur">Les horaires</h2>' +
        (HOR ? '<ul class="horaires">' + ORDRE.map(function (j) { return '<li' + (j === MAINT.j ? ' class="auj"' : '') + '><b>' + JOURS[j] + '</b><span>' + texteJour(j) + '</span></li>'; }).join('') + '</ul><p class="note">Horaires relevés sur OpenStreetMap, à confirmer ensemble.</p>'
          : '<p class="p">' + ici('Ici, vos horaires d’ouverture, jour par jour.') + '</p>') +
        '<h2 class="sur" style="margin-top:34px">La livraison</h2>' + (F.communes && F.communes.length ? '<ul class="communes">' + F.communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p class="p">' + ici('Ici, les communes où vous livrez.') + '</p>') +
      '</div></div>' + bouquet([{ g: 'tige', x: 3, y: 110, w: 9, r: 12, de: 'g', xm: 88, ym: 104, wm: 30 }, { g: 'feuille', x: 99, y: 112, w: 10, r: -20, de: 'd', xm: 8, ym: 106, wm: 34 }], 'vn-fl') + '</section>';

  var CONTENUS = { accueil: accueil, bouquets: bouquets, plantes: plantes, mariages: mariages, deuil: deuil, cadeaux: cadeaux, commander: commander, venir: venir };

  /* ================= le squelette ================= */
  var navHtml = PAGES.slice(1).filter(function (p) { return p.id !== 'commander'; }).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var plus = ['Abonnement de fleurs', 'Ateliers de composition', 'Fleurs séchées', 'Événements', 'Le journal de la saison', 'Vos créations en photos'];
  // 07/12 : l’ouverture (le chargement) ; les fleurs qu’elle compose sont celles de l’affiche, déplacées le temps du chargement
  var ouvHtml = '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-fond"><i class="ouv-droite"></i></div><i class="ouv-disque"></i><div class="ouv-clip"></div></div>';
  var bandeau = '<div class="prospect"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages&nbsp;: tout se modifie selon vos goûts.</p>' + KZ + '</div>';
  var voile = '<div class="voile" id="voile" aria-hidden="true"><div class="v-fl"></div><p class="v-nom"><small></small><b></b></p></div>';
  var pied =
    '<footer class="pied"><div class="pied-bq">' + bouquet([{ g: 'feuille', x: 44, y: 100, h: 70, r: -40, de: 'g' }, { g: 'feuille', x: 56, y: 100, h: 66, r: 38, de: 'd' }, { g: 'tige', x: 47, y: 101, h: 78, r: -18 }, { g: 'tige', x: 53, y: 101, h: 78, r: 16 },
      { g: 'tige', x: 50, y: 101, h: 86, r: 0 }, { g: 'tete', x: 27, y: 50, w: 32, r: -12, de: 'g' }, { g: 'tete', x: 73, y: 48, w: 32, r: 12, de: 'd' }, { g: 'tete', x: 50, y: 32, w: 30, r: 0, de: 'h' }, { g: 'tete', x: 50, y: 60, w: 38, r: 2 }], 'pied-fl', { grand: true }) +
      bouquet([{ g: 'feuille', o: 'mariage', x: 44, y: 100, h: 70, r: -40, de: 'g' }, { g: 'feuille', o: 'mariage', x: 56, y: 100, h: 66, r: 38, de: 'd' }, { g: 'tige', o: 'mariage', x: 47, y: 101, h: 80, r: -18 }, { g: 'tige', o: 'mariage', x: 53, y: 101, h: 80, r: 16 },
        { g: 'tige', o: 'mariage', x: 50, y: 101, h: 88, r: 0 }, { g: 'tete', o: 'mariage', x: 28, y: 52, w: 30, r: -12, de: 'g' }, { g: 'tete', o: 'mariage', x: 72, y: 50, w: 30, r: 12, de: 'd' }, { g: 'tete', o: 'mariage', x: 50, y: 34, w: 28, r: 0, de: 'h' }, { g: 'tete', o: 'mariage', x: 50, y: 60, w: 36, r: 2 }], 'pied-fl pied-mar', { grand: true }) +
      '<p class="pied-nom' + (nom.length > 18 ? ' long' : '') + '">' + MOTS_NOM.map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' ') + '</p></div>' +
      '<div class="l pied-g"><div><h3>' + e(nom) + '</h3><p>Fleuriste' + (ville ? ' ' + e(aVille) : '') + '</p>' + (adr ? '<p>' + e(adr) + (F.cp ? ', ' + e(F.cp) : '') + '</p>' : '') +
        (tel ? '<p><a ' + telLien + '>' + e(tel) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
        (F.facebook ? '<p><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a></p>' : '') + (F.instagram ? '<p><a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a></p>' : '') + '</div>' +
        '<div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>Et d’autres, si vous voulez</h3><ul>' + plus.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez.</p></div></div>' +
      '<div class="l pied-b"><p class="note">Fleurs détourées et photos d’illustration (Pexels)' + (F.credits ? ' : ' + F.credits.map(e).join(', ') : '') + '. Elles seront remplacées par les vôtres.</p>' +
        (F.siret ? '<p class="note">SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
      '<div class="prospect bas"><p>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</p>' + KZ + '</div></footer>';

  document.body.insertAdjacentHTML('afterbegin',
    ouvHtml + voile + bandeau +
    '<header class="tete" id="tete"><div class="tete-l"><a class="marque" href="#accueil">' + e(nom) + '<small>Fleuriste' + (ville ? ' ' + e(aVille) : '') + '</small></a>' +
      '<nav class="nav" aria-label="Les pages">' + navHtml + '</nav><a class="btn petit" href="#commander" data-lien="commander">Commander</a>' +
      '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu"><i></i><i></i></button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><button class="fermer" id="fermer" type="button" aria-label="Fermer le menu">Fermer</button><nav>' +
      PAGES.map(function (p, i) { return '<a href="#' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' + (tel ? '<a class="m-tel" ' + telLien + '>' + e(tel) + '</a>' : '') +
      bouquet([{ g: 'tete', x: 86, y: 86, w: 34, r: -10, de: 'd' }, { g: 'tige', x: 66, y: 108, w: 24, r: 14, de: 'b' }], 'm-fl') + '</div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" data-c="' + p.c + '">' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' + pied);

  /* ================= le nom de la boutique : la plus grande taille qui tient, jamais coupé dans un mot ================= */
  var hNom = $('#nom'), mesureur = document.createElement('span');
  mesureur.className = 'nom';
  mesureur.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;font-size:100px;white-space:nowrap';
  document.body.appendChild(mesureur);
  var cache = {};
  function largeur(txt) {
    if (cache[txt] == null) { mesureur.innerHTML = '<span class="ln">' + e(txt) + '</span>'; cache[txt] = mesureur.firstChild.getBoundingClientRect().width; }
    return cache[txt];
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
    var Hmax = DISPO === 'a' ? innerHeight * (large ? .56 : .42) : DISPO === 'b' ? innerHeight * (large ? .5 : .34) : innerHeight * (large ? .3 : .24);
    var maxPx = large ? 360 : 170;
    var best = null, nMax = Math.min(5, MOTS_NOM.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS_NOM, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m) { return largeur(m.join(' ')); }));
      var t = Math.min(W * 100 / (w * 1.02), Hmax / (n * .86), maxPx);
      // deux lignes un peu préférées ; un mot très court seul sur sa ligne, un peu moins
      var court = l.some(function (m) { return m.join(' ').length <= 2; }) && n > 1;
      var score = t * (n === 2 ? 1.06 : 1) * (court ? .9 : 1);
      if (!best || score > best.s) best = { s: score, t: t, l: l };
    });
    if (!best) return;
    hNom.style.fontSize = Math.floor(best.t) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k === nomCle) return;
    nomCle = k;
    var idx = 0, vu = hNom.classList.contains('vu');
    hNom.innerHTML = best.l.map(function (m, i) {
      return '<span class="ln' + (i % 2 ? ' alt' : '') + '" aria-hidden="true">' + m.map(function (mot) {
        return '<span class="mot">' + Array.prototype.map.call(mot, function (c) { return c === ' ' ? ' ' : '<span class="le" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
    if (vu) hNom.classList.add('vu');
  }
  // les autres grands titres : lettre à lettre, chaque mot entier (jamais coupé au milieu)
  $$('.lettres').forEach(function (t) {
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
        } else if (c.nodeType === 1 && !c.classList.contains('le') && c.tagName !== 'BR') marcher(c);
      });
    })(t);
  });

  // 10/12 : espaces insécables avant ? ! : ; » et après «, pour qu'aucun signe ne se retrouve seul en début de ligne
  (function () {
    var tw = document.createTreeWalker(document.body, 4), n, l = [];
    while ((n = tw.nextNode())) { var t = n.parentElement && n.parentElement.tagName; if (t !== 'SCRIPT' && t !== 'STYLE' && t !== 'TEXTAREA' && / [?!:;»]|« /.test(n.nodeValue)) l.push(n); }
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); });
  })();

  /* ================= apparitions : les fleurs entrent dans le cadre et se posent ================= */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      (x.target._cibles || [x.target]).forEach(function (c) { c.classList.add('vu'); });
      vigie.unobserve(x.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .06 }) : null;
  function observer(page) {
    $$('.rv, .ap, .lettres, .bq', page).forEach(function (el) {
      if (el === hNom || el.closest('.ouv') || el.closest('.grandit') || el.id === 'tBq' || el.closest('.heros')) return;
      if (calme || !vigie) { el.classList.add('vu'); return; }
      var cible = el.classList.contains('rv') ? el.parentNode : el;
      if (!cible._cibles) cible._cibles = []; if (cible._cibles.indexOf(el) < 0) cible._cibles.push(el);
      vigie.observe(cible);
    });
  }

  /* une fleur s’incline au passage de la souris ou du doigt, puis revient */
  function incliner(fl) {
    if (!fl || fl.classList.contains('calme-fl') || fl.classList.contains('sobre-fl') || fl.classList.contains('penche')) return;
    fl.classList.add('penche');
    setTimeout(function () { fl.classList.remove('penche'); }, 1300);
  }
  document.addEventListener('pointerover', function (ev) { if (ev.pointerType === 'mouse') { var fl = ev.target.closest && ev.target.closest('.fl'); if (fl) incliner(fl); } });
  document.addEventListener('pointerdown', function (ev) { var fl = ev.target.closest && ev.target.closest('.fl'); if (fl) incliner(fl); }, { passive: true });

  /* la saison : survoler ou toucher un nom fait poser sa fleur */
  var premiere = $('.s-liste li.a-fl'); if (premiere) premiere.classList.add('on');
  $$('.s-liste li').forEach(function (li) {
    function on() { $$('.s-liste li.on').forEach(function (x) { if (x !== li) x.classList.remove('on'); }); li.classList.add('on'); }
    li.addEventListener('mouseenter', on); li.addEventListener('focus', on); li.addEventListener('click', on);
  });

  /* ================= défilement doux, et le bouquet qui grandit ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.15 });
  var gSec = $('#grandit'), gFl = gSec ? $$('.fl', gSec) : [], gNoms = gSec ? $$('.g-noms li', gSec) : [], gHaut = 0, gLong = 1, gDernier = -1, gCompte = -1;
  var gDep = gFl.map(function (fl) { var s = fl.getAttribute('style'); var dx = /--dx:([^;]+)/.exec(s)[1], dy = /--dy:([^;]+)/.exec(s)[1], dr = /--dr:([^;]+)/.exec(s)[1]; return { dx: parseFloat(dx), ux: dx.replace(/[-\d.]/g, ''), dy: parseFloat(dy), uy: dy.replace(/[-\d.]/g, ''), dr: parseFloat(dr) }; });
  function mesurerGrandit() {
    if (!gSec || !gSec.offsetParent) { gHaut = -1; return; }
    var r = gSec.getBoundingClientRect();
    gHaut = r.top + scrollY; gLong = Math.max(1, gSec.offsetHeight - innerHeight);
    gDernier = -1;
  }
  function doux(t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3); }
  function grandir(y) {
    if (gHaut < 0 || !gFl.length) return;
    var p = calme ? 1 : borne((y - gHaut + innerHeight * .35) / (gLong + innerHeight * .2), 0, 1);
    if (Math.abs(p - gDernier) < .0015) return;
    gDernier = p;
    var n = gFl.length, compte = 0;
    for (var i = 0; i < n; i++) {
      var a = i / n * .74, t = doux((p - a) / .26), d = gDep[i]; // 10/12 : chaque fleur se pose plus doucement
      if (t > .98) compte++;
      var fe = gFl[i].firstChild;
      fe.style.transform = t >= 1 ? 'none' : 'translate3d(' + (d.dx * (1 - t)).toFixed(2) + d.ux + ',' + (d.dy * (1 - t)).toFixed(2) + d.uy + ',0) rotate(' + (d.dr * (1 - t)).toFixed(2) + 'deg)';
      fe.style.opacity = t > 0 ? 1 : 0;
      gFl[i].classList.toggle('pose', t > .98);
      if (gNoms[i]) gNoms[i].classList.toggle('on', t > .6);
    }
  }
  var tete = $('#tete'), ombre = false, dernierY = -1;
  function auDefilement(y) {
    if (y === dernierY) return; dernierY = y;
    var o = y > 30; if (o !== ombre) { ombre = o; tete.classList.toggle('ombre', o); }
    grandir(y);
  }
  function boucle(t) { if (lenis) lenis.raf(t); auDefilement(window.scrollY); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= les pages : un aplat monte, une grande fleur s’y pose ================= */
  var voileEl = $('#voile'), courante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    courante = id;
    H.setAttribute('data-page', id);
    var pg = $('.page[data-page="' + id + '"]');
    enHaut();
    observer(pg);
    $$('.tp .bq, .dl .fl', pg).forEach(function (b) { setTimeout(function () { b.classList.add('vu'); }, 200); });
    setTimeout(function () { mesurerGrandit(); dernierY = -1; }, 60);
    if (lenis) lenis.resize();
  }
  var V_FL = ['tete', 'tige', 'tete', 'feuille'];
  function aller(id, avecVoile) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo(0, 0); return; }
    if (!avecVoile || calme || enCours) { montrer(id); return; }
    enCours = true;
    var p = PAGES[IDS.indexOf(id)];
    var f = id === 'deuil' ? BL : id === 'mariages' ? prendOcc('mariage', 'tete') : id === 'plantes' ? (parCle('blanche-7') || prend('feuille')) : prend(V_FL[IDS.indexOf(id) % V_FL.length]);
    $('.v-fl', voileEl).innerHTML = f ? '<img src="../_commun/fleurs/' + f.k + '.webp" alt="">' : '';
    $('.v-nom small', voileEl).textContent = id === 'accueil' ? 'Fleuriste ' + aVille : nom;
    $('.v-nom b', voileEl).textContent = p.nom;
    voileEl.setAttribute('data-c', p.c);
    voileEl.className = 'voile monte' + (id === 'deuil' ? ' sobre' : '');
    setTimeout(function () {
      montrer(id);
      voileEl.className = 'voile monte part' + (id === 'deuil' ? ' sobre' : '');
      setTimeout(function () { voileEl.className = 'voile'; enCours = false; }, innerWidth <= 700 ? 450 : 900);
    }, innerWidth <= 700 ? 520 : 1050); /* 10/12 passe de fond : deux fois plus court au téléphone */
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    if (a.hasAttribute('data-occ')) choisirOcc(a.getAttribute('data-occ'));
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  /* le menu du téléphone */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('ouvre')) return; menu.classList.remove('ouvre'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvre'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); $('.bq', menu).classList.add('vu'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 300); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= plantes : la lumière choisie recolore la page ================= */
  var lumSec = $('#lum');
  if (lumSec) $('.lum-choix', lumSec).addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var v = b.getAttribute('data-v');
    $$('.lum-choix button', lumSec).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    $$('.lum-r', lumSec).forEach(function (r) { r.hidden = r.getAttribute('data-r') !== v; });
    lumSec.setAttribute('data-lum', v);
  });

  /* ================= mariages : votre date ================= */
  var dMar = $('#dMar');
  if (dMar) {
    dMar.min = jour0.getFullYear() + '-' + ('0' + (jour0.getMonth() + 1)).slice(-2) + '-' + ('0' + jour0.getDate()).slice(-2);
    dMar.addEventListener('input', function () {
      var v = dMar.value; if (!v) return;
      var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
      var mois = (d.getFullYear() - jour0.getFullYear()) * 12 + d.getMonth() - jour0.getMonth();
      var jours = Math.round((d - jour0) / 864e5);
      var reste = jours < 0 ? 'Cette date est passée.' : mois >= 2 ? 'Dans ' + mois + ' mois.' : 'Dans ' + jours + ' jours.';
      var conseil = jours < 0 ? '' : mois >= 6 ? ' Tout le temps de choisir : un premier rendez-vous six à neuf mois avant est idéal.' : mois >= 2 ? ' C’est le bon moment pour se voir.' : ' C’est court, mais appelez : on trouve souvent une solution.';
      $('#dRes').innerHTML = '<b>' + reste + '</b>' + conseil + ' En ' + MOIS_NOMS[d.getMonth()] + ', de saison : ' + MOIS[d.getMonth()].map(function (x) { return x[0].toLowerCase(); }).join(', ') + '.';
      $$('#cal li').forEach(function (li) { li.classList.toggle('choisi', +li.getAttribute('data-m') === d.getMonth()); });
    });
  }

  /* ================= commander : la table ================= */
  var S = { fleurs: [], papier: 'kraft', taille: 'moyen', occ: 'offrir', mode: 'retrait', touche: false, papierChoisi: false };
  var tBq = $('#tBq'), papierEl = $('#papier');
  // les places du bouquet sur la table : un éventail dont les tiges se rejoignent au lien
  function places(n) {
    var l = [];
    for (var i = 0; i < n; i++) {
      var rang = i < 7 ? 0 : 1, k = rang ? i - 7 : i, nb = rang ? Math.min(n - 7, 8) : Math.min(n, 7);
      var a = nb === 1 ? 0 : (-1 + 2 * k / (nb - 1)) * (rang ? 46 : 32);
      a += (k % 2 ? 4 : -3);
      l.push({ a: a, rang: rang });
    }
    return l;
  }
  function dessinerTable() {
    var n = S.fleurs.length, pl = places(n);
    var tl = (TAILLES.filter(function (x) { return x[0] === S.taille; })[0] || TAILLES[1])[2];
    $('#tScene').style.setProperty('--taille', tl);
    var html = S.fleurs.map(function (k, i) {
      var f = parCle(k), p = pl[i], rad = p.a * Math.PI / 180;
      var tige = forme(f) !== 'tete';
      var R = tige ? 0 : (p.rang ? 36 : 43) + (i % 3) * 3;
      var x = 50 + Math.sin(rad) * R, y = 74 - Math.cos(rad) * R;
      var w = tige ? (f.g === 'feuille' ? 50 : 34) : (f.r > 1 ? 34 : 30);
      var z = tige ? 2 : 4 + p.rang + (i % 2);
      return fleur(f, { x: tige ? 50 + p.a * .06 : x, y: tige ? 78 : y, w: w, r: tige ? p.a : p.a * .35, de: 'h', z: z, cls: 'tf' + (i === n - 1 && S.ajout ? ' neuve' : ''), grand: true, alt: f.e + ' (retirer)' });
    }).join('');
    tBq.innerHTML = html;
    $$('.fl', tBq).forEach(function (fl, i) { fl.setAttribute('data-i', i); fl.setAttribute('tabindex', '0'); fl.setAttribute('role', 'button'); });
    $('#tVide').hidden = n > 0;
    // 09/12 : retirer se voit : chaque fleur posée a sa pastille avec une croix
    $('#tPris').innerHTML = S.fleurs.map(function (k, i) { var f = parCle(k); return '<button type="button" class="t-p" data-i="' + i + '" aria-label="Retirer : ' + e(f.e) + '"><img src="../_commun/fleurs/' + k + '-500.webp" alt=""><b aria-hidden="true">×</b></button>'; }).join('') + (n > 1 ? '<button type="button" class="t-tout">Tout retirer</button>' : '');
    $('#tAide').hidden = !n;
    $('#tCompte').textContent = n ? n + (n > 1 ? ' fleurs posées' : ' fleur posée') : 'Posez une première fleur';
    S.ajout = false;
    majMessage();
  }
  function retirer(i) { S.fleurs.splice(i, 1); S.touche = true; dessinerTable(); }
  if (tBq) {
    tBq.addEventListener('click', function (ev) { var fl = ev.target.closest('.fl'); if (fl) retirer(+fl.getAttribute('data-i')); });
    tBq.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { var fl = ev.target.closest('.fl'); if (fl) { ev.preventDefault(); retirer(+fl.getAttribute('data-i')); } } });
    $('#tPris').addEventListener('click', function (ev) {
      if (ev.target.closest('.t-tout')) { S.fleurs = []; S.touche = true; dessinerTable(); return; }
      var b = ev.target.closest('.t-p'); if (b) retirer(+b.getAttribute('data-i'));
    });
    $('#rayon').addEventListener('click', function (ev) {
      var b = ev.target.closest('.r-f'); if (!b) return;
      if (S.fleurs.length >= 15) { $('#tCompte').textContent = 'Quinze fleurs : un beau bouquet déjà !'; return; }
      S.fleurs.push(b.getAttribute('data-k')); S.ajout = true; S.touche = true;
      b.classList.remove('pris'); void b.offsetWidth; b.classList.add('pris');
      dessinerTable();
      if (innerWidth < 900) { var t = $('#table'); if (t.getBoundingClientRect().bottom < 60) { /* la table reste visible en haut sur le téléphone */ } }
    });
  }
  function trouver(l, v) { for (var i = 0; i < l.length; i++) if (l[i][0] === v) return l[i]; return null; }
  function presser(boite, v) { $$('button', boite).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  function dateJolie(v) { if (!v) return ''; var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return JOURS[d.getDay()].toLowerCase() + ' ' + d.getDate() + ' ' + MOIS_NOMS[d.getMonth()]; }
  function listeFleurs() {
    var c = {};
    S.fleurs.forEach(function (k) { var f = parCle(k); var n = f.e.toLowerCase(); c[n] = (c[n] || 0) + 1; });
    // les feuillages se disent autrement qu’une fleur (« une branche d’olivier », pas « un olivier »)
    var DIT = { olivier: ['une branche d’olivier', 'branches d’olivier'], eucalyptus: ['une branche d’eucalyptus', 'branches d’eucalyptus'], monstera: ['une feuille de monstera', 'feuilles de monstera'],
      branche: ['une branche de feuillage rouge', 'branches de feuillage rouge'], 'arum jaune': ['un arum jaune', 'arums jaunes'], 'rose blanche': ['une rose blanche', 'roses blanches'],
      'lys blanc': ['un lys blanc', 'lys blancs'], 'gerbera blanc': ['un gerbera blanc', 'gerberas blancs'], 'renoncule blanche': ['une renoncule blanche', 'renoncules blanches'], protéa: ['une protéa', 'protéas'] };
    var l = Object.keys(c).map(function (n) {
      var x = c[n];
      if (DIT[n]) return x > 1 ? x + ' ' + DIT[n][1] : DIT[n][0];
      var pl = /s$/.test(n) ? n : n.replace(/^(\S+)/, '$1s');
      return x > 1 ? x + ' ' + pl : 'un' + (/^(rose|pivoine|renoncule|tulipe|anémone|fougère)/.test(n) ? 'e ' : ' ') + n;
    });
    return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
  }
  function message() {
    var pap = trouver(PAPIERS, S.papier), taille = trouver(TAILLES, S.taille), occ = trouver(OCCAS, S.occ);
    var date = dateJolie($('#cDate').value), carte = $('#cCarte').value.trim(), prenom = $('#cPrenom').value.trim(), ou = $('#cOu').value.trim();
    var avec = S.fleurs.length ? ', avec ' + listeFleurs() : '';
    var l = ['Bonjour,'];
    if (S.occ === 'mariage') {
      l.push('nous nous marions bientôt et nous aimerions parler des fleurs avec vous' + avec + '.');
      l.push('Pourriez-vous nous proposer un rendez-vous ?');
    } else {
      l.push('je voudrais ' + taille[3] + avec + ', ' + pap[3] + '.');
      l.push('C’est ' + occ[2] + '.');
      if (carte) l.push('Sur la carte : « ' + carte + ' »');
      l.push('Que pouvez-vous me proposer avec les fleurs du moment, et à quel prix ?');
    }
    l.push('Merci' + (prenom ? ', ' + prenom : '') + ' !');
    return l.join('\n');
  }
  function majMessage() {
    if (!$('#msg')) return;
    papierEl.setAttribute('data-p', S.papier);
    var msg = message();
    $('#msg').textContent = msg;
    var b = [];
    if (F.sms) b.push('<a class="btn" href="sms:' + e(F.sms) + '?&amp;body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>');
    if (F.mail) b.push('<a class="btn' + (F.sms ? ' creux' : '') + '" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent(S.occ === 'mariage' ? 'Fleurs de mariage' : 'Demande de bouquet') + '&amp;body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>');
    if (!F.sms && tel) b.push('<a class="btn' + (F.mail ? ' creux' : '') + '" ' + telLien + '>Appeler le ' + e(tel) + '</a>');
    if (!b.length) b.push('<button class="btn" type="button" id="copier">Copier la demande</button>');
    $('#envoi').innerHTML = b.join('');
    var cp = $('#copier'); if (cp) cp.addEventListener('click', function () { try { navigator.clipboard.writeText(msg); cp.textContent = 'Copiée'; } catch (x) {} });
  }
  // les trois fleurs de départ de chaque occasion
  function departOcc(occ) {
    var a = { deuil: 1, mariage: 1, amour: 1, naissance: 1 }[occ] ? occ : null;
    var l = a ? [prendOcc(a, 'feuille'), prendOcc(a, 'tige'), prendOcc(a, 'tete')] : [prend('feuille'), prend('tige'), prend('tete')];
    if (a === 'amour') l[0] = fleurDe(['eucalyptus-2', 'olivier-1']);
    return l.filter(Boolean).map(function (f) { return f.k; });
  }
  function choisirOcc(v) {
    var avant = S.occ;
    S.occ = v; presser($('#cOcc'), v);
    if ($('#table')) $('#table').setAttribute('data-occ', v);
    var ry = $('#rayon'); if (ry && v !== avant) ry.innerHTML = rayonHtml(v);
    var mo = $('#rOcc'); if (mo) { mo.textContent = OCC_MOT[v] || ''; mo.hidden = !OCC_MOT[v]; }
    var ca = $('#cCarte'); if (ca) ca.placeholder = OCC_CARTE[v] != null ? OCC_CARTE[v] : '';
    if (!S.papierChoisi) { S.papier = v === 'deuil' || v === 'mariage' ? 'blanc' : v === 'amour' || v === 'naissance' ? 'rose' : 'kraft'; presser($('#cPapier'), S.papier); }
    if (tBq && !S.touche && v !== avant) { S.fleurs = departOcc(v); dessinerTable(); } else majMessage();
  }
  [['#cPapier', 'papier'], ['#cTaille', 'taille'], ['#cOcc', 'occ'], ['#cMode', 'mode']].forEach(function (x) {
    var boite = $(x[0]); if (!boite) return;
    boite.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v');
      if (x[1] === 'occ') { choisirOcc(v); return; }
      if (x[1] === 'papier') S.papierChoisi = true;
      S[x[1]] = v; presser(boite, v);
      if (x[1] === 'mode') $('#cOuW').hidden = v !== 'livraison';
      if (x[1] === 'taille') dessinerTable(); else majMessage();
    });
  });
  ['#cDate', '#cCarte', '#cPrenom', '#cOu'].forEach(function (s) { var el = $(s); if (el) el.addEventListener('input', majMessage); });
  if ($('#cDate')) $('#cDate').min = dMar ? dMar.min : '';
  // trois premières fleurs déjà posées, pour que la table ne soit jamais vide au premier regard
  if (tBq) { S.fleurs = departOcc('offrir'); dessinerTable(); }

  /* ================= le départ ================= */
  var depart = (location.hash || '').slice(1);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  observer($('.pied'));
  function entreeHeros() {
    if (hNom) hNom.classList.add('vu');
    $$('#heros .bq, #heros .ap, #heros .rv').forEach(function (b) { b.classList.add('vu'); });
  }
  var pret = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  pret.then(function () { cache = {}; nomCle = ''; ajusterNom(); mesurerGrandit(); });
  ajusterNom();
  window.addEventListener('load', mesurerGrandit);
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(function () { cache = {}; nomCle = ''; ajusterNom(); mesurerGrandit(); if (lenis) lenis.resize(); }, 150); });

  /* ================= l’ouverture (07/12 : remplace le volet Bonjour) =================
     Le chargement : sur l’aplat de l’affiche, les fleurs de l’affiche arrivent une à une (feuillages, tiges, puis têtes)
     et composent un bouquet sur un disque de couleur. Quand les polices et les fleurs sont prêtes (0,8 s au moins,
     2,5 s au plus), le disque se referme, le bouquet s’ouvre et chaque fleur file se poser à sa place sur l’affiche,
     pendant que le nom monte lettre à lettre : le bouquet devient l’accueil, sans écran intermédiaire.
     Les fleurs sont celles de l’accueil elles-mêmes (le bloc .bq est posé dans l’ouverture le temps du chargement, puis
     remis à sa place) : à la fin, rien ne saute. Tout est calculé image par image à partir du temps (?ouverture=x le fige). */
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  var ouvEl = $('#ouv'), bqH = $('#heros .bq');
  // (si l’on arrive directement sur une autre page que l’accueil, pas d’ouverture : la page s’affiche telle quelle)
  if (H.classList.contains('ouverture') && !calme && ouvEl && bqH && bqH.offsetParent) ouvrir();
  else { H.classList.remove('ouverture'); if (ouvEl) ouvEl.remove(); setTimeout(entreeHeros, 100); }

  function attendre(imgs, max) {
    var l = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    imgs.forEach(function (im) {
      if (!im) return;
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function ouvrir() {
    var T_MIN = 1050, T_MAX = 2500, T_TR = 850, PAS = 55, VOL = 520;
    if (innerWidth <= 700) { T_MIN = 650; T_MAX = 1800; T_TR = 550; PAS = 35; VOL = 340; } /* 10/12 passe de fond : ouverture plus courte au téléphone */
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var heros = $('#heros'), clip = $('.ouv-clip', ouvEl), fond = $('.ouv-fond', ouvEl), droite = $('.ouv-droite', ouvEl), disque = $('.ouv-disque', ouvEl);
    // une place fantôme garde la forme du bloc de fleurs dans l’affiche (on y mesure où chaque fleur doit finir)
    var fant = document.createElement('div');
    fant.className = bqH.className; fant.setAttribute('aria-hidden', 'true'); fant.style.visibility = 'hidden';
    bqH.parentNode.insertBefore(fant, bqH);
    clip.appendChild(bqH);
    var fls = $$('.fl', bqH), pl = HERO_PL[DISPO] || [];
    // le bouquet du chargement (en % d’un carré) : feuillages en éventail, tiges, têtes ; la première place de chaque genre est la plus centrale
    var BQ = { feuille: [{ x: 43, y: 98, h: 70, r: -42 }, { x: 57, y: 98, h: 66, r: 40 }],
      tige: [{ x: 50, y: 99, h: 86, r: -1 }, { x: 46, y: 99, h: 78, r: -18 }, { x: 54, y: 99, h: 78, r: 16 }],
      tete: [{ x: 50, y: 58, w: 38, r: 3 }, { x: 28, y: 48, w: 31, r: -13 }, { x: 72, y: 46, w: 31, r: 12 }, { x: 50, y: 31, w: 29, r: -3 }, { x: 34, y: 70, w: 26, r: 8 }, { x: 66, y: 70, w: 26, r: -8 }] };
    var ORD = { feuille: 0, tige: 1, tete: 2 }, cpt = {};
    var FL = fls.map(function (fl, i) {
      var g = fl.getAttribute('data-g'); if (!BQ[g]) g = (pl[i] && pl[i].g) || 'tete'; if (!BQ[g]) g = 'tete';
      var p = BQ[g][(cpt[g] = (cpt[g] || 0) + 1) - 1] || BQ.tete[0];
      var st = fl.style;
      return { fl: fl, fe: fl.firstChild, g: g, p: p, z0: st.zIndex, px: parseFloat(st.getPropertyValue('--px')) / 100, py: parseFloat(st.getPropertyValue('--py')) / 100,
        r: parseFloat(st.getPropertyValue('--r')) || 0, rr: parseFloat(st.getPropertyValue('--rr')) || 1 };
    });
    // l’ordre d’arrivée : feuillages, puis tiges, puis têtes (de l’arrière vers l’avant)
    FL.slice().sort(function (a, b) { return ORD[a.g] - ORD[b.g] || a.p.y - b.p.y; }).forEach(function (f, j) { f.j = j; });
    FL.forEach(function (f) { f.fl.style.zIndex = f.g === 'feuille' ? 1 : f.g === 'tige' ? 2 : 3 + Math.round(f.p.y / 10); });
    // le bouquet : au milieu de l’écran (l’aplat le couvre en entier), calculé une fois (il ne bouge plus ensuite)
    var G = (function () {
      var vw = innerWidth, vh = innerHeight;
      var S = Math.min(vh * .72, vw * .84, 760), cx = vw / 2, cy = vh * .5, d = S * .92;
      disque.style.cssText = 'left:' + (cx - d / 2) + 'px;top:' + (cy - S * .1 - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px';
      return { S: S, bx: cx - S / 2, by: cy - S * .58 };
    })();
    // où chaque fleur finit (mesuré dans la place fantôme), refait quand les polices sont là et au moment d’ouvrir
    function mesurer() {
      var hr = heros.getBoundingClientRect(), fr = fant.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, S = G.S, bx = G.bx, by = G.by;
      G.ins = [Math.max(0, hr.top), Math.max(0, vw - hr.right), Math.max(0, vh - hr.bottom), Math.max(0, hr.left)];
      bqH.style.cssText = 'left:' + fr.left + 'px;top:' + fr.top + 'px;width:' + fr.width + 'px;height:' + fr.height + 'px;right:auto;bottom:auto;transform:none;margin:0';
      var dr = $('.h-droite', heros);
      if (dr) { var d = dr.getBoundingClientRect(); droite.style.cssText = 'display:block;left:' + d.left + 'px;top:' + d.top + 'px;width:' + d.width + 'px;height:' + d.height + 'px'; }
      FL.forEach(function (f) {
        var r = f.fl.getBoundingClientRect();
        var hx = r.left + f.px * r.width, hy = r.top + f.py * r.height, W = Math.max(1, r.width);
        var Wb = f.p.w ? f.p.w / 100 * S : f.p.h / 100 * S * f.rr;
        var gx = bx + f.p.x / 100 * S, gy = by + f.p.y / 100 * S;
        f.b = { x: gx - hx, y: gy - hy, a: f.p.r - f.r, k: Wb / W };
        // d’où elle arrive : les têtes par les côtés ou par le haut, les tiges et les feuillages par le bas
        var cote = f.p.x < 47 ? -1 : f.p.x > 53 ? 1 : 0;
        f.o = f.g === 'tete' ? (cote ? { x: cote * vw * .62, y: -vh * .12, a: cote * 50 } : { x: vw * .06, y: -vh * .78, a: -30 })
          : { x: (cote || (f.j % 2 ? 1 : -1)) * vw * .1, y: vh * .82, a: (cote || 1) * 34 };
      });
    }
    function ease3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function sortie(t) { return 1 - Math.pow(1 - t, 3); }
    function ressort(t) { var c = 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
    function poser(f, tx, ty, a, k, op) {
      f.fe.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotate(' + a.toFixed(2) + 'deg) scale(' + k.toFixed(4) + ')';
      f.fe.style.opacity = op;
    }
    // l’image de l’ouverture à l’instant t (ms depuis le début) ; k = avancée de la transition (null pendant le chargement)
    function dessiner(t, k) {
      var dq = borne(t / 480, 0, 1);
      var sDq = k == null ? ressort(dq) : ressort(dq) * (1 - ease3(borne(k / .42, 0, 1)));
      disque.style.transform = 'scale(' + Math.max(0, sDq).toFixed(4) + ')';
      fond.style.opacity = k == null ? 1 : (1 - ease3(borne((k - .12) / .4, 0, 1))).toFixed(3);
      // pendant la transition, la scène se resserre sur l’affiche : ce qui dépasse glisse sous la tête du site
      var c = k == null ? 0 : ease3(borne(k / .9, 0, 1));
      clip.style.clipPath = c ? 'inset(' + G.ins.map(function (v) { return (v * c).toFixed(1) + 'px'; }).join(' ') + ')' : '';
      FL.forEach(function (f) {
        var u = borne((t - 70 - f.j * PAS) / VOL, 0, 1), e = f.g === 'tete' ? ressort(u) : sortie(u);
        var x = f.b.x + f.o.x * (1 - e), y = f.b.y + f.o.y * (1 - e), a = f.b.a + f.o.a * (1 - e), s = f.b.k;
        if (k != null) {
          var v = ease3(borne((k - f.j * .018) / .84, 0, 1));
          x = f.b.x * (1 - v); y = f.b.y * (1 - v); a = f.b.a * (1 - v); s = 1 + (f.b.k - 1) * (1 - v);
        }
        poser(f, x, y, a, s, u > 0 || k != null ? 1 : 0);
      });
    }
    function finir() {
      if (fant.parentNode) fant.parentNode.replaceChild(bqH, fant);
      bqH.style.cssText = ''; bqH.classList.add('vu');
      FL.forEach(function (f) { f.fe.style.transition = 'none'; f.fe.style.transform = ''; f.fe.style.opacity = ''; f.fl.style.zIndex = f.z0; });
      H.classList.remove('ouverture', 'ouv-revele'); ouvEl.remove();
      if (lenis) lenis.start();
      requestAnimationFrame(function () { requestAnimationFrame(function () { FL.forEach(function (f) { f.fe.style.transition = ''; }); }); });
    }
    mesurer();
    dessiner(0, null);
    var imgs = fls.map(function (fl) { return $('img', fl); }).concat($$('#heros .h-ph img'));
    if (fige != null) {
      // pour les captures : une seule image, figée
      attendre(imgs, T_MAX).then(function () {
        mesurer();
        if (fige <= 1) dessiner(fige * T_MIN, null);
        else { H.classList.add('ouv-revele'); entreeHeros(); dessiner(T_MIN, Math.min(1, fige - 1)); }
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null, aReveler = true;
    attendre(imgs, T_MAX).then(function () { pret = true; if (tOuv == null) mesurer(); });
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; mesurer(); H.classList.add('ouv-revele'); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR, 0, 1);
      if (k != null && k > .12 && aReveler) { aReveler = false; entreeHeros(); }
      dessiner(tOuv == null ? t : tOuv, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
})();
