/* Famille « fleuristes, DA La vitrine » (05/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py). La boutique vue de la rue, en grand : photos réelles en plein écran, montées comme un petit film
   d'une journée chez le fleuriste, le nom posé sur la vitre en lettres dorées. Le fil du métier : la saison du visiteur
   (sa date choisit les fleurs et la couleur d'accent) et « je passe commander » (la carte qui accompagne le bouquet,
   envoyée par SMS ou par mail depuis le téléphone du visiteur, rien n'part tout seul).
   Ne lit jamais prefers-reduced-motion : ?calme=1 coupe le mouvement, ?sansbonjour saute le volet d'accueil.
   Essais : ?fond=soie|lin|sauge|ciel|beurre  ?polices=cormorant|fraunces|marcellus  ?dispo=a|b|c  ?date=2027-05-01 */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function heure(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function doux(t) { t = borne(t, 0, 1); return t * t * (3 - 2 * t); }
  var calme = H.classList.contains('calme');

  /* ---------------- les forçages d'essai ---------------- */
  (function () {
    var m = /[?&]fond=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-fond', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var GRAINE = F.graine || 7;

  /* ---------------- les mots du fleuriste ---------------- */
  var nom = F.nom || 'Votre boutique', ville = F.ville || '', qui = F.prenom || '', metier = F.metier || 'Fleuriste';
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var adr = F.adresse || '';
  var tel = F.tel || '', telLien = F.telLien ? 'tel:' + F.telLien : '';
  var HOR = F.horaires || null;
  var COMMUNES = F.communes || [];
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&]+$/.test(m) && m !== '&') r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, NB = F.nb || {}, PERSO = (F.photos || []).slice();
  function cle(g, i) { return g + '-' + (i < 10 ? '0' : '') + i; }
  function groupe(g) { var r = []; for (var i = 1; i <= (NB[g] || 0); i++) r.push(cle(g, i)); return r; }
  function perso(k) { return k && typeof k === 'object'; }
  function srcDe(k) { return perso(k) ? k.f : '../_commun/photos/' + k; }
  var ALT = { devanture: 'La devanture d’un fleuriste', seaux: 'Des seaux de fleurs coupées', mains: 'Des mains qui composent un bouquet', emporte: 'Un bouquet que l’on emporte',
    boutique: 'L’intérieur d’une boutique de fleurs', plantes: 'Des plantes en pot', deuil: 'Des fleurs blanches', mariage: 'Des fleurs de mariage', teinte: 'Un bouquet',
    hiver: 'Des fleurs d’hiver', printemps: 'Des fleurs de printemps', ete: 'Des fleurs d’été', automne: 'Des fleurs d’automne' };
  function altDe(k) { return perso(k) ? 'Une photo de ' + nom : (ALT[k.split('-')[0]] || ''); }
  function img(k, o) {
    if (!k) return '';
    o = o || {};
    var s = srcDe(k);
    return '<img src="' + e(s) + (o.petit ? '-800' : '') + '.webp" srcset="' + e(s) + '-800.webp 800w, ' + e(s) + '.webp 1600w" sizes="' + (o.tailles || '100vw') + '" alt="' + e(o.alt != null ? o.alt : altDe(k)) +
      '" loading="' + (o.tot ? 'eager' : 'lazy') + '" decoding="async"' + (o.pos ? ' style="object-position:' + o.pos + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '>';
  }
  // une photo plein cadre ; celle du fleuriste trop petite se pose dans un cadre blanc sur son propre flou
  function fond(k, o) {
    if (!k) return '<div class="fond"></div>';
    o = o || {};
    var cls = 'fond' + (o.voile === false ? '' : ' voilee') + (o.cls ? ' ' + o.cls : '');
    if (perso(k) && !k.g) return '<div class="' + cls + ' petite">' + img(k, { cls: 'flou', alt: '', tot: o.tot, petit: true }) + '<div class="cadre-petit" style="aspect-ratio:' + k.r + '">' + img(k, { tot: o.tot }) + '</div></div>';
    return '<div class="' + cls + '">' + img(k, o) + '</div>';
  }
  function illu(k, t) { return k && !perso(k) ? '<span class="illu">' + (t || 'photo d’illustration') + '</span>' : ''; }
  // les photos du fleuriste passent en premier ; « large » : assez grande et en paysage pour le plein écran
  var prises = {};
  function sienne(large) {
    for (var i = 0; i < PERSO.length; i++) {
      var k = PERSO[i];
      if (prises[i]) continue;
      if (large && !(k.g && k.r >= 1.15)) continue;
      prises[i] = 1; return k;
    }
    return null;
  }
  function tire(cat, i) { var l = P[cat] || []; return l.length ? l[i % l.length] : null; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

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
  var MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var M0 = AUJ.getMonth();

  /* ---------------- les saisons : ce qui arrive chez un fleuriste, mois par mois ---------------- */
  var SAISON_DU_MOIS = ['hiver', 'hiver', 'printemps', 'printemps', 'printemps', 'ete', 'ete', 'ete', 'automne', 'automne', 'automne', 'hiver'];
  var SAISON = (/[?&]saison=(hiver|printemps|ete|automne)/.exec(Q) || [0, SAISON_DU_MOIS[M0]])[1];
  H.setAttribute('data-saison', SAISON);
  var SAISONS = {
    hiver: { nom: 'L’hiver', court: 'hiver', de: 'd’hiver' },
    printemps: { nom: 'Le printemps', court: 'printemps', de: 'de printemps' },
    ete: { nom: 'L’été', court: 'été', de: 'd’été' },
    automne: { nom: 'L’automne', court: 'automne', de: 'd’automne' }
  };
  // ce que montre chaque photo de saison (nom, nom botanique)
  var PH_NOM = {
    'hiver-01': ['Amaryllis', 'Hippeastrum'], 'hiver-02': ['Amaryllis', 'Hippeastrum'], 'hiver-03': ['Hellébore', 'Helleborus'], 'hiver-04': ['Mimosa', 'Acacia dealbata'],
    'hiver-05': ['Mimosa', 'Acacia dealbata'], 'hiver-06': ['Anémones', 'Anemone coronaria'], 'hiver-07': ['Bouquet d’hiver', 'roses, eucalyptus, baies'],
    'printemps-01': ['Tulipes', 'Tulipa'], 'printemps-02': ['Tulipes', 'Tulipa'], 'printemps-03': ['Renoncules', 'Ranunculus asiaticus'], 'printemps-04': ['Renoncules', 'Ranunculus asiaticus'],
    'printemps-05': ['Lilas', 'Syringa vulgaris'], 'printemps-06': ['Jonquilles', 'Narcissus'], 'printemps-07': ['Tulipes', 'Tulipa'],
    'ete-01': ['Pivoines', 'Paeonia lactiflora'], 'ete-02': ['Pivoines', 'Paeonia lactiflora'], 'ete-03': ['Roses de jardin', 'Rosa'], 'ete-04': ['Roses', 'Rosa'],
    'ete-05': ['Tournesols', 'Helianthus annuus'], 'ete-06': ['Cosmos', 'Cosmos bipinnatus'], 'ete-07': ['Fleurs des champs', 'bleuets, marguerites'],
    'automne-01': ['Dahlias', 'Dahlia'], 'automne-02': ['Dahlias', 'Dahlia'], 'automne-03': ['Chrysanthèmes', 'Chrysanthemum'], 'automne-04': ['Chrysanthèmes', 'Chrysanthemum'],
    'automne-05': ['Bouquet d’automne', 'roses, baies, feuillages'], 'automne-06': ['Fleurs séchées', 'blés, baies, graminées'], 'automne-07': ['Hortensia séché', 'Hydrangea']
  };
  var MOIS = [
    [['Anémones', 'Anemone coronaria'], ['Renoncules', 'Ranunculus asiaticus'], ['Hellébores', 'Helleborus'], ['Amaryllis', 'Hippeastrum'], ['Mimosa', 'Acacia dealbata']],
    [['Mimosa', 'Acacia dealbata'], ['Tulipes', 'Tulipa'], ['Anémones', 'Anemone coronaria'], ['Renoncules', 'Ranunculus asiaticus'], ['Jacinthes', 'Hyacinthus orientalis']],
    [['Tulipes', 'Tulipa'], ['Renoncules', 'Ranunculus asiaticus'], ['Jonquilles', 'Narcissus'], ['Anémones', 'Anemone coronaria'], ['Mimosa', 'Acacia dealbata']],
    [['Tulipes', 'Tulipa'], ['Lilas', 'Syringa vulgaris'], ['Renoncules', 'Ranunculus asiaticus'], ['Jonquilles', 'Narcissus'], ['Muguet', 'Convallaria majalis']],
    [['Pivoines', 'Paeonia lactiflora'], ['Lilas', 'Syringa vulgaris'], ['Muguet', 'Convallaria majalis'], ['Roses de jardin', 'Rosa'], ['Renoncules', 'Ranunculus asiaticus']],
    [['Pivoines', 'Paeonia lactiflora'], ['Roses', 'Rosa'], ['Pois de senteur', 'Lathyrus odoratus'], ['Hortensias', 'Hydrangea macrophylla'], ['Fleurs des champs', 'bleuets, marguerites']],
    [['Tournesols', 'Helianthus annuus'], ['Roses', 'Rosa'], ['Cosmos', 'Cosmos bipinnatus'], ['Lavande', 'Lavandula'], ['Dahlias', 'Dahlia']],
    [['Dahlias', 'Dahlia'], ['Tournesols', 'Helianthus annuus'], ['Cosmos', 'Cosmos bipinnatus'], ['Zinnias', 'Zinnia elegans'], ['Fleurs des champs', 'bleuets, marguerites']],
    [['Dahlias', 'Dahlia'], ['Roses d’automne', 'Rosa'], ['Cosmos', 'Cosmos bipinnatus'], ['Asters', 'Aster'], ['Hortensias', 'Hydrangea macrophylla']],
    [['Dahlias', 'Dahlia'], ['Chrysanthèmes', 'Chrysanthemum'], ['Feuillages d’automne', 'Cotinus, Quercus'], ['Physalis', 'Physalis alkekengi'], ['Fleurs séchées', 'Lunaria, Hydrangea']],
    [['Chrysanthèmes', 'Chrysanthemum'], ['Amaryllis', 'Hippeastrum'], ['Hellébores', 'Helleborus'], ['Hortensias séchés', 'Hydrangea'], ['Eucalyptus', 'Eucalyptus']],
    [['Amaryllis', 'Hippeastrum'], ['Roses de Noël', 'Helleborus niger'], ['Eucalyptus', 'Eucalyptus'], ['Houx', 'Ilex aquifolium'], ['Branches de sapin', 'Abies']]
  ];
  // la photo de chaque fleur, quand on en a une vraie
  var FLEUR_PH = { 'Amaryllis': ['hiver-01', 'hiver-02'], 'Hellébores': ['hiver-03'], 'Roses de Noël': ['hiver-03'], 'Mimosa': ['hiver-04', 'hiver-05'], 'Anémones': ['hiver-06'],
    'Tulipes': ['printemps-01', 'printemps-02'], 'Renoncules': ['printemps-03', 'printemps-04'], 'Lilas': ['printemps-05'], 'Jonquilles': ['printemps-06'],
    'Pivoines': ['ete-01', 'ete-02'], 'Roses': ['ete-04', 'ete-03'], 'Roses de jardin': ['ete-03'], 'Roses d’automne': ['ete-03'], 'Tournesols': ['ete-05'], 'Cosmos': ['ete-06'],
    'Fleurs des champs': ['ete-07'], 'Dahlias': ['automne-01', 'automne-02'], 'Chrysanthèmes': ['automne-03', 'automne-04'], 'Fleurs séchées': ['automne-06'], 'Hortensias séchés': ['automne-07'] };
  function photosMois(m) {
    var r = [], vus = {};
    MOIS[m].forEach(function (f) { var l = FLEUR_PH[f[0]]; if (l && NB[l[0].split('-')[0]] && !vus[l[0]]) { vus[l[0]] = 1; r.push({ k: l[0], n: f[0], b: f[1] }); } });
    var noms = {}; r.forEach(function (x) { noms[x.n] = 1; });
    [true, false].forEach(function (neuf) { // d'abord des fleurs qu'on n'a pas encore montrées, puis le reste
      groupe(SAISON_DU_MOIS[m]).forEach(function (k) { if (!vus[k] && r.length < 5 && (!neuf || !noms[PH_NOM[k][0]])) { vus[k] = 1; noms[PH_NOM[k][0]] = 1; r.push({ k: k, n: PH_NOM[k][0], b: PH_NOM[k][1] }); } });
    });
    return r;
  }
  var ICI_MOIS = MOIS[M0];
  function listeFleurs(l, n) { var x = l.slice(0, n || 5).map(function (f, i) { return i ? f[0].charAt(0).toLowerCase() + f[0].slice(1) : f[0]; }); return x.slice(0, -1).join(', ') + ' et ' + x[x.length - 1]; }
  var PH_SAISON = groupe(SAISON);
  function phSaison(i) { return PH_SAISON.length ? PH_SAISON[(GRAINE + i) % PH_SAISON.length] : null; }

  /* les fêtes où l'on offre des fleurs, calculées pour les douze mois qui viennent */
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
      { n: 'La fête des mères', d: meres, t: 'Le grand jour des fleuristes : mieux vaut commander quelques jours avant.' },
      { n: 'La fête des pères', d: dimanche(a, 5, 3), t: 'Une plante, un bouquet champêtre.' },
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
  function etat(cls) { return ETAT ? '<span class="etat' + (ETAT.oui ? '' : ' ferme') + (cls ? ' ' + cls : '') + '">' + ETAT.t + '</span>' : ''; }

  /* ---------------- les pages ---------------- */
  var PAGES = [['accueil', 'Accueil', 'La <span class="it">vitrine</span>'], ['saison', 'La saison', SAISONS[SAISON].nom + ', <span class="it">en vitrine</span>'],
    ['bouquets', 'Bouquets', 'Les <span class="it">bouquets</span>'], ['mariages', 'Mariages', 'Les <span class="it">mariages</span>'],
    ['deuil', 'Deuil', 'Le <span class="it">deuil</span>'], ['commander', 'Commander', 'Je passe <span class="it">commander</span>']];
  var IDS = PAGES.map(function (p) { return p[0]; });

  // un titre dont les mots montent un à un, chaque mot restant entier
  function tl(t) {
    return t.split(/(<span class="it">.*?<\/span>)/).map(function (bout) {
      var it = /^<span class="it">(.*)<\/span>$/.exec(bout);
      var mots = (it ? it[1] : bout).split(/\s+/).filter(Boolean).map(function (m) { return '<span class="mot"><span>' + m + '</span></span>'; }).join(' ');
      return it ? '<span class="it">' + mots + '</span>' : mots;
    }).join(' ').replace(/\s+/g, ' ').trim();
  }
  function boutonsContact(clair) {
    var b = '<a class="btn" href="#commander">Je passe commander <span class="fl">→</span></a>';
    if (telLien) b += '<a class="btn ' + (clair ? 'clair' : 'encre') + '" href="' + telLien + '">Appeler, ' + e(tel) + '</a>';
    return '<div class="boutons">' + b + '</div>';
  }
  var APERCU = '<p class="apercu">Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>';

  /* l'entête et le menu */
  function tete() {
    var liens = PAGES.filter(function (p) { return p[0] !== 'commander'; }).map(function (p) { return '<a href="#' + p[0] + '"' + (p[0] === 'accueil' ? ' class="secondaire"' : '') + '>' + p[1] + '</a>'; }).join('');
    return '<header class="tete" id="tete"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><small>' + e(metier) + ' ' + e(aVille) + '</small></a>' +
      '<nav class="nav" aria-label="Les pages">' + liens + '</nav><a class="btn" href="#commander">Je passe commander</a>' + KZ +
      '<button class="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>';
  }
  function menu() {
    var ph = { accueil: tire('devanture', 0), saison: phSaison(0), bouquets: tire('mains', 0), mariages: tire('mariage', 0), deuil: tire('deuil', 0), commander: tire('emporte', 0) };
    return '<div class="menu" id="menu" aria-hidden="true"><div class="haut"><b>' + e(nom) + '</b><button class="fermer" type="button">Fermer</button></div><nav aria-label="Les pages">' +
      PAGES.map(function (p) { return '<a href="#' + p[0] + '"><i>' + img(ph[p[0]], { petit: true, alt: '', tailles: '60px' }) + '</i>' + p[1] + '</a>'; }).join('') +
      '</nav><div class="bas">' + (telLien ? '<a class="btn encre" href="' + telLien + '">Appeler, ' + e(tel) + '</a>' : '') + KZ + '</div></div>';
  }

  /* ---------------- l'accueil ---------------- */
  var K_HEROS = sienne(true) || tire('devanture', 0);
  // « au 14 rue du Temple » quand l'adresse commence par un numéro, l'adresse telle quelle sinon
  var AU_ADR = adr ? (/^\d/.test(adr) ? 'au ' : '') + adr : '';
  var LIEU = [qui ? 'Chez ' + qui : '', AU_ADR, aVille].filter(Boolean).join(', ');
  var VERS = 'Bouquets de saison, plantes, mariages et deuil.' + (LIEU ? ' ' + e(cap(LIEU)) + '.' : '');
  var TAG = '<a class="saison-tag" href="#saison"><span class="sur">En ce moment en vitrine</span><em>' + listeFleurs(ICI_MOIS, 3) + '</em></a>';

  function nomH(cls) { return '<h1 class="nomh ' + (cls || '') + '" data-nom>' + e(nom) + '</h1>'; }
  function herosAccueil() {
    var sur = '<span class="sur">' + e(metier) + ' ' + e(aVille) + '</span>';
    if (DISPO === 'b') {
      var court = nom.length <= 17;
      var titre = court ? '<h1 class="sr">' + e(nom) + '</h1><svg class="arc" viewBox="0 0 1000 300" aria-hidden="true"><defs><linearGradient id="or" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#fff6df"/><stop offset=".3" stop-color="#f0d394"/><stop offset=".5" stop-color="#fffaf0"/><stop offset=".72" stop-color="#e6bf6f"/><stop offset="1" stop-color="#fff3d6"/></linearGradient>' +
        '<filter id="ombre-or" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#3a2408" flood-opacity=".5"/><feDropShadow dx="0" dy="6" stdDeviation="14" flood-color="#140c06" flood-opacity=".4"/></filter>' +
        '<path id="arc-nom" d="M 40 285 Q 500 -10 960 285"/></defs><text text-anchor="middle" font-size="150" filter="url(#ombre-or)"><textPath href="#arc-nom" startOffset="50%">' + e(nom) + '</textPath></text></svg>'
        : nomH('vitro');
      return '<section class="heros" data-heros><div class="reflet-v" aria-hidden="true"></div>' + fond(K_HEROS, { tot: true }) +
        '<div class="contenu photo-txt">' + sur + titre + '<div class="filet-or"></div><p class="qui">' + VERS + '</p>' + boutonsContact(true) + '</div>' +
        '<div class="gauche-bas photo-txt">' + (etat() || '') + '</div><div class="cote photo-txt">' + TAG + APERCU + '</div></section>';
    }
    if (DISPO === 'c') {
      return '<div class="heros-c"><section class="heros" data-heros><div class="haut-c"><span class="sur">' + e(metier) + ' ' + e(aVille) + '</span>' + APERCU + '</div>' +
        '<div class="bande">' + fond(K_HEROS, { tot: true }) + '<div class="cine-txt">' + TAG + '</div></div>' +
        '<div class="contenu"><div>' + nomH() + '</div><div class="droite-c">' + (etat() ? '<p>' + etat() + '</p>' : '') + boutonsContact(false) + '</div></div></section></div>';
    }
    return '<section class="heros" data-heros>' + fond(K_HEROS, { tot: true }) + '<div class="contenu"><div class="photo-txt">' + sur + nomH() + '<p class="qui">' + VERS + '</p>' +
      boutonsContact(true) + (etat() ? '<p style="margin:18px 0 0">' + etat() + '</p>' : '') + '</div><div class="cote photo-txt">' + TAG + APERCU + '</div></div></section>';
  }

  /* le film de la journée : cinq plans, du petit matin au bouquet qui s'en va */
  function film() {
    var kTrottoir = sienne(true) || tire('devanture', 1), kMains = sienne(true) || tire('mains', 0);
    var plans = [
      { k: tire('seaux', 0), m: 'Au petit matin', t: 'L’arrivage', p: 'Les fleurs arrivent du marché et des producteurs. On recoupe chaque tige, on change l’eau, elles se reposent au frais avant d’entrer en vitrine.' },
      { k: kTrottoir, m: 'À l’ouverture', t: 'La vitrine s’ouvre', p: (adr && /^\d/.test(adr) ? 'Au ' + e(adr) + ', les' : 'Les') + ' seaux prennent leur place, les bouquets du jour attendent. On entre comme on veut, même juste pour regarder.', d: 1 },
      { k: kMains, m: 'Dans la journée', t: 'On compose', p: 'Un bouquet se fait devant vous en quelques minutes, ou la veille quand vous l’avez commandé. Dites la personne, l’occasion, la couleur : le reste, c’est notre métier.' },
      { k: phSaison(1), m: 'En ' + MOIS_NOMS[M0], t: 'Ce qui arrive en ce moment', p: cap(listeFleurs(ICI_MOIS)) + ', selon les arrivages. La vitrine change avec les semaines.', d: 1,
        b: '<div class="boutons"><a class="btn clair" href="#saison">Voir la saison</a></div>' },
      { k: tire('emporte', 0), m: 'En fin de journée', t: 'Il part avec vous', p: 'Emballé dans son papier, avec un mot sur la carte si vous voulez.' + (COMMUNES.length ? ' Ou livré, à ' + e(COMMUNES.slice(0, 3).join(', ')) + (COMMUNES.length > 3 ? ' et alentour' : '') + '.' : ''),
        b: '<div class="boutons"><a class="btn" href="#commander">Je passe commander <span class="fl">→</span></a></div>' }
    ];
    return '<section class="film" data-film style="height:calc(var(--vh) * ' + (plans.length * 100 + 30) + ')"><div class="scene">' +
      plans.map(function (x, i) {
        return '<div class="plan' + (x.d ? ' droite' : '') + '">' + fond(x.k, { tot: i < 2 }) + '<div class="leg"><span class="moment">' + x.m + '</span><h2>' + x.t + '</h2><p>' + x.p + '</p>' + (x.b || '') + (illu(x.k) ? '<span class="illu">' + (perso(x.k) ? '' : 'photo d’illustration') + '</span>' : '') + '</div></div>';
      }).join('') + '<div class="compte">Une journée chez ' + e(nom) + '</div></div></section>';
  }

  function pellicule() {
    var l = photosMois(M0);
    return '<section class="papier bloc"><div class="entete-bloc"><div><span class="sur">En ce moment en vitrine</span><h2 class="titre-l">' + tl(SAISONS[SAISON].nom + ', <span class="it">en vitrine</span>') + '</h2></div>' +
      '<p class="monte">En ' + MOIS_NOMS[M0] + ', selon les arrivages : ' + listeFleurs(ICI_MOIS).replace(/^./, function (c) { return c.toLowerCase(); }) + '. Ce sont les fleurs de saison qui durent le plus longtemps, et qui sentent le meilleur.</p></div>' +
      '<div class="pellicule">' + l.map(function (x) { return '<figure class="monte"><div class="cadre">' + img(x.k, { tailles: '(max-width: 760px) 62vw, 20vw', alt: x.n }) + '</div><figcaption><em>' + x.n + '</em><small>' + x.b + '</small></figcaption></figure>'; }).join('') + '</div>' +
      '<div class="prochaine monte"><div class="gros">' + (PROCHAINES[0] ? PROCHAINES[0].n + ', <span class="it">' + dans(PROCHAINES[0].d) + '</span>' : '') + '</div><a class="lien" href="#saison">Le calendrier des fleurs, mois par mois</a></div>' +
      '<p class="illu" style="margin-top:18px;color:var(--doux)">Photos d’illustration.</p></section>';
  }

  function siennes() {
    if (PERSO.length < 3) return '';
    return '<section class="papier bloc" style="padding-top:0"><div class="entete-bloc"><div><span class="sur">Dans la boutique</span><h2 class="titre-l">' + tl('Les fleurs de <span class="it">' + e(nom) + '</span>') + '</h2></div></div>' +
      '<div class="siennes">' + PERSO.slice(0, 12).map(function (k) { return '<figure class="monte">' + img(k, { tailles: '(max-width: 760px) 50vw, 40vw', petit: !k.g }) + '</figure>'; }).join('') + '</div></section>';
  }

  function sesMots() {
    var k = sienne(true) || tire('boutique', 0) || tire('mains', 1);
    var d = F.description;
    var corps = d ? '<blockquote>« ' + e(d) + ' »</blockquote><p class="signe">' + (qui ? e(qui) + ', ' : '') + e(nom) + '</p>'
      : '<span class="sur" style="text-shadow:var(--ombre-txt);margin-bottom:22px">Le métier</span><blockquote>Des fleurs qui changent avec les semaines, et un bouquet pensé pour la personne qui le reçoit.</blockquote>';
    return '<section class="plein" data-par>' + fond(k) + '<div class="milieu monte">' + corps + '</div></section>';
  }

  function travelling() {
    var r = [
      { k: sienne() || tire('mains', 2), t: 'Les bouquets', p: 'Le bouquet du jour, ou celui que vous imaginez : à emporter, ou livré.', h: 'bouquets' },
      { k: tire('plantes', 0), t: 'Les plantes', p: 'Vertes ou fleuries, pour la maison ou pour offrir, avec les bons conseils.', h: 'bouquets' },
      { k: tire('mariage', 0), t: 'Les mariages', p: 'Le bouquet, les boutonnières, la cérémonie et les tables.', h: 'mariages' },
      { k: phSaison(2), t: 'De saison', p: 'Ce qui arrive en ' + MOIS_NOMS[M0] + ', et le calendrier des fleurs.', h: 'saison' },
      { k: tire('deuil', 0), t: 'Le deuil', p: 'Gerbes, couronnes et compositions, livrées là où il faut.', h: 'deuil' },
      { k: tire('emporte', 1), t: 'Offrir, livrer', p: 'Un mot sur la carte, et le bouquet part chez la personne.', h: 'commander' }
    ];
    return '<section class="travelling" data-trav><div class="scene"><div class="titre-t"><h2 class="titre-l">' + tl('Faites le tour de <span class="it">la boutique</span>') + '</h2><p class="monte">Ce qu’on trouve chez ' + e(nom) + ', rayon par rayon. Chaque rayon a sa page.</p></div>' +
      '<div class="rail">' + r.map(function (x) { return '<a class="rayon" href="#' + x.h + '">' + fond(x.k, { tailles: '(max-width: 860px) 80vw, 42vw' }) + '<div class="r-txt"><h3>' + x.t + '<span class="fl">→</span></h3><p>' + x.p + '</p></div></a>'; }).join('') +
      '</div></div></section>';
  }

  function boutique(k, droite) {
    var semaine = HOR ? '<table class="semaine"><caption>Horaires relevés sur OpenStreetMap, à confirmer.</caption>' + ORDRE.map(function (j) { return '<tr' + (j === MAINT.j ? ' class="auj"' : '') + '><td>' + JOURS[j] + '</td><td>' + texteJour(j) + '</td></tr>'; }).join('') + '</table>'
      : '<p class="livre">' + ici('Ici, vos horaires d’ouverture') + '</p>';
    var adresse = adr ? e(adr) + '<br><span class="it">' + e((F.cp ? F.cp + ' ' : '') + ville) + '</span>' : ici('Ici, votre adresse') + '<br><span class="it">' + e(ville) + '</span>';
    var itin = (F.lat && F.lon) ? '<a class="lien" href="https://www.openstreetmap.org/directions?to=' + F.lat + '%2C' + F.lon + '" target="_blank" rel="noopener">L’itinéraire</a>' : '';
    var livre = COMMUNES.length ? '<p class="livre"><b>Livraison possible</b> à ' + e(COMMUNES.join(', ')) + '.</p>' : '<p class="livre"><b>Livraison :</b> ' + ici('ici, les communes où vous livrez') + '</p>';
    return '<section class="boutique' + (droite ? ' droite' : '') + '" data-par>' + fond(k || tire('devanture', 2), { voile: false }) + '<div class="fiche monte"><span class="sur">La boutique' + (F.creation ? ', depuis ' + e(F.creation) : '') + '</span>' +
      '<p class="adresse">' + adresse + '</p>' + (etat() ? '<p>' + etat() + '</p>' : '') + semaine + livre +
      '<div class="boutons">' + (telLien ? '<a class="btn" href="' + telLien + '">Appeler, ' + e(tel) + '</a>' : '<span class="btn encre">' + ici('Ici, votre téléphone') + '</span>') + itin + '</div>' +
      (illu(k || tire('devanture', 2)) ? '<p class="illu" style="margin:16px 0 0;color:var(--doux)">Photo d’illustration, à remplacer par la vôtre.</p>' : '') + '</div></section>';
  }

  function final(k, titre, texte, boutons) {
    return '<section class="final" data-par>' + fond(k) + '<div class="milieu"><h2 class="titre-l">' + tl(titre) + '</h2><p class="monte">' + texte + '</p><div class="monte">' + (boutons || boutonsContact(true)) + '</div></div></section>';
  }

  function pageAccueil() {
    return herosAccueil() + film() + pellicule() + siennes() + sesMots() + travelling() + boutique(tire('devanture', 2)) +
      final(tire('emporte', 2), 'Je passe <span class="it">commander</span>', 'Dites ce que vous voulez offrir, et à qui : votre demande s’écrit toute seule et part depuis votre téléphone. ' + e(nom) + ' vous répond avec le prix et le jour.');
  }

  /* ---------------- la saison ---------------- */
  function herosSimple(k, sur, titre, sous, extra) {
    return '<section class="heros simple" data-heros>' + fond(k, { tot: true, cls: 'entree-fond' }) + '<div class="contenu photo-txt"><div><span class="sur">' + sur + '</span><h1>' + titre + '</h1>' + (sous || '') + (extra || '') + '</div></div></section>';
  }
  function pageSaison() {
    var regle = MOIS_COURTS.map(function (m, i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (i === M0) + '"' + (i === M0 ? ' class="auj"' : '') + '>' + m + '</button>'; }).join('');
    var soins = [['Recoupez les tiges en biais, deux centimètres, avec un couteau bien propre.', 'Le premier geste, en rentrant'],
      ['Un vase propre, de l’eau fraîche, changée tous les deux jours.', 'Et à chaque fois, on recoupe un peu'],
      ['Loin du radiateur, du plein soleil et de la corbeille de fruits.', 'Les fruits font faner les fleurs plus vite']];
    var fetesH = PROCHAINES.map(function (x) { return '<li class="monte"><div class="jour">' + x.d.getDate() + '<small>' + MOIS_NOMS[x.d.getMonth()] + '</small></div><b>' + x.n + '</b><p>' + cap(dans(x.d)) + '. ' + x.t + '</p></li>'; }).join('');
    return herosSimple(phSaison(3), 'En ' + MOIS_NOMS[M0] + ' ' + AUJ.getFullYear(), SAISONS[SAISON].nom + ',<br><span class="it">en vitrine</span>', '<p class="liste-fleurs">' + cap(listeFleurs(ICI_MOIS)) + '.</p>') +
      '<section class="papier bloc"><div class="mois"><div class="vue" data-vue></div><div><span class="sur" style="color:var(--acc-txt);margin-bottom:14px">Le calendrier des fleurs</span><div class="regle" role="group" aria-label="Choisir un mois">' + regle + '</div>' +
      '<div data-mois></div><div class="fleches"><button type="button" data-pas="-1" aria-label="Mois précédent">←</button><button type="button" data-pas="1" aria-label="Mois suivant">→</button></div></div></div></section>' +
      '<section class="soustitres" data-st style="height:calc(var(--vh) * ' + (soins.length * 90 + 60) + ')"><div class="scene">' + fond(tire('mains', 3)) + '<div class="tete-s"><span class="sur">Une fois à la maison</span><h2>Pour qu’il <span class="it">tienne</span></h2></div>' +
      soins.map(function (s) { return '<p class="st"><em>' + s[0] + '</em><small>' + s[1] + '</small></p>'; }).join('') + '</div></section>' +
      '<section class="papier bloc"><div class="entete-bloc"><div><span class="sur">Les jours où l’on offre des fleurs</span><h2 class="titre-l">' + tl('Les prochaines <span class="it">fêtes</span>') + '</h2></div><p class="monte">Pour ces jours-là, le plus simple est de commander quelques jours avant : le bouquet vous attend.</p></div><ul class="fetes">' + fetesH + '</ul></section>' +
      final(phSaison(4), 'Un bouquet <span class="it">' + SAISONS[SAISON].de + '</span>', 'Dites simplement « de saison » : le bouquet se compose avec ce qui est arrivé le matin même.');
  }
  function moisHTML(m) {
    var l = MOIS[m];
    return '<p class="nom-mois">' + cap(MOIS_NOMS[m]) + '<span class="it">' + (m === M0 ? 'en ce moment' : SAISONS[SAISON_DU_MOIS[m]].nom.toLowerCase()) + '</span></p><ul>' + l.map(function (f) { return '<li><span>' + f[0] + '</span><i>' + f[1] + '</i></li>'; }).join('') + '</ul>';
  }

  /* ---------------- les bouquets ---------------- */
  function pageBouquets() {
    var plans = [
      { k: tire('seaux', 1), s: 'Tous les jours', t: 'Le bouquet <span class="it">du jour</span>', p: 'Composé avec l’arrivage du matin. Vous dites la taille, on choisit les fleurs les plus belles du moment.' },
      { k: sienne() || 'teinte-0' + (1 + GRAINE % 6), s: 'Rien que pour vous', t: 'Le bouquet <span class="it">sur mesure</span>', p: 'Une couleur, une fleur qu’elle aime, un souvenir : dites-le, le bouquet se construit autour.' },
      { k: tire('plantes', 1), s: 'Pour la maison', t: 'Les <span class="it">plantes</span>', p: 'Vertes ou fleuries, pour une pièce sombre ou un rebord de fenêtre. On vous dit comment l’arroser, et où la poser.' },
      { k: tire('emporte', 3), s: 'Pour faire plaisir', t: 'Offrir, <span class="it">livrer</span>', p: 'Le bouquet part avec un mot sur la carte, chez la personne ou à son travail.' + (COMMUNES.length ? ' Livraison à ' + e(COMMUNES.slice(0, 4).join(', ')) + '.' : '') }
    ];
    var dire = [['Pour qui, et pour quoi', 'Un anniversaire, un merci, une naissance, une maison qui s’ouvre.'], ['La couleur', 'Ou ce que la personne aime : on s’en inspire.'], ['La taille', 'Ou votre budget : le bouquet s’y adapte.'],
      ['Pour quand', 'Le jour, à emporter à la boutique ou livré.'], ['Le mot sur la carte', 'Quelques mots, on les écrit pour vous.']];
    return herosSimple(sienne(true) || tire('mains', 1), 'Bouquets et plantes', 'Des bouquets,<br><span class="it">tous les jours</span>', '<p class="qui">Du petit bouquet qu’on emporte au grand bouquet livré : composés devant vous, avec les fleurs du moment.</p>') +
      '<section class="pile" data-pile>' + plans.map(function (x) { return '<div class="plan-p"><div class="dedans">' + fond(x.k) + '<div class="carton monte"><span class="sur">' + x.s + '</span><h2>' + x.t + '</h2><p>' + x.p + '</p><a class="lien" href="#commander">Je passe commander</a>' + (illu(x.k) ? '<span class="illu">photo d’illustration</span>' : '') + '</div></div></div>'; }).join('') + '</section>' +
      '<section class="papier bloc"><div class="dire"><div><span class="sur" style="color:var(--acc-txt);margin-bottom:16px">Pour commander</span><h2 class="titre-l">' + tl('Ce qu’il faut <span class="it">nous dire</span>') + '</h2><p class="monte" style="color:var(--doux);margin-top:20px">Cinq choses, et c’est tout. La page Commander les pose une par une, et écrit le message pour vous.</p><div class="monte"><a class="btn" href="#commander">Je passe commander <span class="fl">→</span></a></div></div>' +
      '<ul>' + dire.map(function (d) { return '<li class="monte"><em>' + d[0] + '</em><span>' + d[1] + '</span></li>'; }).join('') + '</ul></div></section>' +
      final(tire('emporte', 1), 'Un bouquet <span class="it">pour demain ?</span>', 'Commandez la veille : il vous attend à la boutique, ou il part chez la personne.');
  }

  /* ---------------- les mariages ---------------- */
  var MAR = P.mariage || [];
  function pageMariages() {
    var lignes = [['Le bouquet de la mariée', 'Rond, tombant ou champêtre, à vos couleurs, avec les fleurs de la saison du mariage.'], ['Les boutonnières', 'Pour le marié, les témoins, les pères : la même fleur, en petit.'],
      ['La cérémonie', 'L’arche, l’allée, l’autel ou la table de la mairie.'], ['Les tables', 'Des centres de table bas, pour qu’on se voie et qu’on se parle.'],
      ['La voiture', 'Une composition sur le capot ou aux poignées, qui tient la route.'], ['Les cheveux et les poignets', 'Couronnes, peignes fleuris, bracelets pour les demoiselles d’honneur.']];
    // l'ordre des photos suit les lignes quand on les reconnaît
    var ordre = ['mariage-01', 'mariage-07', 'mariage-06', 'mariage-04', 'mariage-05', 'mariage-02', 'mariage-03'].filter(function (k) { return MAR.indexOf(k) >= 0; });
    MAR.forEach(function (k) { if (ordre.indexOf(k) < 0) ordre.push(k); });
    return herosSimple(ordre[2] || ordre[0], 'Mariages', 'Le jour J,<br><span class="it">en fleurs</span>', '<p class="qui">Le bouquet, les boutonnières, la cérémonie et les tables, pensés ensemble, à vos couleurs et à votre saison.</p>') +
      '<section class="prog" data-prog><div class="fonds">' + lignes.map(function (l, i) { return fond(ordre[i % ordre.length], { voile: false, cls: i ? '' : 'on' }); }).join('') + '</div>' +
      '<div class="lignes"><div class="entree monte"><span class="sur">Le programme</span><h2>Ce qu’on fleurit, <span class="it">ce jour-là</span></h2></div>' +
      lignes.map(function (l, i) { return '<div class="ligne-p' + (i ? '' : ' on') + '"><h3>' + l[0] + '</h3><p>' + l[1] + '</p></div>'; }).join('') + '</div></section>' +
      '<section class="papier bloc"><div class="entete-bloc"><div><span class="sur">Comment on travaille</span><h2 class="titre-l">' + tl('Trois rendez-vous, <span class="it">pas plus</span>') + '</h2></div><p class="monte">Le mieux est de nous écrire quelques mois avant, surtout entre mai et septembre.</p></div>' +
      '<div class="facon"><div class="monte"><em>On se rencontre</em><p>Vos couleurs, le lieu, la saison, ce que vous aimez et ce que vous n’aimez pas. Apportez des photos, même de robes ou de nappes.</p></div>' +
      '<div class="monte"><em>On vous propose</em><p>Une liste claire de ce qu’on fleurit, et un devis détaillé. Rien n’est décidé tant que vous ne l’avez pas validé.</p></div>' +
      '<div class="monte"><em>Le jour J</em><p>Le bouquet est prêt le matin, les boutonnières aussi. Pour la salle, on livre et on installe.</p></div></div></section>' +
      final(ordre[0], 'Parlons de <span class="it">votre mariage</span>', 'La date, le lieu, vos couleurs : écrivez-nous, on vous propose un rendez-vous.', '<div class="boutons"><a class="btn" href="#commander" data-occ="mariage">Prendre rendez-vous <span class="fl">→</span></a>' + (telLien ? '<a class="btn clair" href="' + telLien + '">Appeler, ' + e(tel) + '</a>' : '') + '</div>');
  }

  /* ---------------- le deuil : calme ---------------- */
  function pageDeuil() {
    var k = tire('deuil', 1) || tire('deuil', 0);
    return '<section class="deuil-g"><div class="photo">' + fond(k, { voile: false, tot: true, cls: 'entree-fond' }) + '</div><div class="texte"><span class="sur">Deuil</span><h1>Quand les mots <span class="it">manquent</span></h1>' +
      '<p class="chapo">Des fleurs pour dire au revoir, et pour entourer ceux qui restent. On vous écoute, on vous conseille, et on s’occupe de tout, avec délicatesse.</p>' +
      '<h3>Les compositions</h3><ul class="compos"><li><span>La gerbe</span><i>posée sur le cercueil ou à côté</i></li><li><span>La couronne</span><i>de la famille, des amis, des collègues</i></li><li><span>Le coussin et le cœur</span><i>pour les plus proches</i></li><li><span>Le bouquet de deuil</span><i>à déposer, ou à garder</i></li><li><span>La plante</span><i>pour la maison, ou pour la tombe</i></li></ul>' +
      '<h3>La livraison</h3><p>Au funérarium, à l’église, au cimetière ou chez la famille, avec votre mot sur le ruban ou sur la carte. Pour la Toussaint, les chrysanthèmes et les compositions arrivent dès la mi-octobre.</p>' +
      '<div class="appel"><span class="sur">Le plus simple, c’est d’appeler</span>' + (telLien ? '<a class="num" href="' + telLien + '">' + e(tel) + '</a>' : '<p class="num">' + ici('Ici, votre téléphone') + '</p>') +
      '<div class="boutons"><a class="btn encre" href="#commander" data-occ="deuil">Écrire, plutôt</a></div></div>' + (illu(k) ? '<p class="note">Photo d’illustration.</p>' : '') + '</div></section>';
  }

  /* ---------------- commander : la carte qui accompagne le bouquet ---------------- */
  var OCC = [['offrir', 'Pour offrir', 'pour offrir'], ['anniv', 'Un anniversaire', 'pour un anniversaire'], ['merci', 'Pour dire merci', 'pour dire merci'], ['naissance', 'Une naissance', 'pour une naissance'],
    ['maison', 'Pour la maison', 'pour la maison'], ['mariage', 'Un mariage', 'pour un mariage'], ['deuil', 'Un deuil', 'pour un deuil']];
  var TEINTES = [['saison', 'De saison', phSaison(5), 'avec les fleurs de saison'], ['poudre', 'Poudré', 'teinte-01', 'dans les tons poudrés'], ['blanc', 'Blanc', 'teinte-02', 'dans les blancs'],
    ['vif', 'Vif et gai', 'teinte-03', 'aux couleurs vives'], ['rouge', 'Rouge', 'teinte-04', 'dans les rouges'], ['jaune', 'Jaune', 'teinte-05', 'dans les jaunes'],
    ['violet', 'Violet', 'teinte-06', 'dans les violets'], ['seche', 'Séché', 'teinte-07', 'en fleurs séchées']].filter(function (t) { return t[2]; });
  var TAILLES = [['petit', 'Petit'], ['moyen', 'Moyen'], ['genereux', 'Généreux']];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var demain = new Date(jour0); demain.setDate(demain.getDate() + 1);
  var S = { occ: 'offrir', teinte: 'saison', taille: 'moyen', quand: iso(demain), mode: 'retrait', commune: '', carte: '', prenom: '' };
  function pageCommander() {
    var occ = OCC.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === S.occ) + '">' + o[1] + '</button>'; }).join('');
    var te = TEINTES.map(function (t) { return '<button type="button" data-v="' + t[0] + '" aria-pressed="' + (t[0] === S.teinte) + '"><i>' + img(t[2], { petit: true, alt: '', tailles: '40px' }) + '</i>' + t[1] + '</button>'; }).join('');
    var ta = TAILLES.map(function (t) { return '<button type="button" data-v="' + t[0] + '" aria-pressed="' + (t[0] === S.taille) + '">' + t[1] + '</button>'; }).join('');
    return '<section class="compo" data-compo><div class="fonds">' + TEINTES.map(function (t, i) { return '<div class="fond' + (i ? '' : ' on') + '" data-t="' + t[0] + '">' + img(t[2], { tot: i === 0 }) + '</div>'; }).join('') + '<span class="illu">photo d’illustration, le fond suit la teinte choisie</span></div>' +
      '<div class="grille"><div class="panneau"><span class="sur">Commander</span><h1>Je passe <span class="it">commander</span></h1><p>Quelques choix, un mot pour la carte : votre demande s’écrit toute seule. Elle part depuis votre téléphone, ' + e(nom) + ' vous répond avec le prix et le jour.</p>' +
      '<fieldset class="q"><legend>C’est pour</legend><div class="puces" data-q="occ">' + occ + '</div></fieldset>' +
      '<fieldset class="q" data-sauf-rdv><legend>Dans quelles couleurs</legend><div class="teintes" data-q="teinte">' + te + '</div></fieldset>' +
      '<fieldset class="q" data-sauf-rdv><legend>Quelle taille</legend><div class="puces" data-q="taille">' + ta + '</div></fieldset>' +
      '<div class="q deux"><label><span class="it" style="font-size:1.4rem;display:block;margin-bottom:6px" data-l-quand>Pour quand</span><input class="champ" type="date" data-c="quand" value="' + S.quand + '" min="' + iso(jour0) + '"></label>' +
      '<fieldset class="q" style="margin:0" data-sauf-rdv><legend>Comment</legend><div class="puces" data-q="mode"><button type="button" data-v="retrait" aria-pressed="true">À la boutique</button><button type="button" data-v="livraison" aria-pressed="false">Livré</button></div></fieldset></div>' +
      '<label class="q" data-livraison hidden><span class="it" style="font-size:1.4rem;display:block;margin-bottom:6px">Livré où</span><input class="champ" type="text" data-c="commune" placeholder="' + e(COMMUNES[0] ? 'Par exemple, ' + COMMUNES[0] : 'La ville, la rue') + '" autocomplete="address-level2"></label>' +
      '<label class="q" data-sauf-rdv><span class="it" style="font-size:1.4rem;display:block;margin-bottom:6px">Le mot sur la carte</span><textarea class="champ" data-c="carte" maxlength="200" placeholder="Joyeux anniversaire, maman."></textarea></label>' +
      '<label class="q"><span class="it" style="font-size:1.4rem;display:block;margin-bottom:6px">Votre prénom</span><input class="champ" type="text" data-c="prenom" autocomplete="given-name"></label>' +
      '<div class="message" aria-live="polite"><span class="sur">Votre message</span><div data-msg></div></div><div class="envoi"><div class="boutons" data-envoi></div>' +
      '<p class="note">Le message s’ouvre sur votre téléphone, déjà écrit : vous le relisez, et vous l’envoyez si vous voulez. Rien ne part tout seul, rien n’est payé en ligne.</p></div></div>' +
      '<aside class="carte-bq" aria-hidden="true"><span class="pour" data-pour></span><p class="mot-carte" data-carte></p><p class="de" data-de></p><p class="resume" data-resume></p></aside></div></section>' +
      boutique(tire('devanture', 3), true);
  }
  function trouve(l, v) { for (var i = 0; i < l.length; i++) if (l[i][0] === v) return l[i]; return l[0]; }
  function dateJolie(v) { if (!v) return ''; var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return JOURS[d.getDay()].toLowerCase() + ' ' + d.getDate() + ' ' + MOIS_NOMS[d.getMonth()]; }
  function message() {
    var o = trouve(OCC, S.occ), t = trouve(TEINTES, S.teinte), d = dateJolie(S.quand);
    var l = ['Bonjour ' + nom + ','];
    if (S.occ === 'mariage') {
      l.push('Je prépare mon mariage' + (d ? ', le ' + d : '') + '. Pourrions-nous prendre rendez-vous pour parler des fleurs ?');
    } else if (S.occ === 'deuil') {
      l.push('Je voudrais une composition pour des obsèques' + (d ? ', pour le ' + d : '') + (S.mode === 'livraison' ? ', livrée' + (S.commune ? ' à ' + S.commune : '') : '') + '.');
      if (S.carte) l.push('Le mot sur le ruban ou la carte : « ' + S.carte + ' »');
      l.push('Pouvez-vous me rappeler pour en parler ?');
    } else {
      l.push('Je voudrais un bouquet ' + trouve(TAILLES, S.taille)[1].toLowerCase() + ', ' + t[3] + ', ' + o[2] + (d ? ', pour le ' + d : '') + '.');
      l.push(S.mode === 'livraison' ? 'À livrer' + (S.commune ? ' à ' + S.commune : '') + '.' : 'Je passe le chercher à la boutique.');
      if (S.carte) l.push('Le mot sur la carte : « ' + S.carte + ' »');
      l.push('Pouvez-vous me dire si c’est possible, et à quel prix ?');
    }
    l.push('Merci' + (S.prenom ? ', ' + S.prenom : '') + '.');
    return l.join('\n');
  }
  function majCompo() {
    var c = $('[data-compo]'); if (!c) return;
    var rdv = S.occ === 'mariage';
    $$('[data-sauf-rdv]', c).forEach(function (x) { x.hidden = rdv; });
    $('[data-livraison]', c).hidden = rdv || S.mode !== 'livraison';
    $('[data-l-quand]', c).textContent = rdv ? 'La date du mariage' : 'Pour quand';
    $$('.fonds .fond', c).forEach(function (f) { f.classList.toggle('on', f.getAttribute('data-t') === (rdv ? 'blanc' : S.teinte)); });
    var m = message();
    $('[data-msg]', c).textContent = m;
    var o = trouve(OCC, S.occ), t = trouve(TEINTES, S.teinte);
    $('[data-pour]', c).textContent = rdv ? 'Notre mariage' : o[1];
    $('[data-carte]', c).textContent = S.carte || (rdv ? 'Nos couleurs, notre saison, nos idées.' : 'Votre mot, ici.');
    $('[data-de]', c).textContent = S.prenom ? 'de ' + S.prenom : '';
    $('[data-resume]', c).textContent = rdv ? 'Demande de rendez-vous' + (S.quand ? ', mariage le ' + dateJolie(S.quand) : '') : 'Bouquet ' + trouve(TAILLES, S.taille)[1].toLowerCase() + ', ' + t[1].toLowerCase() + (S.quand ? ', ' + (S.mode === 'livraison' ? 'livré le ' : 'à la boutique le ') + dateJolie(S.quand) : '');
    var b = '';
    if (F.sms) b += '<a class="btn" href="sms:' + F.sms + '?&body=' + encodeURIComponent(m) + '">Envoyer par SMS</a>';
    if (F.mail) b += '<a class="btn ' + (F.sms ? 'encre' : '') + '" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent(rdv ? 'Notre mariage' : 'Une commande de fleurs') + '&body=' + encodeURIComponent(m) + '">Envoyer par mail</a>';
    if (!b && telLien) b = '<a class="btn" href="' + telLien + '">Appeler, ' + e(tel) + '</a>';
    if (!b) b = '<span class="btn encre">' + ici('Ici, votre téléphone ou votre mail') + '</span>';
    $('[data-envoi]', c).innerHTML = b;
    var carte = $('.carte-bq', c); carte.classList.add('bouge'); clearTimeout(majCompo.t); majCompo.t = setTimeout(function () { carte.classList.remove('bouge'); }, 380);
  }
  function brancherCompo() {
    var c = $('[data-compo]'); if (!c) return;
    $$('[data-q]', c).forEach(function (g) {
      g.addEventListener('click', function (ev) {
        var b = ev.target.closest('button[data-v]'); if (!b) return;
        S[g.getAttribute('data-q')] = b.getAttribute('data-v');
        $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        majCompo();
      });
    });
    $$('[data-c]', c).forEach(function (x) { x.addEventListener('input', function () { S[x.getAttribute('data-c')] = x.value.trim(); majCompo(); }); });
    majCompo();
  }
  function choisirOcc(v) {
    var g = $('[data-q="occ"]'); if (!g) return;
    S.occ = v; $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === v)); }); majCompo();
  }

  /* ---------------- le pied de page ---------------- */
  function pied() {
    var possibles = ['Les ateliers floraux', 'L’abonnement de fleurs pour les entreprises', 'La boutique en ligne', 'La Toussaint', 'La fête des mères', 'Les plantes, une par une'];
    return '<footer class="pied"><div class="grand"><div><p class="nom-pied">' + e(nom) + '</p><p>' + e(metier) + ' ' + e(aVille) + (adr ? ', ' + e(adr) : '') + '.<br>' + (tel ? '<a href="' + telLien + '">' + e(tel) + '</a>' : ici('Ici, votre téléphone')) +
      (F.mail ? '<br><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') + '</p>' + (F.facebook ? '<p><a class="lien" href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' + (F.instagram ? ' &nbsp; <a class="lien" href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') + '</p>' : '') + '</div>' +
      '<div><h4>Les pages</h4><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
      '<div class="possibles"><h4>Et autant qu’on veut</h4><p style="color:var(--doux);margin-bottom:10px">Le site peut avoir toutes les pages que vous voulez, par exemple :</p><ul>' + possibles.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="bas"><p class="credits">Photos d’illustration (Pexels), à remplacer par les vôtres : ' + e((F.credits || []).join(', ')) + '.</p>' + KZ +
      '<p class="plait">Aperçu préparé pour ' + e(nom) + '. Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ---------------- le volet Bonjour ---------------- */
  function bonjour() {
    var salut = 'Bonjour' + (qui ? ' ' + qui : '') + ',';
    var lettres = salut.split('').map(function (c, i) { return c === ' ' ? ' ' : '<span style="animation-delay:' + (0.1 + i * 0.035).toFixed(3) + 's">' + e(c) + '</span>'; }).join('');
    return '<div class="bonjour" aria-hidden="true">' + fond(K_HEROS, { voile: false, tot: true }) + '<div class="verre"></div><div class="reflet"></div><div class="txt"><p class="salut">' + lettres + '</p>' +
      '<p class="nomv vitro" data-nom-bj>' + e(nom) + '</p><span class="sur quoi">' + e(metier) + ' ' + e(aVille) + '</span></div></div>';
  }

  /* ---------------- on écrit la page ---------------- */
  var CORPS = { accueil: pageAccueil, saison: pageSaison, bouquets: pageBouquets, mariages: pageMariages, deuil: pageDeuil, commander: pageCommander };
  var html = bonjour() + tete() + menu() + '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" id="page-' + p[0] + '" data-page="' + p[0] + '">' + CORPS[p[0]]() + '</div>'; }).join('') + '</main>' + pied() +
    '<div class="voile" aria-hidden="true"><p class="t"></p></div>';
  document.body.insertAdjacentHTML('afterbegin', html);

  /* ---------------- le nom : coupé entre les mots, à la plus grande taille qui tient ---------------- */
  // les largeurs se mesurent dans l'élément lui-même (police, graisse, espacement des lettres compris), une seule fois par taille d'écran
  function decoupes(n, k) { // toutes les façons de couper n mots en k lignes
    if (k === 1) return [[n]];
    var r = []; for (var i = 1; i <= n - k + 1; i++) decoupes(n - i, k - 1).forEach(function (d) { r.push([i].concat(d)); }); return r;
  }
  function ajusterNom(el, maxL, maxH, maxPx, italDerniere) {
    if (!el) return;
    var mots = MOTS_NOM, n = mots.length, cache = {}, mieux = null;
    el.style.fontSize = '100px';
    function larg(txt, ital) {
      var c = (ital ? 'i' : 'd') + txt; if (cache[c] != null) return cache[c];
      el.innerHTML = ital ? '<span class="ligne">x</span><span class="ligne"><span style="display:inline-block">' + e(txt) + '</span></span>' : '<span class="ligne"><span style="display:inline-block">' + e(txt) + '</span></span>';
      return (cache[c] = el.lastChild.firstChild.offsetWidth);
    }
    for (var k = 1; k <= Math.min(4, n); k++) {
      decoupes(n, k).forEach(function (d) {
        var lignes = [], i = 0; d.forEach(function (c) { lignes.push(mots.slice(i, i + c).join(' ')); i += c; });
        var ws = lignes.map(function (l, j) { return larg(l, italDerniere && k > 1 && j === lignes.length - 1); });
        var w = Math.max.apply(null, ws), court = Math.min.apply(null, ws);
        var taille = Math.min(maxL / (w / 100) * 0.94, maxH / (k * 0.98), maxPx);
        // une ligne d'un seul petit mot ou des lignes très inégales font moins vitrine : on les pénalise
        var equilibre = k > 1 ? 0.8 + 0.2 * Math.min(1, court / w * 1.6) : 1;
        var note = taille * equilibre * (k === 2 ? 1.06 : 1) * (k >= 3 ? 0.93 : 1);
        if (!mieux || note > mieux.note) mieux = { note: note, t: taille, l: lignes };
      });
    }
    // les polices à taille optique (Fraunces) s'élargissent en petit : on vérifie à la taille finale et on resserre
    var t = Math.floor(mieux.t);
    el.innerHTML = mieux.l.map(function (l) { return '<span class="ligne"><span style="display:inline-block">' + e(l) + '</span></span>'; }).join('');
    for (var essai = 0; essai < 4; essai++) {
      el.style.fontSize = t + 'px';
      var w = 0; Array.prototype.forEach.call(el.querySelectorAll('.ligne > span'), function (x) { w = Math.max(w, x.offsetWidth); });
      if (w <= maxL) break;
      t = Math.floor(t * maxL / w * 0.99);
    }
    el.innerHTML = mieux.l.map(function (l) { return '<span class="ligne">' + e(l) + '</span>'; }).join('');
  }
  function ajusterNoms() {
    var W = window.innerWidth, V = window.innerHeight, tel = W < 760;
    var h = $('#page-accueil .nomh');
    if (h) {
      var box = h.parentElement.offsetWidth || W * 0.6;
      if (DISPO === 'a') ajusterNom(h, W < 980 ? box : Math.min(box, W * 0.62), W < 980 ? V * 0.25 : V * 0.34, tel ? 120 : 210, true);
      else if (DISPO === 'b') ajusterNom(h, Math.min(W * 0.86, 1300), tel ? V * 0.26 : V * 0.3, tel ? 110 : 200, false);
      else ajusterNom(h, tel ? W - 40 : W * 0.56, tel ? V * 0.13 : V * 0.17, tel ? 80 : 150, true);
    }
    var arc = $('#page-accueil .arc text');
    if (arc) {
      var p = $('#arc-nom'), L = p.getTotalLength();
      arc.setAttribute('font-size', 150);
      var l = arc.getComputedTextLength();
      arc.setAttribute('font-size', Math.min(210, Math.floor(150 * (L * 0.88) / l)));
      // le cadre du dessin colle aux lettres : pas de grand vide sous un nom court
      try { var bb = arc.getBBox(); arc.ownerSVGElement.setAttribute('viewBox', '0 ' + Math.floor(bb.y - 12) + ' 1000 ' + Math.ceil(bb.height + 28)); } catch (x) {}
    }
    var bj = $('[data-nom-bj]');
    if (bj) ajusterNom(bj, Math.min(W * 0.88, 1400), tel ? V * 0.24 : V * 0.3, tel ? 96 : 170, false);
  }

  /* ---------------- le défilement : doux, et tout ce qui en dépend ---------------- */
  var lenis = null;
  if (window.Lenis && !calme) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.95 });
  }
  var VH = window.innerHeight, VW = window.innerWidth;
  function poserVh() { VH = window.innerHeight; VW = window.innerWidth; document.documentElement.style.setProperty('--vh', (VH / 100) + 'px'); }
  poserVh();
  var tete_ = $('#tete');
  var M = {}; // les mesures de la page active, prises hors du défilement
  var courante = null;
  function haut(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function mesurer() {
    M = { film: null, trav: null, pile: [], prog: null, st: null, par: [], c: null };
    var pg = courante && $('#page-' + courante); if (!pg) return;
    var f = $('[data-film]', pg);
    if (f) M.film = { top: haut(f), plans: $$('.plan', f).map(function (p) { return { el: p, img: $('.fond > img', p), leg: p, vu: null, s: '' }; }) };
    var t = $('[data-trav]', pg);
    if (t && VW > 860) { var rail = $('.rail', t); M.trav = { top: haut(t), rail: rail, max: Math.max(0, rail.scrollWidth - VW), x: -1 }; t.style.height = (VH + M.trav.max) + 'px'; }
    else if (t) t.style.height = '';
    $$('[data-pile] .plan-p', pg).forEach(function (p) { M.pile.push({ top: haut(p), d: $('.dedans', p), s: -1 }); });
    var pr = $('[data-prog]', pg);
    if (pr) M.prog = { lignes: $$('.ligne-p', pr).map(function (l) { return { el: l, c: haut(l) + l.offsetHeight / 2 }; }), fonds: $$('.fonds .fond', pr), on: 0 };
    var st = $('[data-st]', pg);
    if (st) M.st = { top: haut(st), h: st.offsetHeight, l: $$('.st', st), img: $('.fond > img', st), on: -1 };
    $$('[data-par]', pg).forEach(function (s) { var i = $('.fond > img', s); if (i && !$('.fond', s).classList.contains('petite')) M.par.push({ top: haut(s), h: s.offsetHeight, img: i, v: null }); });
    var hc = $('.heros-c', pg);
    if (hc) M.c = { top: haut(hc), h: hc.offsetHeight, bande: $('.bande', hc), cont: $('.contenu', hc), hautc: $('.haut-c', hc), cine: $('.cine-txt', hc), p: -1 };
  }
  var dernierY = -1, seuilTete = 0;
  function auDefilement(y, force) {
    if (!force && y === dernierY) return;
    dernierY = y;
    // l'entête passe sur papier quand on quitte la grande photo
    var pleine = courante === 'commander' || courante === 'deuil' || y > seuilTete;
    if (tete_.classList.contains('pleine') !== pleine) tete_.classList.toggle('pleine', pleine);
    // cinémascope : le cadre s'ouvre
    if (M.c) {
      var p = borne((y - M.c.top) / Math.max(1, M.c.h - VH), 0, 1), pp = Math.round(p * 1000) / 1000;
      if (pp !== M.c.p) {
        M.c.p = pp;
        var tel = VW < 760, t = tel ? 13 : 15, b = tel ? 40 : 33, cote = tel ? 14 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--marge')) || 60;
        var q = doux(p * 1.15);
        M.c.bande.style.clipPath = 'inset(' + (t * (1 - q)).toFixed(2) + '% ' + (cote * (1 - q)).toFixed(1) + 'px ' + (b * (1 - q)).toFixed(2) + '% ' + (cote * (1 - q)).toFixed(1) + 'px)';
        var o = (1 - doux(p * 2.4)).toFixed(3);
        M.c.cont.style.opacity = o; M.c.hautc.style.opacity = o; M.c.cine.style.opacity = o;
        M.c.cont.style.transform = 'translateY(' + (p * 60).toFixed(1) + 'px)';
      }
    }
    // le film : fondus enchaînés, recadrages lents
    if (M.film) {
      var pr = (y - M.film.top) / VH, n = M.film.plans.length;
      M.film.plans.forEach(function (pl, i) {
        var tt = pr - i;
        if (tt < -1.4 || tt > 1.6) { if (pl.vu !== false && i) { pl.el.style.opacity = tt > 0 ? 1 : 0; } if (pl.vu) { pl.el.classList.remove('vu'); pl.vu = false; } return; }
        var op = i === 0 ? 1 : doux((tt + 0.55) / 0.45);
        pl.el.style.opacity = op.toFixed(3);
        var z = 1.16 - 0.12 * borne((tt + 1) / 2.4, 0, 1), dx = (i % 2 ? -1 : 1) * borne(tt, -1, 1.4) * 1.6;
        var s = 'scale(' + z.toFixed(4) + ') translate3d(' + dx.toFixed(2) + '%,0,0)';
        if (pl.img && s !== pl.s) { pl.img.style.transform = s; pl.s = s; }
        var vu = tt > -0.25 && (tt < 0.72 || i === n - 1);
        if (vu !== pl.vu) { pl.el.classList.toggle('vu', vu); pl.vu = vu; }
      });
    }
    // le travelling des rayons
    if (M.trav) {
      var x = Math.round(borne((y - M.trav.top) / Math.max(1, M.trav.max), 0, 1) * M.trav.max);
      if (x !== M.trav.x) { M.trav.rail.style.transform = 'translate3d(' + (-x) + 'px,0,0)'; M.trav.x = x; }
    }
    // les plans qui se posent l'un sur l'autre
    for (var i = 0; i < M.pile.length - 1; i++) {
      var a = M.pile[i], suiv = M.pile[i + 1], q2 = borne((y + VH - suiv.top) / VH, 0, 1), sc = Math.round(q2 * 200) / 200;
      if (sc !== a.s) { a.d.style.transform = 'scale(' + (1 - 0.07 * sc).toFixed(4) + ') translateY(' + (-sc * 3).toFixed(2) + '%)'; a.d.style.opacity = (1 - 0.35 * sc).toFixed(3); a.s = sc; }
    }
    // le programme du mariage : la ligne au milieu de l'écran choisit la photo
    if (M.prog) {
      var mil = y + VH * 0.55, best = 0, dist = 1e9;
      M.prog.lignes.forEach(function (l, j) { var dd = Math.abs(l.c - mil); if (dd < dist) { dist = dd; best = j; } });
      if (best !== M.prog.on) {
        M.prog.lignes[M.prog.on].el.classList.remove('on'); M.prog.lignes[best].el.classList.add('on');
        M.prog.fonds[M.prog.on % M.prog.fonds.length].classList.remove('on'); M.prog.fonds[best % M.prog.fonds.length].classList.add('on');
        M.prog.on = best;
      }
    }
    // les sous-titres
    if (M.st) {
      var r = (y - M.st.top) / VH, k2 = r < -0.4 ? -1 : borne(Math.floor((r + 0.25) / 0.9), 0, M.st.l.length - 1);
      if (k2 !== M.st.on) { M.st.l.forEach(function (l, j) { l.classList.toggle('on', j === k2); }); M.st.on = k2; }
      if (M.st.img) M.st.img.style.transform = 'scale(' + (1.12 - 0.08 * borne(r / 3, 0, 1)).toFixed(4) + ')';
    }
    // les grandes photos glissent doucement dans leur cadre
    M.par.forEach(function (o) {
      if (y + VH < o.top - 50 || y > o.top + o.h + 50) return;
      var r2 = (y + VH - o.top) / (VH + o.h), v = ((r2 - 0.5) * -7).toFixed(2);
      if (v !== o.v) { o.img.style.transform = 'scale(1.14) translate3d(0,' + v + '%,0)'; o.v = v; }
    });
  }
  function boucle(t) { if (lenis) lenis.raf(t); auDefilement(window.scrollY); requestAnimationFrame(boucle); }

  /* ---------------- les apparitions ---------------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function observer(pg) { $$('.monte:not(.vu), .titre-l:not(.vu)', pg).forEach(function (x) { if (io && !calme) io.observe(x); else x.classList.add('vu'); }); }

  /* ---------------- passer d'une page à l'autre ---------------- */
  var voile = $('.voile');
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function montrer(id) {
    courante = id;
    $$('.page').forEach(function (p) { var on = p.getAttribute('data-page') === id; p.classList.toggle('active', on); p.classList.remove('arrive'); });
    var pg = $('#page-' + id);
    void pg.offsetWidth; pg.classList.add('arrive');
    $$('.nav a, .menu nav a').forEach(function (a) { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var titre = PAGES[IDS.indexOf(id)];
    document.title = (id === 'accueil' ? '' : titre[1] + ', ') + (F.titre || nom);
    enHaut();
    seuilTete = (id === 'accueil' && DISPO === 'c') ? VH * 0.22 : VH * 0.72;
    if (id === 'accueil') ajusterNoms();
    mesurer(); dernierY = -1; auDefilement(window.scrollY, true);
    observer(pg);
    if (id === 'accueil' && DISPO === 'b') { var v = $('#page-accueil .vitro'); if (v) { v.classList.remove('passe'); void v.offsetWidth; v.classList.add('passe'); } }
    setTimeout(mesurer, 600);
  }
  var enCours = false;
  function aller(id, avecVoile) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (!avecVoile || calme || enCours) { montrer(id); return; }
    enCours = true;
    $('.t', voile).innerHTML = PAGES[IDS.indexOf(id)][2];
    voile.classList.remove('sort'); voile.classList.add('entre');
    if (lenis) lenis.stop();
    setTimeout(function () {
      montrer(id);
      voile.classList.remove('entre'); voile.classList.add('sort');
      if (lenis) lenis.start();
      setTimeout(function () { voile.classList.remove('sort'); enCours = false; }, 800);
    }, 560);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1); if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    var occ = a.getAttribute('data-occ');
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id, true);
    if (occ) setTimeout(function () { choisirOcc(occ); }, 600);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  /* le menu du téléphone */
  var menuEl = $('#menu'), burger = $('.burger');
  function fermerMenu() { if (!menuEl.classList.contains('ouvert')) return; menuEl.classList.remove('ouvert'); menuEl.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menuEl.classList.add('ouvert'); menuEl.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { $('.fermer', menuEl).focus(); }, 300); });
  $('.fermer', menuEl).addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* le calendrier des fleurs */
  (function () {
    var vue = $('[data-vue]'), zone = $('[data-mois]'); if (!vue) return;
    var m = M0, imgs = {};
    function montre(n) {
      m = (n + 12) % 12;
      $$('.regle button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-m') === m)); });
      zone.innerHTML = moisHTML(m);
      var k = photosMois(m)[0].k;
      if (!imgs[k]) { vue.insertAdjacentHTML('beforeend', img(k, { tailles: '(max-width: 860px) 100vw, 50vw', alt: photosMois(m)[0].n })); imgs[k] = vue.lastChild; }
      $$('img', vue).forEach(function (i) { i.classList.toggle('on', i === imgs[k]); });
      if (!$('.illu', vue)) vue.insertAdjacentHTML('beforeend', '<span class="illu">photo d’illustration</span>');
      var b = $('.regle button[data-m="' + m + '"]'); if (b && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2;
    }
    $('.regle').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-m]'); if (b) montre(+b.getAttribute('data-m')); });
    $$('.fleches button').forEach(function (b) { b.addEventListener('click', function () { montre(m + (+b.getAttribute('data-pas'))); }); });
    montre(M0);
  })();

  brancherCompo();

  /* ---------------- départ ---------------- */
  var depart = location.hash.slice(1);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  requestAnimationFrame(boucle);
  // les polices du nom ne se chargent qu'à leur premier usage : on les demande tout de suite, et on recale le nom quand elles arrivent
  function recaler() { if (courante === 'accueil') ajusterNoms(); mesurer(); dernierY = -1; }
  if (document.fonts && document.fonts.load) {
    var cs = getComputedStyle(H), ft = cs.getPropertyValue('--f-titre').trim(), fi = cs.getPropertyValue('--f-ital').trim();
    var wt = cs.getPropertyValue('--w-titre').trim() || '400', wi = cs.getPropertyValue('--w-ital').trim() || '400';
    Promise.all([document.fonts.load(wt + ' 100px ' + ft, nom), document.fonts.load('italic ' + wi + ' 100px ' + fi, nom)]).then(recaler, recaler);
    document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', recaler);
  }
  var tRes;
  window.addEventListener('resize', function () {
    clearTimeout(tRes);
    tRes = setTimeout(function () { var w = window.innerWidth; if (w === VW && Math.abs(window.innerHeight - VH) < 120) return; poserVh(); seuilTete = (courante === 'accueil' && DISPO === 'c') ? VH * 0.22 : VH * 0.72; if (courante === 'accueil') ajusterNoms(); mesurer(); dernierY = -1; }, 180);
  });
  window.addEventListener('load', function () { mesurer(); dernierY = -1; });

  // le volet Bonjour : on regarde la vitrine, le nom s'écrit sur la vitre, puis on entre
  var bj = $('.bonjour');
  if (H.classList.contains('bonjour-actif') && bj) {
    if (lenis) lenis.stop();
    setTimeout(function () {
      bj.classList.add('part');
      if (lenis) lenis.start();
      var v = $('#page-accueil .vitro'); if (v && courante === 'accueil') { v.classList.remove('passe'); void v.offsetWidth; v.classList.add('passe'); }
      setTimeout(function () { bj.parentNode && bj.parentNode.removeChild(bj); H.classList.remove('bonjour-actif'); }, 1100);
    }, calme ? 400 : 2900);
  } else if (bj) bj.parentNode.removeChild(bj);
})();
