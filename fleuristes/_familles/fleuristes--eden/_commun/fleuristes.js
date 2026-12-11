/* Famille « fleuristes, DA Eden » (01/12/2026). Un seul script pour toutes les maquettes : il écrit la page à partir de
   window.FICHE (les données du fleuriste, écrites par _outils/generer.py dans index.html), puis l'anime.
   Script classique (pas de module) : la page s'ouvre aussi depuis le disque. Le dessin des fleurs est dans fleurs.js.
   L'âme d'Eden Fleurs : le nom en très gros, un jardin dessiné qui pousse, se couche sous la main et où l'on plante une
   fleur d'un toucher, des papillons, une tige qui pousse en lisant, un massif fleuri entre chaque rubrique.
   Le réglage « mouvements réduits » n'est JAMAIS lu : tout bouge toujours. ?calme=1 adoucit, ?sansbonjour saute l'ouverture,
   ?date=AAAA-MM-JJ essaie un autre jour (fleurs du mois, fêtes), ?palette= ?polices= ?dispo= forcent un tirage.
   Rien n'est inventé sur le fleuriste : ce qu'on ignore est un emplacement en pointillés. */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {}, Q = location.search, E = window.FLORE;
  var calme = E.calme;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/&#39;/g, '’').replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  var borne = E.borne, lisse = E.lisse, sortie = E.sortie, rebond = E.rebond;
  function fond(el) { return getComputedStyle(el).backgroundColor; }
  function heure(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  var EX = '<span class="ex" title="à remplir avec vos mots">..................</span>';
  function ici(t) { return '<span class="ici">' + t + '</span>'; }

  /* ---------------- les forcages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, PERSO = (F.photos || []).slice(), ALT = {
    boutique: 'Des fleurs devant une boutique de fleuriste', mains: 'Des mains qui composent un bouquet', bouquet: 'Un bouquet de fleurs de saison',
    mariage: 'Des fleurs de mariage', deuil: 'Des fleurs blanches', plantes: 'Des plantes en pot', offrir: 'Un bouquet que l’on offre', entreprise: 'Des fleurs dans un lieu de travail' };
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    if (typeof k === 'object') return '<img src="' + e(k.f) + '.webp" srcset="' + e(k.f) + '-800.webp 800w, ' + e(k.f) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') + '" alt="' + e(alt || ('Une photo de ' + (F.nom || 'la boutique'))) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' +
      (tailles || '(max-width: 900px) 100vw, 50vw') + '" alt="' + e(alt || ALT[k.replace(/-\d+$/, '')] || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  // une photo du fleuriste d'abord, sinon une photo d'illustration
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function cadre(k, cls, alt, tailles) {
    var perso = typeof k === 'object';
    return '<figure class="cadre ' + (cls || '') + (perso ? ' perso' : '') + '" data-glisse>' + img(k, alt, tailles) + (perso ? '' : '<figcaption class="illu">Photo d’illustration</figcaption>') + '</figure>';
  }
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = function (cls) { return '<a class="' + cls + '" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>'; };

  /* ---------------- les mots du fleuriste ---------------- */
  var nom = F.nom || 'Votre boutique', ville = F.ville || '', qui = F.prenom || '', fem = F.sexe === 'F';
  var aVille = /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var adr = F.adresse || '';
  var tel = F.tel || '', telLien = tel ? 'href="tel:' + e(F.telLien) + '"' : 'href="#commander"';
  var mobile = F.sms || '';
  var chez = qui ? 'Chez ' + qui : nom;
  var ou = adr ? (/^\d/.test(adr) ? 'au ' + adr : adr.charAt(0).toLowerCase() + adr.slice(1)) + ', ' + aVille : aVille;
  var HOR = F.horaires || null;

  /* ---------------- la date (réelle, ou ?date= pour essayer) ---------------- */
  function aujourdhui() {
    var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], 11, 0);
    return new Date();
  }
  var AUJ = aujourdhui();
  function maintenant() {
    var j = AUJ.getDay(), h = AUJ.getHours() + AUJ.getMinutes() / 60;
    if (!/[?&]date=/.test(Q)) try {
      var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
      j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday); h = (+o.hour) + (+o.minute) / 60;
    } catch (x) {}
    return { j: j, h: h };
  }
  var MAINT = maintenant();
  var MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  // ce qui arrive de saison chez un fleuriste en France, mois par mois (nom, fleur dessinée, teinte)
  var MOIS = [
    [['Amaryllis', 'lys', 'rouge'], ['Anémones', 'anemone', 'blanc'], ['Renoncules', 'renoncule', 'blush'], ['Hellébores', 'anemone', 'prune'], ['Tulipes', 'tulipe', 'rose']],
    [['Mimosa', 'hortensia', 'beurre'], ['Tulipes', 'tulipe', 'corail'], ['Anémones', 'anemone', 'lilas'], ['Renoncules', 'renoncule', 'peche'], ['Jacinthes', 'lupin', 'lilas']],
    [['Tulipes', 'tulipe', 'rose'], ['Renoncules', 'renoncule', 'corail'], ['Jonquilles', 'cosmos', 'beurre'], ['Anémones', 'anemone', 'blanc'], ['Branches de cerisier', 'cosmos', 'blush']],
    [['Tulipes', 'tulipe', 'beurre'], ['Lilas', 'lupin', 'lilas'], ['Renoncules', 'renoncule', 'rose'], ['Muguet', 'bouton', 'blanc'], ['Anémones', 'anemone', 'bleu']],
    [['Pivoines', 'pivoine', 'rose'], ['Muguet', 'bouton', 'blanc'], ['Lilas', 'lupin', 'lilas'], ['Roses de jardin', 'rose', 'peche'], ['Alliums', 'hortensia', 'lilas']],
    [['Pivoines', 'pivoine', 'blush'], ['Roses', 'rose', 'framboise'], ['Hortensias', 'hortensia', 'bleu'], ['Pois de senteur', 'cosmos', 'lilas'], ['Campanules', 'bleuet', 'lilas']],
    [['Tournesols', 'tournesol', 'beurre'], ['Hortensias', 'hortensia', 'bleu'], ['Lavande', 'lupin', 'lilas'], ['Dahlias', 'dahlia', 'corail'], ['Zinnias', 'dahlia', 'framboise']],
    [['Dahlias', 'dahlia', 'corail'], ['Tournesols', 'tournesol', 'beurre'], ['Zinnias', 'dahlia', 'rose'], ['Glaïeuls', 'lupin', 'rouge'], ['Lisianthus', 'anemone', 'lilas']],
    [['Dahlias', 'dahlia', 'framboise'], ['Roses d’automne', 'rose', 'peche'], ['Asters', 'marguerite', 'lilas'], ['Amarantes', 'lupin', 'prune'], ['Hortensias', 'hortensia', 'lilas']],
    [['Dahlias', 'dahlia', 'corail'], ['Chrysanthèmes', 'dahlia', 'beurre'], ['Branches de baies', 'bouton', 'rouge'], ['Feuillages d’automne', 'feuille', 'blanc'], ['Physalis', 'bouton', 'corail']],
    [['Chrysanthèmes', 'dahlia', 'prune'], ['Amaryllis', 'lys', 'rouge'], ['Hellébores', 'anemone', 'blanc'], ['Houx', 'bouton', 'rouge'], ['Couronnes de l’Avent', 'eucalyptus', 'blanc']],
    [['Amaryllis', 'lys', 'rouge'], ['Branches de sapin', 'eucalyptus', 'blanc'], ['Roses de Noël', 'anemone', 'blanc'], ['Houx', 'bouton', 'rouge'], ['Poinsettias', 'dahlia', 'rouge']]
  ];
  var MOIS_ICI = MOIS[AUJ.getMonth()];

  /* les fêtes où l'on offre des fleurs, calculées pour les douze mois qui viennent */
  function paques(a) { var b = a % 19, c = Math.floor(a / 100), d = a % 100, f = Math.floor(c / 4), g = c % 4, h = Math.floor((c + 8) / 25), i = Math.floor((c - h + 1) / 3), k = (19 * b + c - f - i + 15) % 30, l = Math.floor(d / 4), m = d % 4, n = (32 + 2 * g + 2 * l - k - m) % 7, o = Math.floor((b + 11 * k + 22 * n) / 451), mo = Math.floor((k + n - 7 * o + 114) / 31), j = ((k + n - 7 * o + 114) % 31) + 1; return new Date(a, mo - 1, j); }
  function dimanche(a, mois, rang) { var d = new Date(a, mois, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (rang - 1)); return d; }
  function dernierDimanche(a, mois) { var d = new Date(a, mois + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function fetes(a) {
    var meres = dernierDimanche(a, 4), pent = paques(a); pent.setDate(pent.getDate() + 49);
    if (meres.getMonth() === pent.getMonth() && meres.getDate() === pent.getDate()) meres = dimanche(a, 5, 1);
    return [
      { n: 'La Saint-Valentin', d: new Date(a, 1, 14), f: ['rose', 'rouge'], t: 'Des roses rouges, bien sûr. Ou ses fleurs préférées.' },
      { n: 'La fête des grands-mères', d: dimanche(a, 2, 1), f: ['anemone', 'lilas'], t: 'Un petit bouquet de printemps, ou une plante qui dure.' },
      { n: 'Le 1er mai', d: new Date(a, 4, 1), f: ['muguet', 'blanc'], t: 'Le brin de muguet, porte-bonheur.' },
      { n: 'La fête des mères', d: meres, f: ['pivoine', 'rose'], t: 'Le grand jour des fleuristes : on commande quelques jours avant.' },
      { n: 'La fête des pères', d: dimanche(a, 5, 3), f: ['tournesol', 'beurre'], t: 'Une plante, un bouquet champêtre, pourquoi pas.' },
      { n: 'La Toussaint', d: new Date(a, 10, 1), f: ['chrysantheme', 'neige'], t: 'Les chrysanthèmes et les compositions pour fleurir les tombes.' },
      { n: 'Noël', d: new Date(a, 11, 25), f: ['lys', 'rouge'], t: 'Amaryllis, houx, sapin : la table et la porte en fête.' }
    ];
  }
  var jour0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var PROCHAINES = fetes(AUJ.getFullYear()).concat(fetes(AUJ.getFullYear() + 1)).filter(function (x) { return x.d >= jour0; }).slice(0, 5);
  function dans(d) { var n = Math.round((d - jour0) / 864e5); return n === 0 ? 'c’est aujourd’hui' : n === 1 ? 'c’est demain' : 'dans ' + n + ' jours'; }

  /* ---------------- les jardins : chaque prospect a ses espèces ---------------- */
  var MELANGES = {
    eden: [['rose', 3, ['rose', 'framboise', 'blush']], ['pivoine', 3, ['blush', 'rose', 'peche']], ['anemone', 2, ['blanc', 'lilas']], ['coquelicot', 2, ['rouge', 'corail']],
      ['dahlia', 2, ['corail', 'framboise', 'beurre']], ['marguerite', 2, ['blanc']], ['cosmos', 2, ['rose', 'blanc']], ['tulipe', 2, ['beurre', 'corail', 'rose']],
      ['lupin', 1.4, ['lilas', 'bleu']], ['tournesol', 1.2, ['beurre']], ['hortensia', 1.2, ['bleu', 'lilas']], ['bouton', .8, ['rose', 'corail']]],
    roseraie: [['rose', 5, ['framboise', 'rouge', 'rose', 'blush', 'peche']], ['pivoine', 3, ['rose', 'blush', 'blanc']], ['renoncule', 2, ['corail', 'blush']], ['bouton', 1.4, ['framboise', 'rose']],
      ['anemone', 1.5, ['blanc']], ['eucalyptus', 1, ['blanc']], ['lupin', 1, ['lilas']]],
    champetre: [['marguerite', 4, ['blanc']], ['coquelicot', 3, ['rouge', 'corail']], ['bleuet', 3, ['bleu', 'lilas']], ['cosmos', 2.5, ['rose', 'blanc', 'framboise']],
      ['lupin', 1.6, ['lilas', 'bleu', 'rose']], ['tournesol', 1, ['beurre']], ['bouton', .8, ['rouge']]],
    printemps: [['tulipe', 4, ['rose', 'beurre', 'corail', 'rouge', 'blanc']], ['renoncule', 3, ['peche', 'rose', 'corail']], ['anemone', 2.5, ['blanc', 'bleu', 'lilas']],
      ['lupin', 1.5, ['lilas']], ['cosmos', 1.5, ['beurre', 'blush']], ['bouton', 1, ['rose']], ['hortensia', 1, ['bleu']]],
    ete: [['tournesol', 3, ['beurre']], ['dahlia', 3.5, ['corail', 'framboise', 'beurre', 'peche']], ['cosmos', 2.5, ['rose', 'framboise']], ['marguerite', 2, ['blanc']],
      ['hortensia', 2, ['bleu', 'lilas']], ['coquelicot', 1.6, ['rouge']], ['lupin', 1.2, ['lilas']]]
  };
  var MELANGE = MELANGES[F.jardin] || MELANGES.eden;
  var THEMES = {
    roses: { e: [['rose', 5, ['framboise', 'rouge', 'rose']], ['pivoine', 3, ['rose', 'peche', 'lilas']], ['bouton', 1.2, ['framboise', 'rouge']], ['dahlia', 1.5, ['corail']]], r: [20, 37] },
    vert: { e: [['orchidee', 4, ['blanc', 'blush']], ['hortensia', 2, ['bleu', 'blanc']], ['feuille', 2, ['blanc']], ['eucalyptus', 1.5, ['blanc']], ['anemone', 2, ['blanc']]], r: [19, 35] },
    blanc: { e: [['rose', 4, ['blanc', 'blush', 'ivoire']], ['pivoine', 4, ['blanc', 'blush', 'ivoire']], ['anemone', 2, ['blanc']], ['eucalyptus', 1.3, ['blanc']], ['gypsophile', 1.6, ['blanc']], ['marguerite', 1.2, ['blanc']]], r: [20, 37] },
    // 06/12 : le deuil en blanc et feuillage seulement (lys, chrysanthèmes, roses, arums, orchidées), lent, sans pétales envolés
    deuil: { e: [['lys', 4, ['blanc', 'neige']], ['chrysantheme', 3, ['blanc', 'neige']], ['rose', 2.5, ['blanc', 'ivoire']], ['arum', 2, ['neige']], ['orchidee', 1.4, ['blanc']], ['eucalyptus', 2, ['blanc']], ['feuille', 1.2, ['blanc']]], r: [19, 34], lent: 1, d: 44 },
    // les mariages : blanc, ivoire, poudré, gypsophile et eucalyptus
    mariage: { e: [['rose', 4, ['blanc', 'ivoire', 'blush']], ['pivoine', 3.5, ['blanc', 'blush', 'poudre']], ['renoncule', 2, ['blush', 'ivoire']], ['gypsophile', 2.5, ['blanc']], ['eucalyptus', 2, ['blanc']], ['anemone', 1.2, ['blanc']], ['lys', 1, ['blanc']]], r: [20, 37] },
    soleil: { e: [['tournesol', 4, ['beurre']], ['tulipe', 3, ['corail', 'rose', 'beurre']], ['marguerite', 3, ['blanc']], ['dahlia', 2, ['corail', 'peche']], ['cosmos', 2, ['rose']]], r: [20, 37] },
    marguerites: { e: [['marguerite', 6, ['blanc']], ['cosmos', 3, ['rose', 'framboise']], ['coquelicot', 2, ['rouge']], ['lupin', 1.4, ['lilas']]], r: [19, 35] },
    mixte: { e: [['coquelicot', 3, ['rouge', 'framboise']], ['dahlia', 3, ['framboise', 'prune']], ['tulipe', 2.5, ['rose', 'framboise']], ['lupin', 2, ['lilas', 'bleu']], ['anemone', 2, ['lilas', 'blanc']]], r: [19, 35] },
    mois: { e: MOIS_ICI.map(function (x) { return [x[1], 2, [x[2]]]; }), r: [20, 36] },
    pays: { e: MELANGE, r: [20, 37] }
  };

  /* ================= le titre : un nom de n'importe quelle longueur, coupé entre les mots, jamais dans un mot ================= */
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean);
  function titreHtml(lignes) {
    var i = 0;
    return lignes.map(function (l, k) {
      var acc = lignes.length > 1 && k === lignes.length - 1;
      return '<span class="ligne' + (acc ? ' acc' : '') + '" aria-hidden="true">' + l.map(function (m) {
        return '<span class="mot">' + Array.prototype.map.call(m, function (c) { return '<span class="le' + (c === '&' ? ' amp' : '') + '" style="--i:' + (i++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
  }

  /* ================= les pages ================= */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', fl: ['rose', 'framboise'] },
    { id: 'bouquets', nom: 'Bouquets', dit: 'Composez le vôtre', fl: ['pivoine', 'blush'], f: 'rose' },
    { id: 'plantes', nom: 'Plantes', dit: 'Du vert chez vous', fl: ['orchidee', 'blanc'], f: 'sapin' },
    { id: 'mariages', nom: 'Mariages', dit: 'Le grand jour', fl: ['rose', 'blanc'], f: 'blush' },
    { id: 'deuil', nom: 'Deuil', dit: 'Quand les mots manquent', fl: ['lys', 'blanc'], f: 'nuit' },
    { id: 'cadeaux', nom: 'Cadeaux', dit: 'Et pas que des fleurs', fl: ['tulipe', 'corail'], f: 'beurre' },
    { id: 'commander', nom: 'Commander', dit: 'C’est pour quand ?', fl: ['dahlia', 'corail'], f: 'corail' },
    { id: 'venir', nom: 'Horaires', dit: 'Venir à la boutique', fl: ['tournesol', 'beurre'], f: 'fin' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function lien(id, t, cls) { return '<a href="#' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</a>'; }

  /* ---------- accueil ---------- */
  var annee = F.creation ? String(F.creation).slice(0, 4) : '';
  var nbJours = HOR ? [0, 1, 2, 3, 4, 5, 6].filter(function (j) { return HOR[j] && HOR[j].length; }).length : 0;
  var archeHeros = DISPO === 'c' ? (PERSO.length ? sienne() : P.boutique && P.boutique[0]) : null;
  var photoBoutique = sienne() || (P.boutique && P.boutique[DISPO === 'c' ? 1 : 0]);
  var creations = [];
  if (PERSO.length - persoPris >= 2) { var nb = Math.min(PERSO.length - persoPris, 8); for (var ic = 0; ic < nb; ic++) creations.push(sienne()); }
  var plaqueNum = '', plaqueRue = '';
  (function () { var m = /^(\d+\s*(?:bis|ter)?)\s+(.+)$/i.exec(adr); if (m) { plaqueNum = m[1]; plaqueRue = m[2]; } else plaqueRue = adr || ville; })();
  function plaques(id) {
    var rue = plaqueRue.replace(/^(rue|avenue|place|chemin|boulevard|route|impasse|allée|quai|cours|grande rue|grand rue)\s+/i, function (x) { return x.trim() + '<br>'; });
    if (rue.indexOf('<br>') < 0 && rue.length > 16) { var mots = rue.split(' '), mi = Math.ceil(mots.length / 2); rue = mots.slice(0, mi).join(' ') + '<br>' + mots.slice(mi).join(' '); }
    return '<div class="plaques" id="' + id + '" aria-label="' + e(adr || ville) + '">' + (plaqueNum ? '<button class="plaque num" type="button" aria-label="Plaque du numéro"><span>' + e(plaqueNum) + '</span></button>' : '') +
      '<button class="plaque rue" type="button" aria-label="Plaque de la rue"><span>' + rue.split('<br>').map(e).join('<br>') + '</span></button></div>';
  }
  var portes = [['bouquets', 'Bouquets', 'rose', 'framboise', 1], ['plantes', 'Plantes', 'orchidee', 'blush', .8], ['mariages', 'Mariages', 'pivoine', 'blanc', 1.06], ['deuil', 'Deuil', 'lys', 'blanc', .9],
    ['cadeaux', 'Cadeaux', 'tulipe', 'corail', .95], ['commander', 'Commander', 'dahlia', 'beurre', 1], ['venir', 'Horaires', 'tournesol', 'beurre', .86]];
  var accueil =
    '<section class="heros" id="heros" aria-label="' + e(nom) + '">' +
      '<canvas class="jardin" id="jardin" aria-hidden="true"></canvas>' +
      (archeHeros ? '<div class="h-arche">' + cadre(archeHeros, 'arche', '', '(max-width: 900px) 80vw, 32vw') + '</div>' : '') +
      '<div class="heros-l" id="herosTexte">' +
        '<p class="lieu">Fleuriste ' + e(aVille) + '</p>' +
        '<h1 class="nom" id="nom" aria-label="' + e(nom) + '">' + titreHtml([MOTS_NOM]) + '</h1>' +
        '<p class="sous">Bouquets, plantes, mariages, deuil et cadeaux. <strong>' + e(qui ? 'Chez ' + qui + ', ' + ou : ou.charAt(0).toUpperCase() + ou.slice(1)) + '.</strong></p>' +
        '<div class="actions">' + lien('bouquets', 'Composer un bouquet', 'bt plein') + (tel ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div>' +
        '<p class="geste">Passez la main dans les fleurs. Touchez le jardin&nbsp;: il en pousse une.</p>' +
      '</div>' +
    '</section>' +
    '<section class="bloc boutique" data-massif="pays">' +
      '<div class="bloc-l bo-g">' +
        '<div class="bo-txt"><p class="kicker">La boutique</p>' +
          '<h2 class="monte">Des fleurs, <em>ici même.</em></h2>' +
          '<p class="chapo monte">' + e(nom) + ', c’est votre fleuriste ' + e(ou) + '. On y passe pour un bouquet à emporter, on y commande pour quelqu’un, on y revient pour une plante.</p>' +
          (F.description ? '<blockquote class="ses-mots monte"><p>«&nbsp;' + e(F.description) + '&nbsp;»</p>' + (qui ? '<cite>' + e(qui) + '</cite>' : '') + '</blockquote>' : '<p class="monte histoire">Votre histoire, en quelques lignes&nbsp;: ' + EX + '</p>') +
          plaques('plaques') +
        '</div>' + cadre(photoBoutique, 'arche bo-photo', '', '(max-width: 900px) 90vw, 40vw') +
      '</div>' +
      '<div class="bloc-l faits" id="faits">' +
        (annee ? '<p><b data-compte="' + e(annee) + '">' + e(annee) + '</b><span>l’année où ' + e(nom) + ' a été créée</span></p>' : '<p><b>' + EX.replace('..................', '....') + '</b><span>l’année où tout a commencé</span></p>') +
        (nbJours ? '<p><b data-compte="' + nbJours + '">' + nbJours + '</b><span>jours d’ouverture par semaine' + (HOR[0] && HOR[0].length ? ', dimanche compris' : '') + '</span></p>' : '<p><b>...</b><span>jours d’ouverture par semaine, à compléter</span></p>') +
        '<p><b data-compte="1">1</b><span>appel pour commander' + (tel ? '&nbsp;: ' + e(tel) : '') + '</span></p>' +
      '</div>' +
    '</section>' +
    '<section class="bloc mois" data-massif="mois">' +
      '<div class="bloc-l mo-g">' +
        '<div class="mo-txt"><p class="kicker">En ce moment</p><h2 class="monte">Les fleurs <em>de ' + MOIS_NOMS[AUJ.getMonth()] + '.</em></h2>' +
          '<p class="chapo monte">Ce qui arrive de saison ce <span class="nobr">mois-ci</span>. La liste du jour, c’est ' + e(qui || 'la boutique') + ' qui la fait.</p></div>' +
        '<ul class="mo-fleurs" id="moFleurs">' + MOIS_ICI.map(function (x, i) { return '<li style="--n:' + i + '"><button type="button" data-esp="' + x[1] + '" data-t="' + x[2] + '"><span class="mo-f"></span><span class="mo-n">' + e(x[0]) + '</span></button></li>'; }).join('') + '</ul>' +
      '</div>' +
    '</section>' +
    (creations.length ? '<section class="bloc creations" data-massif="roses"><div class="bloc-l">' +
      '<p class="kicker">Vos créations</p><h2 class="monte">Fait chez <em>' + e(qui || nom) + '.</em></h2>' +
      '<div class="cr-mur n' + Math.min(creations.length, 8) + '">' + creations.map(function (p, i) { return cadre(p, 'cr cr' + (i % 4) + (p.r < .9 ? ' haut' : p.r > 1.25 ? ' large' : ''), 'Une création de ' + nom, '(max-width: 900px) 50vw, 25vw'); }).join('') + '</div>' +
      '</div></section>' : '') +
    '<section class="bloc portes-b" data-massif="soleil"><div class="bloc-l">' +
      '<p class="kicker">Les pages de votre site</p><h2 class="monte">Une fleur pour <em>chaque moment.</em></h2>' +
      '<p class="chapo monte">Touchez une fleur&nbsp;: elle vous mène à sa page.</p>' +
      '<nav class="portes" id="portes" aria-label="Les pages">' + portes.map(function (p, i) { return '<a class="porte" href="#' + p[0] + '" style="--n:' + i + ';--h:' + p[4] + '" data-esp="' + p[2] + '" data-t="' + p[3] + '"><span class="po-tige"><i></i></span><span class="po-tete"></span><b>' + p[1] + '</b></a>'; }).join('') + '</nav>' +
    '</div></section>' +
    '<section class="bloc avis" data-massif="marguerites"><div class="bloc-l av-g">' +
      '<div class="av-jeu"><div class="paq" id="paq"><i class="paq-tige"></i><span class="paq-coeur"></span></div><p class="av-mot" id="avMot" aria-live="polite">Effeuillez la marguerite.</p></div>' +
      '<div class="av-txt"><p class="kicker">Ce qu’en disent vos clients</p>' +
        '<p class="av-note"><b>Votre note</b><span>sur 5, sur Google<br>s’affichera ici</span></p>' +
        '<blockquote class="monte"><p>«&nbsp;Vos plus beaux avis s’afficheront ici, avec vos mots et ceux de vos clients.&nbsp;»</p><cite>Aucun avis n’est inventé</cite></blockquote>' +
      '</div></div></section>';

  /* ---------- bouquets ---------- */
  var TIGES = [['rose', 'framboise', 'Rose', 'roses'], ['pivoine', 'blush', 'Pivoine', 'pivoines'], ['tulipe', 'beurre', 'Tulipe', 'tulipes'], ['anemone', 'blanc', 'Anémone', 'anémones'],
    ['dahlia', 'corail', 'Dahlia', 'dahlias'], ['renoncule', 'peche', 'Renoncule', 'renoncules'], ['hortensia', 'bleu', 'Hortensia', 'hortensias'], ['eucalyptus', 'blanc', 'Eucalyptus', 'eucalyptus']];
  var OCCAS = [['Un anniversaire', 'Joyeux anniversaire', 'pour un anniversaire'], ['Pour dire je t’aime', 'Je t’aime', 'pour dire je t’aime'], ['Pour dire merci', 'Merci !', 'pour dire merci'],
    ['Une naissance', 'Bienvenue', 'pour une naissance'], ['Juste comme ça', 'Pour toi', 'juste pour le plaisir']];
  var galB = [];
  for (var ig = 0; ig < 4; ig++) galB.push(sienne() || (P.bouquet && P.bouquet[ig + 1]) || null);
  var bouquets =
    '<section class="bloc bouquets tetep" data-massif="roses" data-sans-massif>' +
      '<div class="bloc-l bq-g">' +
        '<div class="bq-txt"><p class="kicker">Bouquets</p><h1 class="h-page monte">Composez <em>le vôtre.</em></h1>' +
          '<p class="chapo monte">Des fleurs de saison, à emporter ou composées pour quelqu’un. Touchez une fleur&nbsp;: elle rejoint le bouquet.</p></div>' +
        '<div class="bq-droite"><div class="bq-scene" id="bqScene"><div class="bq-fond"></div><div class="bq-fleurs" id="bqFleurs"></div><div class="bq-papier" id="bqPapier"></div>' +
          '<div class="bq-noeud"><i></i><i></i><b></b></div><div class="bq-carte" id="bqCarte">Pour toi</div></div>' +
          '<p class="bq-compte" id="bqCompte" aria-live="polite">Le papier attend ses fleurs.</p></div>' +
        '<div class="bq-jeu"><div class="bq-choix" id="bqChoix"></div>' +
          '<div class="bq-ligne"><span class="bq-l">Le papier</span><div class="puces" id="bqPap"><button type="button" class="on" data-p="kraft">Kraft</button><button type="button" data-p="blanc">Blanc</button><button type="button" data-p="rose">Rose poudré</button></div></div>' +
          '<div class="bq-ligne"><span class="bq-l">L’occasion</span><div class="puces" id="bqOcc">' + OCCAS.map(function (o, i) { return '<button type="button" data-i="' + i + '">' + e(o[0]) + '</button>'; }).join('') + '</div></div>' +
          '<label class="bq-mot"><span>Un petit mot sur la carte</span><input id="bqMot" type="text" maxlength="26" placeholder="Pour toi" autocomplete="off"></label>' +
          '<div class="bq-fin"><a class="bt sombre" id="bqDemande" href="#commander">Demander ce bouquet</a><button class="lien" id="bqVider" type="button">Recommencer</button></div>' +
          '<p class="petit">Un jeu pour donner l’idée&nbsp;: le vrai bouquet, c’est ' + e(qui || 'votre fleuriste') + ' qui le compose. Le prix des bouquets&nbsp;: ' + EX + '</p></div>' +
      '</div>' +
    '</section>' +
    '<section class="bloc galerie-b" data-massif="pays"><div class="bloc-l ga-g">' +
      '<div class="ga-txt"><p class="kicker">Quelques idées</p><h2 class="monte">Rien n’est <em>pareil.</em></h2><p class="chapo monte">Chaque bouquet est composé le jour même, avec ce qui est beau ce jour-là.</p></div>' +
      '<div class="ga-arches">' + galB.map(function (k, i) { return k ? cadre(k, 'arche ga' + i, '', '(max-width: 900px) 50vw, 22vw') : ''; }).join('') + '</div>' +
    '</div></section>' +
    '<section class="bloc tenir" data-massif="mixte"><div class="bloc-l te-g">' +
      '<p class="kicker">Pour qu’il tienne</p><h2 class="monte">Trois gestes, <em>et il dure.</em></h2>' +
      '<ol class="gestes" id="gestes">' +
        '<li><span class="ge-f" data-esp="tulipe" data-t="rose"></span><b>Recoupez les tiges en biais</b><span>Deux centimètres, avec un couteau propre, avant de le mettre au vase.</span></li>' +
        '<li><span class="ge-f" data-esp="anemone" data-t="bleu"></span><b>De l’eau fraîche tous les deux jours</b><span>Un vase propre, et aucune feuille qui trempe dans l’eau.</span></li>' +
        '<li><span class="ge-f" data-esp="marguerite" data-t="blanc"></span><b>Loin du soleil et des fruits</b><span>Ni radiateur, ni fenêtre en plein sud, ni corbeille de fruits à côté.</span></li>' +
      '</ol></div></section>';

  /* ---------- plantes ---------- */
  var phPl = (P.plantes || []);
  var LUMIERES = [
    ['soleil', 'Plein soleil', 'Une fenêtre au sud, du soleil direct une bonne partie du jour.', ['Plantes grasses et cactus', 'Oliviers et agrumes en pot', 'Géraniums et lavandes, au balcon']],
    ['douce', 'Lumière douce', 'Beaucoup de clarté, mais pas de soleil direct sur les feuilles.', ['Orchidées', 'Monstera et ficus', 'Calathéas et fougères']],
    ['ombre', 'Coin sombre', 'Loin de la fenêtre, un couloir, une salle de bain.', ['Sansevieria', 'Zamioculcas', 'Pothos et aspidistra']]
  ];
  var plantes =
    '<section class="bloc plantes tetep" data-sans-massif><div class="bloc-l pl-g">' +
      '<div class="pl-scene" id="plScene">' + cadre(phPl[0], 'arche', '', '(max-width: 900px) 80vw, 36vw') + '</div>' +
      '<div class="pl-txt"><p class="kicker">Plantes</p><h1 class="h-page monte">Du vert <em>chez vous.</em></h1>' +
        '<p class="pl-mots" id="plMots"><span>D’intérieur.</span><span>D’extérieur.</span><span>Des orchidées.</span><span class="fin">Et les conseils qui vont avec, pour qu’elles durent.</span></p>' +
        '<p class="indice">Touchez les feuilles&nbsp;: une orchidée s’ouvre.</p></div>' +
    '</div></section>' +
    '<section class="bloc lumiere" data-massif="vert"><div class="bloc-l lu-g">' +
      '<div class="lu-txt"><p class="kicker">Pour chaque coin de lumière</p><h2 class="monte">Où va-t-elle <em>vivre&nbsp;?</em></h2>' +
        '<p class="chapo monte">Dites-nous la lumière de la pièce, on vous conseille la plante qui s’y plaira.</p>' +
        '<div class="puces grosses" id="luChoix" role="tablist">' + LUMIERES.map(function (l, i) { return '<button type="button" role="tab" data-l="' + i + '"' + (i === 1 ? ' class="on" aria-selected="true"' : ' aria-selected="false"') + '>' + l[1] + '</button>'; }).join('') + '</div>' +
        '<div class="lu-rep" id="luRep" aria-live="polite"></div></div>' +
      '<div class="lu-fenetre l1" id="luFen" aria-hidden="true"><div class="lu-ciel"><i class="lu-soleil"></i></div><div class="lu-croix"></div><div class="lu-rayon"></div><div class="lu-rebord"></div><div class="lu-pot"><span class="lu-plante"></span></div></div>' +
    '</div></section>' +
    '<section class="bloc pl-photos" data-massif="vert"><div class="bloc-l pp-g">' +
      cadre(phPl[1], 'pilule', '', '(max-width: 900px) 70vw, 30vw') +
      '<div><p class="kicker">À la boutique</p><h2 class="monte">Plantes, orchidées, <em>balcons.</em></h2>' +
        '<ul class="liste"><li class="monte">Plantes d’intérieur<small>grandes, petites, faciles</small></li><li class="monte">Orchidées</li><li class="monte">Plantes de balcon et de terrasse</li><li class="monte">Compositions de plantes</li><li class="monte">Rempotage et conseils</li></ul>' +
        '<p class="monte">En ce moment à la boutique&nbsp;: ' + EX + '</p></div>' +
      cadre(phPl[2], 'rond', '', '(max-width: 900px) 50vw, 20vw') +
    '</div></section>';

  /* ---------- mariages ---------- */
  var phMa = P.mariage || [];
  var mariages =
    '<section class="bloc mariages tetep" data-sans-massif><div class="ma-pluie" id="maPluie" aria-hidden="true"></div><div class="bloc-l ma-g">' +
      '<div class="ma-txt"><p class="kicker">Mariages</p><h1 class="h-page monte">Le grand <em>jour.</em></h1>' +
        '<p class="chapo monte">Le bouquet de la mariée, les boutonnières, l’église ou la mairie, la salle et les tables. On en parle à la boutique, avec vos couleurs et vos photos.</p>' +
        '<div class="actions"><button class="bt sombre" id="maLancer" type="button">Lancer les pétales</button><a class="bt" ' + telLien + '>Prendre rendez-vous</a></div></div>' +
      '<div class="ma-arche" id="maArche">' + cadre(phMa[0], 'arche', '', '(max-width: 900px) 70vw, 30vw') + '</div>' +
    '</div></section>' +
    '<section class="bloc ma-date" data-massif="blanc"><div class="bloc-l md-g">' +
      '<div><p class="kicker">Votre date</p><h2 class="monte">C’est <em>pour quand&nbsp;?</em></h2>' +
        '<p class="chapo monte">Donnez la date, on vous dit où vous en êtes et ce qui fleurit à ce moment-là.</p>' +
        '<label class="md-champ"><span>Le jour du mariage</span><input type="date" id="mdDate"></label></div>' +
      '<div class="md-carte" id="mdCarte" aria-live="polite"><p class="md-vide">Choisissez une date&nbsp;: le compte se fait tout seul.</p></div>' +
    '</div></section>' +
    '<section class="bloc ma-liste" data-massif="mariage"><div class="bloc-l ml-g">' +
      '<div><p class="kicker">Ce qu’on peut fleurir</p><h2 class="monte">Du bouquet <em>à la salle.</em></h2>' +
        '<ul class="liste fleurie" id="maListe"><li class="monte">Le bouquet de la mariée<small>et celui qu’on lance</small></li><li class="monte">Boutonnières et bracelets</li><li class="monte">L’église ou la mairie</li><li class="monte">La salle et les tables</li><li class="monte">La voiture</li></ul>' +
        '<p class="monte">Délai pour réserver&nbsp;: ' + EX + '</p></div>' +
      '<div class="ml-photos">' + cadre(phMa[1], 'arche', '', '(max-width: 900px) 45vw, 20vw') + cadre(phMa[2], 'pilule decale', '', '(max-width: 900px) 45vw, 20vw') + '</div>' +
    '</div></section>';

  /* ---------- deuil ---------- */
  var phDe = P.deuil || [];
  var deuil =
    '<section class="bloc deuil tetep" data-sans-massif><div class="bloc-l de-g">' +
      '<div class="de-couronne" id="deCouronne"><div class="de-rond">' + img(phDe[0], 'Des fleurs blanches', '(max-width: 900px) 60vw, 26vw') + '</div><div class="de-tour" id="deTour"></div></div>' +
      '<div class="de-txt"><p class="kicker">Deuil</p><h1 class="h-page monte">Quand les mots <em>manquent.</em></h1>' +
        '<p class="chapo monte">Couronnes, gerbes et compositions de deuil. Donnez-nous la date et le lieu de la cérémonie, on s’occupe du reste.</p>' +
        (tel ? '<p class="monte de-appel">Un appel suffit&nbsp;: <a ' + telLien + '>' + e(tel) + '</a></p>' : '') + '</div>' +
    '</div></section>' +
    '<section class="bloc de-liste" data-massif="deuil"><div class="bloc-l dl-g">' +
      '<div><p class="kicker">Ce que l’on prépare</p><h2 class="monte">Pour la <em>cérémonie.</em></h2>' +
        '<ul class="liste"><li class="monte">Couronnes<small>rondes, ouvertes ou fermées</small></li><li class="monte">Gerbes et raquettes</li><li class="monte">Cœurs et coussins</li><li class="monte">Dessus de cercueil</li><li class="monte">Bouquets de condoléances<small>à faire porter à la famille</small></li><li class="monte">Fleurs pour la Toussaint</li></ul></div>' +
      '<div class="dl-pratique"><p class="kicker">Livraison</p><p class="dl-grand monte">Au funérarium, à l’église ou au cimetière.</p>' +
        '<p class="monte">Les lieux où nous livrons&nbsp;: ' + EX + '</p><p class="monte">Le ruban avec votre message&nbsp;: ' + EX + '</p>' +
        cadre(phDe[1], 'pilule', '', '(max-width: 900px) 60vw, 22vw') + '</div>' +
    '</div></section>';

  /* ---------- cadeaux ---------- */
  var phOf = P.offrir || [];
  var cadeaux =
    '<section class="bloc cadeaux tetep" data-sans-massif><div class="bloc-l ca-g">' +
      '<div class="ca-txt"><p class="kicker">Cadeaux et décoration</p><h1 class="h-page monte">Et pas que <em>des fleurs.</em></h1>' +
        '<p class="chapo monte">Pour accompagner un bouquet, ou pour offrir autre chose que des fleurs.</p>' +
        '<p class="monte">En boutique en ce moment&nbsp;: ' + EX + '</p></div>' +
      '<div class="ca-scene"><button class="boite" id="boite" type="button" aria-label="Ouvrir la boîte cadeau"><span class="b-fleurs" id="boiteFleurs"></span><span class="b-corps"></span><span class="b-couv"><i></i><i></i><b></b></span></button>' +
        '<p class="indice" id="boiteIndice">Touchez la boîte.</p></div>' +
      cadre(phOf[0], 'ca-photo', '', '(max-width: 900px) 70vw, 24vw') +
    '</div></section>' +
    '<section class="bloc fetes" data-massif="mixte"><div class="bloc-l fe-g">' +
      '<div class="fe-txt"><p class="kicker">Les prochaines fêtes à fleurs</p><h2 class="monte">On y pense <em>pour vous.</em></h2>' +
        '<p class="chapo monte">Les dates où l’on offre des fleurs, comptées à partir d’aujourd’hui.</p>' +
        '<div class="fe-boutons"><button class="bt sombre" id="feSuite" type="button">Page suivante</button><button class="lien" id="feRetour" type="button">Revenir à la première</button></div></div>' +
      '<div class="ephem" id="ephem">' + PROCHAINES.map(function (x, i) {
        return '<div class="ep-page" style="--k:' + i + '" data-i="' + i + '"><div class="ep-anneaux"><i></i><i></i></div><p class="ep-mois">' + MOIS_NOMS[x.d.getMonth()] + ' ' + x.d.getFullYear() + '</p><p class="ep-jour">' + x.d.getDate() + '</p>' +
          '<p class="ep-nom">' + e(x.n) + '</p><p class="ep-dans">' + JOURS[x.d.getDay()].toLowerCase() + ', ' + dans(x.d) + '</p><p class="ep-t">' + e(x.t) + '</p><span class="ep-f" data-esp="' + x.f[0] + '" data-t="' + x.f[1] + '"></span></div>';
      }).join('') + '</div>' +
    '</div></section>' +
    '<section class="bloc pros" data-massif="soleil"><div class="bloc-l pr-g">' +
      cadre((P.entreprise || [])[0] || phOf[1], 'arche', '', '(max-width: 900px) 60vw, 26vw') +
      '<div><p class="kicker">Pour les entreprises</p><h2 class="monte">Fleuri <em>toute l’année.</em></h2>' +
        '<ul class="liste"><li class="monte">Abonnement floral<small>une composition fraîche, livrée à date fixe</small></li><li class="monte">Restaurants et hôtels</li><li class="monte">Inaugurations et événements</li><li class="monte">Cadeaux pour vos clients</li></ul>' +
        '<p class="monte">Tarifs des abonnements&nbsp;: ' + EX + '</p></div>' +
    '</div></section>';

  /* ---------- commander ---------- */
  var commander =
    '<section class="bloc commander tetep" data-sans-massif><div class="bloc-l co-g">' +
      '<div class="co-txt"><p class="kicker">Commander</p><h1 class="h-page monte">C’est pour <em>quand&nbsp;?</em></h1>' +
        '<p class="chapo monte">Trois façons d’avoir vos fleurs.</p>' +
        '<div class="puces grosses" id="coChoix"><button type="button" class="on" data-co="tel">Par téléphone</button><button type="button" data-co="boutique">À la boutique</button><button type="button" data-co="livraison">En livraison</button></div></div>' +
      '<div class="env-z"><div class="env" id="env"><div class="env-dos"></div><div class="env-carte" id="envCarte" aria-live="polite"></div><div class="env-devant"></div><div class="env-rabat"></div></div></div>' +
    '</div></section>' +
    '<section class="bloc demande" data-massif="pays"><div class="bloc-l dm-g">' +
      '<div class="dm-form"><p class="kicker">Votre demande</p><h2 class="monte">Dites-nous, <em>on compose.</em></h2>' +
        '<p class="chapo monte">Choisissez&nbsp;: le message se remplit, puis part de votre téléphone.</p>' +
        '<fieldset><legend>C’est pour</legend><div class="puces" data-cle="pour"><button type="button" data-v="moi">Moi</button><button type="button" data-v="offrir">Offrir</button><button type="button" data-v="deuil">Un deuil</button><button type="button" data-v="mariage">Un mariage</button><button type="button" data-v="pro">Une entreprise</button></div></fieldset>' +
        '<fieldset><legend>Pour quand</legend><div class="puces" data-cle="quand"><button type="button" data-v="aujourd’hui">Aujourd’hui</button><button type="button" data-v="demain">Demain</button><button type="button" data-v="cette semaine">Cette semaine</button><button type="button" data-v="date">Une date</button></div><input class="dm-date" type="date" id="dmDate" hidden></fieldset>' +
        '<fieldset><legend>Les couleurs</legend><div class="puces" data-cle="couleurs" data-multi="1"><button type="button" data-v="rouge"><i style="background:#e53b42"></i>Rouge</button><button type="button" data-v="rose"><i style="background:#f2669c"></i>Rose</button><button type="button" data-v="blanc"><i style="background:#fff6e8"></i>Blanc</button><button type="button" data-v="jaune"><i style="background:#f9c842"></i>Jaune</button><button type="button" data-v="orange"><i style="background:#f57b4e"></i>Orange</button><button type="button" data-v="violet"><i style="background:#8a64cb"></i>Violet</button><button type="button" data-v="champêtre"><i class="multi"></i>Champêtre</button></div></fieldset>' +
        '<fieldset><legend>Votre budget</legend><div class="puces" data-cle="budget"><button type="button" data-v="autour de 30 €">Autour de 30 €</button><button type="button" data-v="autour de 50 €">Autour de 50 €</button><button type="button" data-v="autour de 80 €">Autour de 80 €</button><button type="button" data-v="à voir ensemble">On en parle</button></div></fieldset>' +
        '<label class="dm-nom"><span>Votre prénom</span><input id="dmNom" type="text" maxlength="40" autocomplete="given-name" placeholder="Camille"></label>' +
      '</div>' +
      '<div class="dm-carte"><div class="dm-papier"><span class="dm-main">Votre message</span><p id="dmTexte"></p></div>' +
        '<div class="actions">' + (mobile ? '<a class="bt plein" id="dmSms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (mobile ? '' : ' plein') + '" id="dmMail" href="#">Envoyer par mail</a>' : '') + (tel ? '<a class="bt" ' + telLien + '>Appeler</a>' : '') + '</div>' +
        '<p class="petit">Le message s’ouvre dans votre application, prêt à partir. Vous le relisez, vous l’envoyez.</p></div>' +
    '</div></section>';

  /* ---------- venir ---------- */
  var carteLien = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([nom, adr, F.cp, ville].filter(Boolean).join(' '));
  var venir =
    '<section class="bloc infos tetep" data-sans-massif><div class="bloc-l in-g">' +
      '<div class="in-adr"><p class="kicker">Venir à la boutique</p><h1 class="adr h-page monte">' + (adr ? e(adr) + '<br>' : '') + '<em>' + e(ville) + '</em></h1>' +
        (F.cp ? '<p class="in-cp">' + e(F.cp) + ' ' + e(ville) + '</p>' : '') +
        plaques('plaques2') +
        '<p class="in-liens"><a class="bt plein" href="' + e(carteLien) + '" target="_blank" rel="noopener">Itinéraire</a>' + (tel ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</p>' +
        '<p class="in-liens2">' + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') + (F.facebook ? '<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">' + (/instagram/.test(F.facebook) ? 'Instagram' : 'Facebook') + '</a>' : '') + (F.instagram ? '<a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') + '</p></div>' +
      '<div class="in-h"><div class="etat" id="etat"><span class="etat-f" id="etatF"></span><p><b id="etatT">Horaires</b><span id="etatS">de la boutique</span></p></div>' +
        '<ul class="hor" id="hor"></ul><p class="petit">' + (HOR ? 'Horaires relevés sur OpenStreetMap&nbsp;: à confirmer ensemble.' : 'Vos horaires ici, jour par jour.') + '</p>' +
        '<p class="in-livre">Communes livrées&nbsp;: ' + (F.communes && F.communes.length ? e(F.communes.join(', ')) : EX) + '</p></div>' +
    '</div></section>';

  var CONTENUS = { accueil: accueil, bouquets: bouquets, plantes: plantes, mariages: mariages, deuil: deuil, cadeaux: cadeaux, commander: commander, venir: venir };

  /* ---------------- le squelette ---------------- */
  var navHtml = PAGES.slice(1).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var plus = ['Abonnements floraux', 'Ateliers d’art floral', 'Fleurs séchées', 'Saint-Valentin', 'Fête des mères', 'Plantes de balcon', 'Entreprises et hôtels', 'Vos créations en photos'];
  var marque = MOTS_NOM.length > 1 ? e(MOTS_NOM.slice(0, -1).join(' ')) + ' <b>' + e(MOTS_NOM[MOTS_NOM.length - 1]) + '</b>' : '<b>' + e(nom) + '</b>';
  var photographes = (F.credits || []).join(', ');
  document.body.innerHTML = fr(
    '<a class="evitement" href="#contenu">Aller au contenu</a>' +
    '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-g"></div><div class="ouv-d"></div><canvas class="ouv-jardin" id="ouvJardin"></canvas></div>' +
    '<p class="apercu haut"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages&nbsp;: tout se modifie selon vos goûts.</span></p>' +
    '<header class="tete" id="tete"><div class="tete-l"><a class="marque' + (nom.length > 17 ? ' long' : '') + '" href="#accueil">' + marque + '</a><nav aria-label="Pages" class="nav">' + navHtml + '</nav>' +
      '<div class="tete-d">' + KZ('kz') + (tel ? '<a class="bt-app" ' + telLien + '>Appeler</a>' : '') + '<button class="bt-menu" id="btMenu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></div><div class="store" aria-hidden="true"></div></header>' +
    '<nav class="menu" id="menu" aria-hidden="true" aria-label="Menu"><button class="fermer" id="fermerMenu" type="button">Fermer</button><div class="menu-l">' + lien('accueil', 'Accueil') + navHtml + '</div>' +
      (tel ? '<a class="bt plein" ' + telLien + '>' + e(tel) + '</a>' : '') + '<canvas class="menu-jardin" id="menuJardin" aria-hidden="true"></canvas></nav>' +
    '<div class="tige" id="tige" aria-hidden="true"><i class="tige-t" id="tigeT"></i><div class="tige-f" id="tigeF"></div></div>' +
    '<div class="passage" id="passage" aria-hidden="true"><div class="pa-volet" id="paVolet"><div class="pa-crete" id="paCrete"></div><p class="pa-mot"><span class="pa-k"></span><b></b></p></div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" data-fond="' + (p.f || 'heros') + '">' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied" id="pied"><div class="pied-l">' +
      '<p class="grand">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p>' +
      '<ul class="pages-liste">' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + plus.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul>' +
      '<p>Une page par saison, une pour les ateliers, une pour les entreprises&nbsp;: c’est vous qui voyez. Textes, photos et couleurs se modifient.</p>' +
      '<p class="ex-note">En pointillés&nbsp;: ce qui reste à remplir avec vos mots.</p>' +
      '<p class="pied-nom"><b>' + e(nom) + '</b>, fleuriste ' + e(aVille) + (F.cp ? ' (' + e(F.cp) + ')' : '') + (tel ? ' · ' + e(tel) : '') + (F.siret ? ' · SIRET ' + e(F.siret) : '') + '</p>' +
      '<p class="credits">' + (PERSO.length ? 'Les photos de la boutique sont celles de ' + e(nom) + '. ' : '') + 'Photos d’illustration, en attendant les vôtres&nbsp;: Pexels' + (photographes ? ' (' + e(photographes) + ')' : '') + '. Fleurs et papillons dessinés pour le site.</p>' +
      '<div class="pied-bas">' + KZ('kzp') + '<span>Site imaginé par Kazura, créateur de sites pour les indépendants</span></div>' +
    '</div><canvas class="jardin-fin" id="jardinFin" aria-hidden="true"></canvas></footer>' +
    '<p class="apercu bas"><span>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</span></p>');

  /* ================= le titre ajusté ================= */
  var hNom = $('#nom'), herosTexte = $('#herosTexte'), heros = $('#heros');
  var mesures = {};
  function largeur(txt, acc) {
    var cle = (acc ? 'a|' : 'n|') + txt;
    if (mesures[cle] != null) return mesures[cle];
    var s = document.createElement('span'); s.className = 'ligne mesure' + (acc ? ' acc' : ''); s.textContent = txt; hNom.appendChild(s);
    var w = s.getBoundingClientRect().width; hNom.removeChild(s);
    return (mesures[cle] = w);
  }
  var coupeActuelle = '';
  function ajusterTitre() {
    var vw = innerWidth, vh = innerHeight, large = vw >= 760;
    if (!herosTexte.clientWidth) return;
    var W = herosTexte.clientWidth * (DISPO === 'b' || !large ? 1 : (DISPO === 'c' ? .6 : .64)) - 4;
    var Hb = large ? Math.max(190, vh * (vh < 860 ? .37 : .44)) : Math.max(150, vh * .25);
    var fsMax = large ? Math.min(300, vh * .3) : 124, n = MOTS_NOM.length, kMax = Math.min(n, large ? 3 : 4);
    hNom.style.fontSize = '100px';
    var best = null;
    // toutes les façons de couper les mots en k lignes (les noms ont rarement plus de sept mots)
    (function essaie(debut, lignes) {
      if (debut === n) {
        var k = lignes.length, ws = lignes.map(function (l, i) { return largeur(l.join(' '), k > 1 && i === k - 1); }), wmax = Math.max.apply(null, ws);
        var fs = Math.min(W / wmax * 100 * .985, Hb / (k * .88), fsMax);
        var score = fs * (k === 2 ? 1.1 : 1);
        if (k > 1 && Math.min.apply(null, ws) < wmax * .3) score *= .82;
        if (!best || score > best.score) best = { score: score, fs: fs, lignes: lignes.slice() };
        return;
      }
      if (lignes.length >= kMax) return;
      for (var fin = debut + 1; fin <= n; fin++) { lignes.push(MOTS_NOM.slice(debut, fin)); essaie(fin, lignes); lignes.pop(); }
    })(0, []);
    var cle = best.lignes.map(function (l) { return l.join(' '); }).join('|');
    if (cle !== coupeActuelle) { coupeActuelle = cle; hNom.innerHTML = titreHtml(best.lignes); }
    hNom.style.fontSize = Math.floor(best.fs) + 'px';
  }
  ajusterTitre();

  /* ================= les fleurs posées dans la page ================= */
  function poserFleurs(sel, taille) {
    $$(sel).forEach(function (el) { if (el.firstChild) return; var r = typeof taille === 'function' ? taille(el) : taille, d = el.dataset.esp ? el : el.parentNode; el.appendChild(E.fleurEl(d.dataset.esp, d.dataset.t, r)); });
  }

  /* ================= les jardins ================= */
  var heroZone = { t: -1e9 };
  function mesureHeros() {
    var now = performance.now(); if (now - heroZone.t < 60) return; heroZone.t = now;
    var hr = heros.getBoundingClientRect(), tr = herosTexte.getBoundingClientRect(), nr = hNom.getBoundingClientRect(), sr = $('.sous', heros).getBoundingClientRect();
    heroZone.bas = Math.max(110, hr.height - (tr.bottom - hr.top) - 54 - 16);
    heroZone.droite = Math.max(nr.right, sr.right) - hr.left;
    heroZone.gauche = Math.min(nr.left, sr.left) - hr.left;
    heroZone.haute = Math.max(heroZone.bas, (hr.height - 54) - 120 - (hr.height > innerHeight ? hr.height - innerHeight : 0) * .4);
    var a = $('.h-arche', heros); heroZone.arche = a ? a.getBoundingClientRect() : null; heroZone.hl = hr.left; heroZone.ht = hr.top;
  }
  function pxHeros(xn, j) {
    mesureHeros();
    var x = xn * j.L, m = 0;
    if (j.L >= 760) {
      if (DISPO === 'a') m = lisse(heroZone.droite - 40, heroZone.droite + 340, x);
      else if (DISPO === 'b') m = x > heroZone.gauche - 60 && x < heroZone.droite + 60 ? 0 : .5 * lisse(0, 260, Math.min(Math.abs(x - heroZone.gauche + 60), Math.abs(x - heroZone.droite - 60)));
      else if (heroZone.arche) { var ar0 = heroZone.arche, cx0 = ar0.left - heroZone.hl + ar0.width / 2; m = x < heroZone.droite + 20 ? 0 : lisse(ar0.width * 1.6, ar0.width * .5, Math.abs(x - cx0)) * .9; }
    }
    var h = heroZone.bas + (heroZone.haute - heroZone.bas) * m;
    // 06/12 : la photo de l'arche reste lisible. Sous l'arche, les fleurs ne montent que devant son bas (16 % de sa
    // hauteur) ; autour, elles gardent toute leur hauteur et l'encadrent. Une marge d'une tête de fleur de chaque côté.
    if (heroZone.arche) {
      var ar = heroZone.arche, al = ar.left - heroZone.hl, ad = al + ar.width;
      var base = (j.H - 54) - (ar.bottom - heroZone.ht), cap = Math.max(110, base + ar.height * .16);
      var dist = x < al ? al - x : x > ad ? x - ad : 0, marge = j.L < 760 ? 30 : 66;
      if (h > cap) h = cap + (h - cap) * lisse(marge * .35, marge, dist);
    }
    return h;
  }
  var jardin = new E.Jardin($('#jardin'), {
    especes: MELANGE, densite: DISPO === 'b' ? 74 : 60, haut: 1, rayon: [20, 40], fond: fond(heros), sol: fond($('.boutique')), butte: 54, graine: (F.graine || 11), pousse: 'auto', papillons: 4,
    profil: function (xn, j) { return pxHeros(xn, j) / (j.H - 54); },
    poids: function (xn, j) { return borne(pxHeros(xn, j) / Math.max(170, heroZone.bas), 1, 4.4); }, max: 320
  });
  var appui = null;
  heros.addEventListener('pointerdown', function (ev) { appui = ev.target.closest('a,button') ? null : { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  heros.addEventListener('pointerup', function (ev) {
    if (!appui || Math.abs(ev.clientX - appui.x) + Math.abs(ev.clientY - appui.y) > 14 || performance.now() - appui.t > 600) { appui = null; return; }
    appui = null;
    var r = jardin.cv.getBoundingClientRect(), x = ev.clientX - r.left, f = jardin.planter(x);
    jardin.petales(x, jardin.yButte(x) - 30, f.teinte, 7, 1.2);
    var g = $('.geste', heros); if (g) g.classList.add('fait');
  });
  heros.addEventListener('pointercancel', function () { appui = null; });

  // un massif entre chaque rubrique : il pousse quand sa rubrique arrive
  var massifs = [];
  $$('.page').forEach(function (pg) {
    $$('.bloc', pg).forEach(function (sec, i) {
      if (sec.hasAttribute('data-sans-massif')) return;
      var avant = sec.previousElementSibling; if (!avant) return;
      var th = THEMES[sec.dataset.massif] || THEMES.pays, cv = document.createElement('canvas'); cv.className = 'massif'; cv.setAttribute('aria-hidden', 'true'); sec.insertBefore(cv, sec.firstChild);
      var j = new E.Jardin(cv, { especes: th.e, densite: th.d || 64, haut: .97, rayon: th.r, fond: fond(avant), sol: fond(sec), butte: 34, graine: (F.graine || 20) + massifs.length * 7, pousse: 'defile', lent: th.lent, ondes: 1 + (massifs.length % 3) * .5, phase: massifs.length * 1.3 });
      massifs.push({ j: j, sec: sec, page: pg.dataset.page });
    });
  });
  var pied = $('#pied'), cvPied = document.createElement('canvas'); cvPied.className = 'massif'; cvPied.setAttribute('aria-hidden', 'true'); pied.insertBefore(cvPied, pied.firstChild);
  var jPied = new E.Jardin(cvPied, { especes: MELANGE, densite: 66, haut: .97, rayon: [20, 37], fond: fond(heros), sol: fond(pied), butte: 34, graine: (F.graine || 20) + 91, pousse: 'defile', ondes: 1.5, phase: 2 });
  massifs.push({ j: jPied, sec: pied, page: '*' });
  var jardinFin = new E.Jardin($('#jardinFin'), { especes: MELANGE, densite: 84, haut: .96, rayon: [20, 40], fond: fond(pied), butte: 0, graine: 5, pousse: 'defile', papillons: 3 });
  // 06/12 : sur les pages Deuil, Mariages et Plantes, le massif du pied et le jardin de la fin prennent les fleurs de la page
  // (deuil : blanc et feuillage, lent, sans papillons)
  var ESP_PAGE = { deuil: THEMES.deuil, mariages: THEMES.mariage, plantes: THEMES.vert }, espPied = MELANGE;
  function fleursDePage(id) {
    var th = ESP_PAGE[id], es = th ? th.e : MELANGE, dl = id === 'deuil';
    if (es === espPied) return; espPied = es;
    jPied.o.densite = dl ? 46 : 66; jardinFin.o.densite = dl ? 56 : 84; jardinFin.o.papillons = dl ? 0 : 3;
    [jPied, jardinFin].forEach(function (j) { j.o.especes = es; j.o.lent = dl ? 1 : 0; j.pet = []; if (dl) j.pap = []; if (j.L) j.semer(); });
  }

  /* ================= l'ouverture (07/12 : remplace le volet Bonjour) =================
     Le chargement : sur la couleur de l'accueil, un pré de fleurs dessinées (les mêmes fleurs que le site) germe du milieu
     vers les bords et fleurit. Quand les polices et la photo de la page sont prêtes (1 s au moins, 2,5 s au plus), le pré
     s'écarte comme un rideau : chaque moitié file sur le côté avec ses fleurs entières, qui penchent vers le milieu, et
     le site apparaît dans l'ouverture, avec son propre jardin qui finit de fleurir, pendant que le nom monte. Aucun texte, aucun écran
     intermédiaire. ?ouverture=x fige l'image (0 à 1 : le chargement ; 1 à 2 : l'écart), pour les captures. */
  var ouvEl = $('#ouv'), entre = false;
  function entrer() {
    if (entre) return; entre = true; H.classList.add('entre');
    if (jardin.t0 > performance.now()) { jardin.parti = true; jardin.t0 = performance.now() + 120; }
  }
  function attendre(imgs, max) {
    var l = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    imgs.forEach(function (im) {
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 950;
    if (window.matchMedia && matchMedia('(max-width: 700px)').matches) { T_MIN = 600; T_TR = 650; }   /* 10/12 nuit, passe de fond : ouverture plus courte au téléphone */
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    jardin.parti = true; jardin.t0 = performance.now() + 1e8;
    var g = $('.ouv-g', ouvEl), d = $('.ouv-d', ouvEl);
    // si l'on arrive directement sur une page (Deuil, Mariages, Plantes...), le pré prend sa couleur et ses fleurs (deuil : blanc et feuillage)
    var pg = $('.page.active'), bloc0 = pg && $('.heros, .bloc', pg), col = fond(bloc0 || heros), th = ESP_PAGE[active], dl = active === 'deuil';
    ouvEl.style.setProperty('--heros', col);
    var jo = new E.Jardin($('#ouvJardin'), { especes: th ? th.e : MELANGE, densite: dl ? 80 : 118, haut: .93, rayon: [20, 42], fond: col, butte: 0, graine: (F.graine || 11) + 3, pousse: 'auto', germe: 1, vitesse: 2.4, max: 260, lent: dl ? 1 : 0 });
    jo.vu = true; jo.parti = true; jo.t0 = performance.now();
    var t0 = jo.t0, pret = false, tOuv = null, fini = false;
    // la photo du premier écran (l'arche de l'accueil, la photo d'une page) : on attend qu'elle soit décodée
    attendre($$('.page.active img', $('#contenu')).filter(function (im) { return im.getBoundingClientRect().top < innerHeight; }).slice(0, 2), T_MAX).then(function () { pret = true; });
    function doux(k) { return k < .5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2; }
    function ecarter(k) {
      var e = doux(k) * (innerWidth / 2 + 170);
      g.style.transform = 'translate3d(' + (-e).toFixed(1) + 'px,0,0)'; d.style.transform = 'translate3d(' + e.toFixed(1) + 'px,0,0)';
      jo.o.ecart = e; jo.o.trainee = Math.sin(Math.PI * borne(k * 1.15, 0, 1)) * (dl ? .22 : .55);
    }
    function finir() {
      fini = true; H.classList.remove('ouverture'); jo.vu = false;
      var i = E.jardins.indexOf(jo); if (i >= 0) E.jardins.splice(i, 1);
      ouvEl.parentNode.removeChild(ouvEl); if (lenis) lenis.start();
    }
    E.avant(function (t) {
      if (fini) return;
      if (fige != null) {
        // pour les captures : l'âge du pré reste figé ; au-delà de 1, l'écart est figé lui aussi
        jo.t0 = t - Math.min(1, fige) * T_MIN;
        if (fige > 1) { entrer(); ecarter(Math.min(1, fige - 1)); }
        return;
      }
      if (tOuv == null && ((pret && t - t0 >= T_MIN) || t - t0 >= T_MAX)) {
        // le jardin de l'accueil a déjà commencé à pousser derrière le pré : il finit de fleurir quand le pré s'écarte
        tOuv = t; window.OUVERTURE = { debut: t }; jardin.parti = true; jardin.t0 = t - 650;
      }
      if (tOuv == null) return;
      var k = borne((t - tOuv) / T_TR, 0, 1);
      if (k > .08) entrer();
      ecarter(k);
      if (k >= 1) finir();
    });
  }

  /* ================= le défilement doux ================= */
  var lenis = null;
  if (!calme && window.Lenis) { lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.1 }); E.avant(function (t) { lenis.raf(t); }); }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= la tige qui pousse en lisant ================= */
  var tige = $('#tige'), tigeT = $('#tigeT'), tigeF = $('#tigeF'), sections = [], feuillesTige = [], tetesTige = [], secActuelle = -1, bornes = [], docH = 1;
  var TETES = [['bouton', 'rose'], ['rose', 'framboise'], ['pivoine', 'blush'], ['orchidee', 'blanc'], ['anemone', 'lilas'], ['tournesol', 'beurre'], ['marguerite', 'blanc'], ['coquelicot', 'rouge'], ['dahlia', 'corail']];
  var TETES_PAGE = { deuil: [['lys', 'neige'], ['rose', 'blanc'], ['chrysantheme', 'blanc'], ['orchidee', 'blanc'], ['rose', 'ivoire'], ['chrysantheme', 'neige']],
    mariages: [['rose', 'blush'], ['pivoine', 'blanc'], ['renoncule', 'ivoire'], ['rose', 'blanc'], ['pivoine', 'poudre'], ['anemone', 'blanc']] };
  function batirTige() {
    tigeF.textContent = ''; $$('.tf', tige).forEach(function (x) { x.remove(); }); feuillesTige = []; tetesTige = [];
    sections = $$('.page.active .heros, .page.active .bloc').concat([pied]);
    sections.forEach(function (s, i) {
      var TT = TETES_PAGE[active] || TETES, t = TT[(i + IDS.indexOf(active)) % TT.length], el = E.fleurEl(t[0], t[1], innerWidth < 760 ? 12 : 17); tigeF.appendChild(el); tetesTige.push(el);
      if (i) { var f = document.createElement('i'); f.className = 'tf' + (i % 2 ? ' g' : ''); tige.insertBefore(f, tigeF); feuillesTige.push(f); }
    });
    secActuelle = -1; mesureTige();
  }
  function mesureTige() {
    docH = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bornes = sections.map(function (s) { return s.getBoundingClientRect().top + scrollY; });
    feuillesTige.forEach(function (f, i) { f.style.top = borne((bornes[i + 1] - innerHeight * .5) / docH, 0, 1) * 100 + '%'; });
  }

  /* ================= les apparitions ================= */
  var vigie = null, vigieHors = null, vus = {};
  function observer() {
    var els = $$('.page.active .monte, .page.active .plaques, .page.active .pl-mots, .page.active #faits, .page.active .mo-fleurs, .page.active .portes, .page.active .gestes, .page.active .cadre, .page.active .ephem, .page.active .fleurie, .pied .grand');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('vu'); }); return; }
    if (!vigie) vigie = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); if (x.target.id === 'faits') compter(); } });
    }, { threshold: .2, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { if (!el.classList.contains('vu')) vigie.observe(el); });
    if (!vigieHors) vigieHors = new IntersectionObserver(function (es) {
      es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); vus[x.target.id] = x.isIntersecting; if (x.isIntersecting) arrive(x.target.id); });
    }, { rootMargin: '160px 0px' });
    $$('.bloc, .heros, #env, #maArche, #bqScene, #boite').forEach(function (s) { vigieHors.observe(s); });
  }
  var dejaArrive = {};
  function arrive(id) {
    if (dejaArrive[id]) return;
    if (id === 'env') { dejaArrive[id] = 1; setTimeout(function () { env.classList.add('ouverte'); }, 350); }
    if (id === 'maArche') { dejaArrive[id] = 1; setTimeout(pluie, 700); }
    if (id === 'boite') { dejaArrive[id] = 1; setTimeout(function () { if (!boite.classList.contains('ouverte')) boite.click(); }, 900); }
  }
  function compter() {
    $$('#faits b[data-compte]').forEach(function (b, n) {
      var txt = b.dataset.compte, v = parseFloat(txt), de = v > 1000 ? v - 26 : 0, t0 = performance.now() + n * 160, dur = calme ? 500 : 1300;
      (function pas(t) { var k = sortie(borne((t - t0) / dur, 0, 1)); b.textContent = String(Math.round(de + (v - de) * k)); if (k < 1) requestAnimationFrame(pas); else b.textContent = txt; })(performance.now());
    });
  }

  /* les plaques de la rue se balancent */
  $$('.plaque').forEach(function (p) {
    p.addEventListener('click', function () { p.classList.remove('encore'); void p.offsetWidth; p.classList.add('encore'); });
    p.addEventListener('animationend', function () { p.classList.remove('encore'); });
  });

  /* ================= accueil : les fleurs du mois, les portes, la marguerite ================= */
  poserFleurs('.mo-f', function () { return innerWidth < 760 ? 32 : 60; });
  $$('#moFleurs button').forEach(function (b) {
    b.addEventListener('click', function () { b.classList.remove('saute'); void b.offsetWidth; b.classList.add('saute'); });
  });
  poserFleurs('.po-tete', function (el) { return (innerWidth < 760 ? 28 : 58) * (+el.parentNode.style.getPropertyValue('--h') || 1); });
  var paq = $('#paq'), avMot = $('#avMot'), petales = [], effeuille = 0, MOTS = ['Un peu…', 'Beaucoup…', 'Passionnément…', 'À la folie !', 'Pas du tout ?'], NP = 9;
  function dire(t) { avMot.textContent = t; avMot.classList.remove('saute'); void avMot.offsetWidth; avMot.classList.add('saute'); }
  for (var ip = 0; ip < NP; ip++) (function (i) {
    var b = document.createElement('button'), a = i * 360 / NP; b.type = 'button'; b.className = 'pe'; b.style.setProperty('--a', a + 'deg'); b.style.setProperty('--n', i); b.setAttribute('aria-label', 'Détacher un pétale');
    b.addEventListener('click', function () {
      if (b.classList.contains('partie') || b.dataset.vol) return;
      b.dataset.vol = 1; effeuille++;
      var dernier = effeuille >= NP, dir = Math.sin(a * Math.PI / 180) >= 0 ? 1 : -1, ux = Math.sin(a * Math.PI / 180) * 36, uy = -Math.cos(a * Math.PI / 180) * 36;
      dire(dernier ? 'À la folie ! Comme vos clients.' : MOTS[(effeuille - 1) % 5]);
      function fini() { b.classList.add('partie'); delete b.dataset.vol; }
      if (b.animate) b.animate([{ transform: 'translate(0,0) rotate(' + a + 'deg)' }, { transform: 'translate(' + ux + 'px,' + uy + 'px) rotate(' + (a + dir * 24) + 'deg)', offset: .22 }, { transform: 'translate(' + (ux + dir * 46) + 'px,' + (paq.clientHeight * .9) + 'px) rotate(' + (a + dir * 170) + 'deg)', opacity: 0 }], { duration: calme ? 600 : 1050, easing: 'cubic-bezier(.4,0,.7,.6)' }).onfinish = fini; else fini();
      if (dernier) setTimeout(function () { effeuille = 0; petales.forEach(function (p) { p.classList.remove('partie'); p.classList.add('revient'); }); setTimeout(function () { petales.forEach(function (p) { p.classList.remove('revient'); }); dire('Elle a repoussé. Encore ?'); }, 1200); }, 2600);
    });
    paq.insertBefore(b, $('.paq-coeur', paq)); petales.push(b);
  })(ip);

  /* ================= bouquets : on compose ================= */
  var bqScene = $('#bqScene'), bqZone = $('#bqFleurs'), bqCompte = $('#bqCompte'), bqChoix = $('#bqChoix'), posees = [], bqTilt = 0, bqCible = 0, bqOcc = -1, bqPapier = 'kraft';
  // 06/12 : les couleurs de chaque fleur selon l’occasion (1 : je t’aime, en rouge ; 3 : une naissance, en pastel)
  var VAR_OCC = {
    1: { rose: ['rouge', 'framboise'], pivoine: ['framboise', 'rouge'], tulipe: ['rouge'], anemone: ['rouge'], dahlia: ['rouge', 'framboise'], renoncule: ['rouge', 'framboise'], hortensia: ['lilas'], eucalyptus: ['blanc'] },
    3: { rose: ['blush', 'poudre'], pivoine: ['blush', 'blanc'], tulipe: ['blush', 'blanc'], anemone: ['blanc', 'lilas'], dahlia: ['peche', 'blush'], renoncule: ['blush', 'peche'], hortensia: ['bleu', 'lilas'], eucalyptus: ['blanc'] }
  };
  var VARIANTES = { rose: ['framboise', 'rouge', 'blush'], pivoine: ['blush', 'peche', 'blanc'], tulipe: ['beurre', 'corail', 'blush'], anemone: ['blanc', 'lilas'], dahlia: ['corail', 'beurre'], renoncule: ['peche', 'rose', 'corail'], hortensia: ['bleu', 'lilas'], eucalyptus: ['blanc'] };
  var PLACES = [[0, .2, 1.05], [-.56, .22, .98], [.56, .22, .98], [-.25, .35, .95], [.25, .35, .95], [-.74, .37, .88], [.74, .37, .88], [0, .47, .9], [-.44, .49, .86], [.44, .49, .86], [-.86, .5, .78], [.86, .5, .78]];
  function poserTige(k, depuis) {
    var p = posees[k], pl = PLACES[k], W = bqScene.clientWidth, Hs = bqScene.clientHeight, face = E.ESPECES[p.esp].face;
    if (!W) return;
    var r = W * .122 * pl[2] * (face ? 1 : p.esp === 'eucalyptus' ? .52 : .8), dist = pl[1] * W * (face ? 1 : .78);
    var x = W * .5 + Math.sin(pl[0]) * dist, y = Hs * .585 - Math.cos(pl[0]) * dist, el = E.fleurEl(p.esp, p.teinte, r);
    var ax = +el.dataset.ax, ay = +el.dataset.ay, rot = face ? pl[0] * .5 : pl[0];
    el.style.left = (x - ax) + 'px'; el.style.top = (y - ay) + 'px'; el.style.transformOrigin = ax + 'px ' + ay + 'px'; el.style.transform = 'rotate(' + rot + 'rad)';
    el.style.zIndex = face ? 20 - k : 2;
    bqZone.appendChild(el); p.el = el;
    if (depuis && el.animate) {
      var b = depuis.getBoundingClientRect(), s = bqScene.getBoundingClientRect(), dx = b.left + b.width / 2 - (s.left + x), dy = b.top + b.height / 2 - (s.top + y);
      el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (rot - 1.4) + 'rad) scale(.35)' }, { transform: 'translate(0,0) rotate(' + rot + 'rad) scale(1)' }], { duration: calme ? 380 : 720, easing: 'cubic-bezier(.3,1.3,.5,1)' });
      bqCible = (x < W / 2 ? -1 : 1) * 4;
    }
  }
  function listeBouquet() {
    var n = {}, ordre = []; posees.forEach(function (p) { if (!n[p.esp]) { n[p.esp] = 0; ordre.push(p.esp); } n[p.esp]++; });
    return ordre.map(function (es) { var t = TIGES.filter(function (x) { return x[0] === es; })[0]; return n[es] + ' ' + (n[es] > 1 ? t[3] : t[2].toLowerCase()); }).join(', ');
  }
  function direBouquet(plein) {
    if (!posees.length) { bqCompte.textContent = 'Le papier attend ses fleurs.'; return; }
    bqCompte.textContent = (plein ? 'Il est plein, et il est beau : ' : posees.length + (posees.length > 1 ? ' tiges : ' : ' tige : ')) + listeBouquet() + '.';
  }
  TIGES.forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tig'; b.appendChild(E.fleurEl(t[0], t[1], 22)); var s = document.createElement('span'); s.textContent = t[2]; b.appendChild(s);
    b.addEventListener('click', function () {
      if (posees.length >= PLACES.length) { direBouquet(true); if (bqScene.animate) bqScene.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 380 }); return; }
      var v0 = VARIANTES[t[0]], v = (VAR_OCC[bqOcc] && VAR_OCC[bqOcc][t[0]]) || v0, k = posees.length, nb = posees.filter(function (p) { return p.esp === t[0]; }).length;
      posees.push({ esp: t[0], teinte: v[nb % v.length], t0: v0[nb % v0.length] });
      poserTige(k, b); direBouquet(posees.length >= PLACES.length); ecrire();
    });
    bqChoix.appendChild(b);
  });
  $('#bqVider').addEventListener('click', function () {
    posees.forEach(function (p, i) {
      var el = p.el; if (!el) return;
      if (el.animate) el.animate([{ transform: el.style.transform }, { transform: 'translate(' + (i % 2 ? 60 : -60) + 'px,340px) rotate(' + (i % 2 ? 2 : -2) + 'rad)', opacity: 0 }], { duration: 620, delay: i * 35, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).onfinish = function () { el.remove(); };
      else el.remove();
    });
    posees = []; direBouquet(); ecrire();
  });
  var bqMot = $('#bqMot');
  function carteMot() { $('#bqCarte').textContent = bqMot.value.trim() || (bqOcc >= 0 ? OCCAS[bqOcc][1] : 'Pour toi'); }
  bqMot.addEventListener('input', function () { carteMot(); ecrire(); });
  $$('#bqPap button').forEach(function (b) { b.addEventListener('click', function () { bqPapier = b.dataset.p; $$('#bqPap button').forEach(function (x) { x.classList.toggle('on', x === b); }); bqScene.className = 'bq-scene pap-' + bqPapier; ecrire(); }); });
  function recolorer() {
    var V = VAR_OCC[bqOcc], cpt = {};
    posees.forEach(function (p) { if (p.t0 == null) p.t0 = p.teinte; cpt[p.esp] = (cpt[p.esp] || 0) + 1; p.teinte = V && V[p.esp] ? V[p.esp][(cpt[p.esp] - 1) % V[p.esp].length] : p.t0; });
    rebatirBouquet();
    $$('.tig', bqChoix).forEach(function (b, i) { var t = TIGES[i], c = b.querySelector('canvas'); if (c) b.replaceChild(E.fleurEl(t[0], V && V[t[0]] ? V[t[0]][0] : t[1], 22), c); });
  }
  $$('#bqOcc button').forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.i; bqOcc = bqOcc === i ? -1 : i; $$('#bqOcc button').forEach(function (x) { x.classList.toggle('on', +x.dataset.i === bqOcc); }); recolorer(); carteMot(); ecrire(); }); });
  bqScene.addEventListener('pointermove', function (ev) { var r = bqScene.getBoundingClientRect(); bqCible = ((ev.clientX - r.left) / r.width - .5) * 9; });
  bqScene.addEventListener('pointerleave', function () { bqCible = 0; });
  [['rose', 'framboise'], ['pivoine', 'blush'], ['renoncule', 'peche'], ['eucalyptus', 'blanc'], ['dahlia', 'corail']].forEach(function (t) { posees.push({ esp: t[0], teinte: t[1] }); });
  direBouquet();
  function rebatirBouquet() { bqZone.textContent = ''; posees.forEach(function (p, k) { poserTige(k); }); }
  var bqToucheVisiteur = false;
  bqChoix.addEventListener('click', function () { bqToucheVisiteur = true; });

  /* gestes pour qu'il tienne */
  poserFleurs('.ge-f', function () { return innerWidth < 760 ? 26 : 40; });

  /* ================= plantes : les feuilles se déroulent, la fenêtre et sa lumière ================= */
  var plScene = $('#plScene'), feuilles = [], orchidees = 0, plP = 0;
  var FEUILLES = [[3, 86, -60, 1], [1, 60, -66, 1.1], [8, 31, -46, .95], [97, 88, 58, 1], [99, 60, 64, 1.05], [92, 29, 44, .9], [24, 6, -22, .8], [78, 5, 20, .8]];
  var SPOTS = [[20, 19], [80, 17], [50, 3], [5, 44], [95, 42], [9, 70], [91, 72]];
  function batirPlantes() {
    $$('.pf,.po', plScene).forEach(function (x) { x.remove(); }); feuilles = [];
    var W = plScene.clientWidth, Hs = plScene.clientHeight; if (!W) return;
    FEUILLES.forEach(function (f, i) {
      var el = E.fleurEl('feuille', 'blanc', W * .13 * f[3], 'pf'), ax = +el.dataset.ax, ay = +el.dataset.ay;
      el.style.left = (W * f[0] / 100 - ax) + 'px'; el.style.top = (Hs * f[1] / 100 - ay) + 'px'; el.style.transformOrigin = ax + 'px ' + ay + 'px';
      var o = { el: el, a: f[2], v: 0, x: 0, i: i }; feuilles.push(o);
      function secoue() { o.v += (f[2] < 0 ? -1 : 1) * 260; ouvrirOrchidee(); }
      el.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') secoue(); }); el.addEventListener('click', secoue);
      plScene.appendChild(el);
    });
    for (var k = 0; k < orchidees; k++) poserOrchidee(k, true);
  }
  function poserOrchidee(k, direct) {
    var s = SPOTS[k], W = plScene.clientWidth, el = E.fleurEl('orchidee', k % 3 === 1 ? 'blush' : 'blanc', W * (.075 + (k % 2) * .012), 'po');
    el.style.left = s[0] + '%'; el.style.top = s[1] + '%'; el.style.setProperty('--r', (k % 2 ? 14 : -12) + 'deg'); el.style.zIndex = 5; plScene.appendChild(el);
    if (direct) el.classList.add('on'); else requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
  }
  var dernOrch = 0;
  function ouvrirOrchidee() { var t = performance.now(); if (orchidees >= SPOTS.length || t - dernOrch < 450) return; dernOrch = t; poserOrchidee(orchidees++); }
  var luFen = $('#luFen'), luRep = $('#luRep');
  function lumiere(i) {
    var l = LUMIERES[i];
    $$('#luChoix button').forEach(function (b) { var on = +b.dataset.l === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    luFen.className = 'lu-fenetre l' + i;
    luRep.innerHTML = fr('<p class="lu-dit">' + e(l[2]) + '</p><ul>' + l[3].map(function (x, k) { return '<li style="--n:' + k + '">' + e(x) + '</li>'; }).join('') + '</ul><p class="petit">Des idées pour commencer&nbsp;: à la boutique, on regarde ensemble votre pièce.</p>');
  }
  $$('#luChoix button').forEach(function (b) { b.addEventListener('click', function () { lumiere(+b.dataset.l); }); });
  lumiere(1);
  (function () { var p = $('.lu-plante'); p.appendChild(E.fleurEl('feuille', 'blanc', 34)); var p2 = E.fleurEl('feuille', 'blanc', 28); p2.className += ' f2'; p.appendChild(p2); var p3 = E.fleurEl('orchidee', 'blanc', 16); p3.className += ' f3'; p.appendChild(p3); })();

  /* ================= mariages : l'arche fleurie, les pétales, la date ================= */
  var maArche = $('#maArche'), fleursArche = [], maP = -1;
  var ARCHE = [['rose', 'blanc', 1.05], ['eucalyptus', 'blanc', .5], ['pivoine', 'blush', 1.15], ['anemone', 'blanc', .95], ['feuille', 'blanc', .5], ['rose', 'blush', 1.1], ['pivoine', 'blanc', 1.2], ['eucalyptus', 'blanc', .5], ['renoncule', 'ivoire', 1], ['gypsophile', 'blanc', .8]];
  function batirArche() {
    fleursArche.forEach(function (f) { f.el.remove(); }); fleursArche = [];
    var W = maArche.clientWidth, Hs = maArche.clientHeight; if (!W) return;
    var R = W / 2, cote = Hs - R, arc = Math.PI * R, tot = 2 * cote + arc, n = W < 300 ? 19 : 23, rnd = E.alea(31);
    for (var i = 0; i < n; i++) {
      var s = (i + .5) / n * tot, x, y, nx, ny;
      if (s < cote) { x = 0; y = Hs - s; nx = -1; ny = 0; }
      else if (s < cote + arc) { var a = Math.PI - (s - cote) / R; x = R + Math.cos(a) * R; y = R - Math.sin(a) * R; nx = Math.cos(a); ny = -Math.sin(a); }
      else { x = W; y = R + (s - cote - arc); nx = 1; ny = 0; }
      var t = ARCHE[i % ARCHE.length], face = E.ESPECES[t[0]].face, dehors = (rnd() - .35) * W * .06, el = E.fleurEl(t[0], t[1], W * .1 * t[2] * (.88 + rnd() * .24), 'af');
      var ax = +el.dataset.ax, ay = +el.dataset.ay, rot = face ? (rnd() - .5) * .8 : Math.atan2(ny, nx) + Math.PI / 2 + (rnd() - .5) * .5;
      el.style.left = (x + nx * dehors - ax) + 'px'; el.style.top = (y + ny * dehors - ay) + 'px'; el.style.transformOrigin = ax + 'px ' + ay + 'px'; el.style.zIndex = face ? 3 : 2;
      el.style.transform = 'scale(0)'; maArche.appendChild(el); fleursArche.push({ el: el, rot: rot, ordre: 1 - Math.abs(2 * (i + .5) / n - 1), s: -1 });
    }
    maP = -1;
  }
  var COUL_PETALES = ['#ffffff', '#fde3df', '#f6d1cc', '#fbf1dc', '#ffffff', '#f4a9b3'];
  function pluie() {
    var z = $('#maPluie'), Hs = z.clientHeight, L = z.clientWidth, n = calme ? 22 : (L < 700 ? 30 : 46);
    if (!L) return;
    for (var i = 0; i < n; i++) (function (i) {
      var p = document.createElement('i'), x = Math.random() * L, taille = .8 + Math.random() * .9;
      p.style.left = x + 'px'; p.style.background = COUL_PETALES[i % COUL_PETALES.length]; p.style.width = 22 * taille + 'px'; p.style.height = 15 * taille + 'px';
      z.appendChild(p);
      if (!p.animate) { p.remove(); return; }
      var dx = (Math.random() - .5) * 260, r0 = Math.random() * 360;
      p.animate([{ transform: 'translate(0,0) rotate(' + r0 + 'deg)' }, { transform: 'translate(' + dx * .5 + 'px,' + Hs * .5 + 'px) rotate(' + (r0 + 300) + 'deg)' }, { transform: 'translate(' + dx + 'px,' + (Hs + 60) + 'px) rotate(' + (r0 + 620) + 'deg)' }],
        { duration: (2600 + Math.random() * 2600) * (Hs > 900 ? 1.25 : 1), delay: Math.random() * 1100, easing: 'cubic-bezier(.35,.1,.7,.9)', fill: 'backwards' }).onfinish = function () { p.remove(); };
    })(i);
  }
  $('#maLancer').addEventListener('click', pluie);
  var mdDate = $('#mdDate'), mdCarte = $('#mdCarte'), dateMariage = null;
  mdDate.min = jour0.getFullYear() + '-' + ('0' + (jour0.getMonth() + 1)).slice(-2) + '-' + ('0' + jour0.getDate()).slice(-2);
  mdDate.addEventListener('change', function () {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(mdDate.value); if (!m) return;
    var d = new Date(+m[1], +m[2] - 1, +m[3]); if (d < jour0) return;
    dateMariage = d;
    var j = Math.round((d - jour0) / 864e5), mois = Math.floor(j / 30.44), sem = Math.floor(j / 7);
    var conseil = mois < 2 ? 'C’est bientôt. Appelez vite&nbsp;: on regarde ensemble ce qui est possible.' : mois <= 6 ? 'C’est le bon moment pour en parler et fixer un premier rendez-vous.' : 'Vous êtes en avance, et c’est parfait&nbsp;: les plus belles dates se réservent tôt.';
    var fl = MOIS[d.getMonth()];
    mdCarte.innerHTML = fr('<p class="md-k">Le ' + d.getDate() + ' ' + MOIS_NOMS[d.getMonth()] + ' ' + d.getFullYear() + '</p><p class="md-n"><b>' + (mois >= 2 ? mois : sem) + '</b><span>' + (mois >= 2 ? 'mois' : (sem > 1 ? 'semaines' : 'semaine')) + '<br>avant le grand jour</span></p>' +
      '<p class="md-c">' + conseil + '</p><p class="md-s">En ' + MOIS_NOMS[d.getMonth()] + ', de saison&nbsp;: ' + fl.map(function (x) { return x[0].toLowerCase(); }).join(', ') + '.</p><div class="md-fleurs"></div>' +
      '<a class="bt sombre" href="#commander" data-pour="mariage">Préparer ma demande</a>');
    var z = $('.md-fleurs', mdCarte); fl.forEach(function (x, i) { var s = document.createElement('span'); s.style.setProperty('--n', i); s.appendChild(E.fleurEl(x[1], x[2], innerWidth < 760 ? 20 : 26)); z.appendChild(s); });
    choisir('pour', 'mariage'); ecrire();
  });

  /* ================= deuil : la couronne ================= */
  var deCouronne = $('#deCouronne'), deTour = $('#deTour'), fleursCouronne = [], deP = -1;
  var COURONNE = [['lys', 'neige', 1.15], ['eucalyptus', 'blanc', .5], ['rose', 'blanc', 1], ['feuille', 'blanc', .55], ['chrysantheme', 'blanc', .95], ['eucalyptus', 'blanc', .5], ['rose', 'ivoire', .95], ['feuille', 'blanc', .55]];
  function batirCouronne() {
    deTour.textContent = ''; fleursCouronne = [];
    var W = deCouronne.clientWidth; if (!W) return;
    var R = W * .425, n = 24;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 - Math.PI / 2, t = COURONNE[i % COURONNE.length], face = E.ESPECES[t[0]].face, rr = R + (face ? (i % 3 - 1) * W * .012 : -W * .01);
      var el = E.fleurEl(t[0], t[1], W * .082 * t[2], 'cf'), ax = +el.dataset.ax, ay = +el.dataset.ay;
      el.style.transformOrigin = ax + 'px ' + ay + 'px'; el.style.zIndex = face ? 3 : 2; el.style.transform = 'scale(0)'; deTour.appendChild(el);
      fleursCouronne.push({ el: el, x: Math.cos(a) * rr - ax, y: Math.sin(a) * rr - ay, rot: face ? i * .7 : a + Math.PI + .25, ordre: i / n, s: -1 });
    }
    deP = -1;
  }

  /* ================= cadeaux : la boîte, l'éphéméride ================= */
  var boite = $('#boite'), boiteFleurs = $('#boiteFleurs');
  [['pivoine', 'blush', -52, 120], ['dahlia', 'corail', -33, 176], ['rose', 'framboise', -14, 138], ['anemone', 'lilas', 3, 196], ['marguerite', 'blanc', 20, 146], ['hortensia', 'bleu', 37, 180], ['cosmos', 'rose', 55, 116]].forEach(function (f, i) {
    var w = document.createElement('span'); w.className = 'bf'; w.style.setProperty('--a', f[2] + 'deg'); w.style.setProperty('--h', f[3] + 'px'); w.style.setProperty('--d', (Math.abs(i - 3) * .07) + 's');
    w.appendChild(document.createElement('u')); w.appendChild(E.fleurEl(f[0], f[1], 36)); boiteFleurs.appendChild(w);
  });
  boite.addEventListener('click', function () { var o = boite.classList.toggle('ouverte'); $('#boiteIndice').textContent = o ? 'Et voilà. Retouchez-la pour la refermer.' : 'Touchez la boîte.'; });
  poserFleurs('.ep-f', function () { return innerWidth < 760 ? 30 : 40; });
  var ephem = $('#ephem'), epPages = $$('.ep-page', ephem), epIci = 0;
  function epMontrer() { epPages.forEach(function (p, i) { p.classList.toggle('partie', i < epIci); p.style.setProperty('--k', i - epIci); }); }
  $('#feSuite').addEventListener('click', function () {
    if (epIci >= epPages.length - 1) { epIci = 0; epMontrer(); return; }
    var p = epPages[epIci]; epIci++;
    if (p.animate && !calme) p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(-30px,-60px) rotate(-14deg)', opacity: 1, offset: .3 }, { transform: 'translate(-120px,420px) rotate(-38deg)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.4,0,.6,1)' });
    epMontrer();
  });
  $('#feRetour').addEventListener('click', function () { epIci = 0; epMontrer(); });
  ephem.addEventListener('click', function (ev) { if (ev.target.closest('.ep-page')) $('#feSuite').click(); });
  epMontrer();

  /* ================= commander : l'enveloppe, la demande ================= */
  var env = $('#env'), envCarte = $('#envCarte');
  var AUJH = HOR ? HOR[MAINT.j] : null;
  function plagesTxt(pl) { return pl && pl.length ? pl.map(function (x) { return heure(x[0]) + ' à ' + heure(x[1]); }).join(', ') : 'fermé'; }
  var CARTES = {
    tel: '<small>Le plus simple</small><h3>Appelez ' + e(qui || 'la boutique') + '</h3><p>Dites pour qui, pour quand, et ce que vous avez en tête.</p>' + (tel ? '<a class="gros" ' + telLien + '>' + e(tel) + '</a>' : '<p>' + EX + '</p>'),
    boutique: '<small>Sur place</small><h3>Passez à la boutique</h3><p>' + e(adr ? adr + ', ' + ville : ville) + '.' + (AUJH ? ' Aujourd’hui, ' + JOURS[MAINT.j].toLowerCase() + '&nbsp;: ' + plagesTxt(AUJH) + '.' : '') + '</p><p><a href="' + e(carteLien) + '" target="_blank" rel="noopener">Voir l’itinéraire</a></p>',
    livraison: '<small>Chez vous, chez eux</small><h3>Livré ou à retirer</h3><p>Communes livrées&nbsp;: ' + (F.communes && F.communes.length ? e(F.communes.join(', ')) : EX) + '</p><p>Frais de livraison&nbsp;: ' + EX + '</p>'
  };
  function carteEnv(k) { envCarte.innerHTML = fr(CARTES[k]); }
  carteEnv('tel');
  $$('#coChoix button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#coChoix button').forEach(function (x) { x.classList.toggle('on', x === b); });
      dejaArrive.env = 1; env.classList.remove('ouverte');
      setTimeout(function () { carteEnv(b.dataset.co); env.classList.add('ouverte'); }, calme ? 200 : 520);
    });
  });
  var CHOIX = { pour: '', quand: '', couleurs: [], budget: '' };
  function choisir(cle, v) {
    var g = $('.puces[data-cle="' + cle + '"]'); if (!g) return;
    if (g.dataset.multi) { var i = CHOIX[cle].indexOf(v); if (i >= 0) CHOIX[cle].splice(i, 1); else CHOIX[cle].push(v); }
    else CHOIX[cle] = CHOIX[cle] === v && v !== 'mariage' ? '' : v;
    $$('button', g).forEach(function (b) { b.classList.toggle('on', g.dataset.multi ? CHOIX[cle].indexOf(b.dataset.v) >= 0 : CHOIX[cle] === b.dataset.v); });
    $('#dmDate').hidden = CHOIX.quand !== 'date';
    if (cle === 'pour' && (v === 'deuil' || v === 'mariage') && CHOIX.pour === v && !CHOIX.couleurs.length) choisir('couleurs', 'blanc');
  }
  $$('.dm-form .puces button').forEach(function (b) { b.addEventListener('click', function () { choisir(b.parentNode.dataset.cle, b.dataset.v); ecrire(); }); });
  $('#dmDate').addEventListener('change', ecrire); $('#dmNom').addEventListener('input', ecrire);
  function dateTxt(d) { return d.getDate() + ' ' + MOIS_NOMS[d.getMonth()]; }
  function message() {
    var l = ['Bonjour' + (qui ? ' ' + qui : '') + ','], pour = CHOIX.pour;
    var quoi = pour === 'deuil' ? 'des fleurs pour un deuil' : pour === 'mariage' ? 'des fleurs pour notre mariage' + (dateMariage ? ', le ' + dateTxt(dateMariage) + ' ' + dateMariage.getFullYear() : '') : pour === 'pro' ? 'des fleurs pour mon entreprise' : 'un bouquet' + (pour === 'offrir' ? ' à offrir' : pour === 'moi' ? ' pour moi' : '');
    if (bqOcc >= 0 && pour !== 'deuil' && pour !== 'mariage') quoi += ', ' + OCCAS[bqOcc][2];
    var q = CHOIX.quand === 'date' ? (/^\d{4}-\d\d-\d\d$/.test($('#dmDate').value) ? 'pour le ' + dateTxt(new Date($('#dmDate').value + 'T12:00')) : 'pour une date à fixer') : CHOIX.quand ? 'pour ' + CHOIX.quand : '';
    l.push('je voudrais ' + quoi + (q ? ', ' + q : '') + '.');
    if (bqToucheVisiteur && posees.length && pour !== 'deuil') l.push('L’idée : ' + listeBouquet() + ', dans un papier ' + { kraft: 'kraft', blanc: 'blanc', rose: 'rose poudré' }[bqPapier] + '.');
    if (CHOIX.couleurs.length) l.push('Les couleurs : ' + CHOIX.couleurs.join(', ') + '.');
    if (CHOIX.budget) l.push('Budget : ' + CHOIX.budget + '.');
    var mot = bqMot.value.trim(); if (mot) l.push('Sur la carte : « ' + mot + ' ».');
    var n = $('#dmNom').value.trim(); l.push('Merci ! ' + (n || ''));
    return l.join('\n').trim();
  }
  function ecrire() {
    var m = message(); $('#dmTexte').textContent = m;
    var s = $('#dmSms'); if (s) s.href = 'sms:' + mobile + '?&body=' + encodeURIComponent(m);
    var ml = $('#dmMail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Une demande de fleurs') + '&body=' + encodeURIComponent(m);
  }
  $('#bqDemande').addEventListener('click', function () { if (!CHOIX.pour) choisir('pour', 'offrir'); ecrire(); });
  document.addEventListener('click', function (ev) { var a = ev.target.closest && ev.target.closest('[data-pour]'); if (a) { if (CHOIX.pour !== a.dataset.pour) choisir('pour', a.dataset.pour); ecrire(); } });
  ecrire();

  /* ================= horaires ================= */
  (function () {
    var ul = $('#hor'), ouvert = false, prochain = '';
    [1, 2, 3, 4, 5, 6, 0].forEach(function (j) {
      var li = document.createElement('li'); if (j === MAINT.j) li.className = 'auj';
      li.innerHTML = fr('<span>' + JOURS[j] + (j === MAINT.j ? ', aujourd’hui' : '') + '</span><b>' + (HOR ? (HOR[j] && HOR[j].length ? HOR[j].map(function (x) { return heure(x[0]) + ' à ' + heure(x[1]); }).join('<br>') : 'Fermé') : EX) + '</b>');
      ul.appendChild(li);
    });
    if (HOR) {
      var auj = HOR[MAINT.j] || [];
      auj.forEach(function (x) { if (MAINT.h >= x[0] && MAINT.h < x[1]) { ouvert = true; prochain = 'jusqu’à ' + heure(x[1]); } });
      if (!ouvert) {
        var plus2 = auj.filter(function (x) { return x[0] > MAINT.h; })[0];
        if (plus2) prochain = 'ouvre à ' + heure(plus2[0]);
        else for (var k = 1; k <= 7; k++) { var jj = (MAINT.j + k) % 7; if (HOR[jj] && HOR[jj].length) { prochain = 'rouvre ' + (k === 1 ? 'demain' : JOURS[jj].toLowerCase()) + ' à ' + heure(HOR[jj][0][0]); break; } }
      }
      $('#etatT').textContent = ouvert ? 'Ouvert en ce moment' : 'Fermé pour l’instant';
      $('#etatS').textContent = fr(prochain);
    } else { $('#etatT').textContent = 'Vos horaires'; $('#etatS').textContent = 'la fleur s’ouvre quand la boutique est ouverte'; }
    $('#etatF').appendChild(!HOR || ouvert ? E.fleurEl('anemone', 'rose', 30) : E.fleurEl('bouton', 'rose', 26));
  })();

  /* ================= les pages et le massif qui les emporte ================= */
  var active = 'accueil', passage = $('#passage'), paVolet = $('#paVolet'), paCrete = $('#paCrete'), enPassage = false;
  function batirCrete() {
    paCrete.textContent = '';
    var W = innerWidth, n = Math.ceil(W / (W < 760 ? 62 : 96)) + 1, rnd = E.alea(77);
    for (var i = 0; i < n; i++) {
      var t = MELANGE[Math.floor(rnd() * MELANGE.length)], esp = E.ESPECES[t[0]].face ? t[0] : 'rose', r = (W < 760 ? 30 : 46) * (.8 + rnd() * .45);
      var el = E.fleurEl(esp, t[2][Math.floor(rnd() * t[2].length)], r);
      el.style.left = (i / (n - 1) * 100) + '%'; el.style.top = (rnd() * 22 - 8) + 'px'; el.style.transform = 'translate(-50%,-50%) rotate(' + (rnd() - .5) + 'rad)';
      paCrete.appendChild(el);
    }
  }
  function lirePage() { var id = decodeURIComponent((location.hash || '#accueil').slice(1)).split('?')[0] || 'accueil'; return IDS.indexOf(id) >= 0 ? id : 'accueil'; }
  function montrer(id, anime) {
    var p = PAGES[IDS.indexOf(id)];
    var faire = function () {
      active = id;
      $$('.page').forEach(function (pg) { pg.classList.toggle('active', pg.dataset.page === id); });
      $$('a[data-lien]').forEach(function (l) { if (l.dataset.lien === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
      document.body.className = 'sur-' + id;
      var blocs = $$('.heros, .bloc', $('.page[data-page="' + id + '"]')); jPied.o.fond = fond(blocs[blocs.length - 1]); fleursDePage(id); jPied.poser();
      document.title = (id === 'accueil' ? '' : p.nom + ' : ') + (F.titre || nom);
      enHaut(); toutBatir(); if (lenis) lenis.resize(); observer(); E.reveiller(); yVu = -1;
    };
    if (!anime || calme || enPassage) { faire(); return; }
    enPassage = true; if (lenis) lenis.stop();
    var pg = $('.page[data-page="' + id + '"]');
    paVolet.style.background = fond($('.heros, .bloc', pg)); paVolet.style.setProperty('--pa', paVolet.style.background);
    paVolet.style.color = getComputedStyle($('.heros, .bloc', pg)).color;
    $('.pa-mot b', passage).textContent = p.nom; $('.pa-k', passage).textContent = p.dit || nom;
    passage.classList.add('actif');
    var vh = innerHeight, D = 140;
    var VK = window.matchMedia && matchMedia('(max-width: 700px)').matches ? 0.6 : 1;   /* 10/12 : volet de changement de page plus court au téléphone */
    var entree = paVolet.animate([{ transform: 'translate3d(0,' + (vh + D) + 'px,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: 700 * VK, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' });
    $$('.fl', paCrete).forEach(function (f, i) { f.animate([{ transform: f.style.transform + ' scale(.2)' }, { transform: f.style.transform + ' scale(1)' }], { duration: 760 * VK, delay: (i % 5) * 40 * VK, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }); });
    entree.onfinish = function () {
      faire();
      setTimeout(function () {
        var sortieA = paVolet.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,' + (-vh - D - 40) + 'px,0)' }], { duration: 720 * VK, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' });
        sortieA.onfinish = function () { passage.classList.remove('actif'); paVolet.getAnimations().forEach(function (a) { a.cancel(); }); enPassage = false; if (lenis) lenis.start(); };
      }, 300 * VK);
    };
  }
  window.addEventListener('hashchange', function () { fermerMenu(); montrer(lirePage(), true); });
  var menu = $('#menu'), bMenu = $('#btMenu'), menuJardin = null;
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false'); if (lenis && !enPassage) lenis.start(); }
  bMenu.addEventListener('click', function () {
    menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    if (!menuJardin) menuJardin = new E.Jardin($('#menuJardin'), { especes: MELANGE, densite: 70, haut: .95, rayon: [16, 30], fond: fond(menu), butte: 0, graine: 9, pousse: 'auto', papillons: 1 });
    else { menuJardin.parti = false; menuJardin.fl.forEach(function (f) { f.g = 0; }); }
    menuJardin.mesure();
  });
  $('#fermerMenu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest ? ev.target.closest('a[href^="#"]') : null; if (!l) return;
    var id = l.getAttribute('href').slice(1);
    if (id === 'contenu') return;
    if (id === active || (id === lirePage() && id !== active)) { ev.preventDefault(); fermerMenu(); if (id === active) { if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo(0, 0); } else montrer(id, true); }
  });

  /* ================= le défilement : tout lire, puis tout écrire ================= */
  var glisses = [], yVu = -1, hVu = -1, lVu = innerWidth, tic = 0;
  function lister() { glisses = $$('.page.active [data-glisse]').map(function (f) { return { f: f, img: $('img', f) }; }).filter(function (g) { return g.img; }); }
  var navs = [];
  function defile() {
    var y = scrollY, vh = innerHeight, i, r;
    var th = tige.clientHeight, hm = [], rf = null, rg = [], rp = null, ra = null, rc = null;
    for (i = 0; i < massifs.length; i++) hm[i] = (massifs[i].page === active || massifs[i].page === '*') && massifs[i].j.vu ? massifs[i].sec.getBoundingClientRect().top : null;
    if (jardinFin.vu) rf = jardinFin.cv.getBoundingClientRect();
    for (i = 0; i < glisses.length; i++) rg[i] = glisses[i].f.getBoundingClientRect();
    if (active === 'plantes') rp = plScene.getBoundingClientRect();
    if (active === 'mariages') ra = maArche.getBoundingClientRect();
    if (active === 'deuil') rc = deCouronne.getBoundingClientRect();
    var p = borne(y / docH, 0, 1);
    tigeT.style.transform = 'scaleY(' + p + ')'; tigeF.style.transform = 'translateY(' + p * th + 'px) rotate(' + y * .25 + 'deg)';
    for (i = 0; i < feuillesTige.length; i++) feuillesTige[i].classList.toggle('on', y >= bornes[i + 1] - vh * .5);
    var act = 0; for (i = 0; i < bornes.length; i++) if (y + vh * .5 >= bornes[i]) act = i;
    if (act !== secActuelle) { secActuelle = act; tetesTige.forEach(function (t, k) { t.classList.toggle('on', k === act); }); }
    for (i = 0; i < massifs.length; i++) { if (hm[i] == null) continue; massifs[i].j.cible = borne((vh - hm[i] + massifs[i].j.H) / (massifs[i].j.H + vh * .2), 0, 1); }
    if (rf) jardinFin.cible = borne((vh - rf.top) / (rf.height * .75), 0, 1);
    for (i = 0; i < glisses.length; i++) {
      r = rg[i]; var dedans = !(r.bottom < -50 || r.top > vh + 50);
      if (dedans !== glisses[i].bouge) { glisses[i].bouge = dedans; glisses[i].img.classList.toggle('bouge', dedans); }
      if (!dedans) continue;
      glisses[i].img.style.transform = 'translate3d(0,' + (-borne((r.top + r.height / 2 - vh / 2) / vh, -1, 1) * 6.5).toFixed(2) + '%,0)';
    }
    if (rp) plP = borne((vh * .92 - rp.top) / (vh * .55), 0, 1);
    if (ra && ra.bottom > -100 && ra.top < vh + 100) {
      var pa = borne((vh * .98 - ra.top) / (vh * .7), 0, 1);
      if (Math.abs(pa - maP) > .004) { maP = pa; fleursArche.forEach(function (f) { var s = rebond(borne((pa * 1.3 - f.ordre) / .3, 0, 1)); if (Math.abs(s - f.s) > .003) { f.s = s; f.el.style.transform = 'rotate(' + f.rot + 'rad) scale(' + s.toFixed(3) + ')'; } }); }
    }
    if (rc && rc.bottom > -100 && rc.top < vh + 100) {
      var pc = borne((vh * .98 - rc.top) / (vh * .75), 0, 1);
      if (Math.abs(pc - deP) > .004) { deP = pc; fleursCouronne.forEach(function (f) { var s = sortie(borne((pc * 1.25 - f.ordre) / .25, 0, 1)); if (Math.abs(s - f.s) > .003) { f.s = s; f.el.style.transform = 'translate(' + f.x.toFixed(1) + 'px,' + f.y.toFixed(1) + 'px) rotate(' + f.rot + 'rad) scale(' + s.toFixed(3) + ')'; } }); }
    }
  }
  E.chaqueImage(function (t, dt) {
    // une fois de temps en temps même sans défilement : un jardin qui vient d'entrer à l'écran reçoit sa hauteur
    if (scrollY !== yVu || innerHeight !== hVu || ++tic % 20 === 0) { yVu = scrollY; hVu = innerHeight; defile(); }
    var tt = t / 1000, i;
    if (active === 'bouquets' && vus.bqScene !== false) { bqTilt += (bqCible + Math.sin(tt * 1.1) * 1.3 * (calme ? .4 : 1) - bqTilt) * Math.min(1, dt * 5); bqCible *= Math.pow(.3, dt); bqZone.style.transform = 'rotate(' + bqTilt.toFixed(2) + 'deg)'; }
    if (active === 'plantes') for (i = 0; i < feuilles.length; i++) {
      var f = feuilles[i], o = sortie(borne((plP - i * .07) / .45, 0, 1));
      f.v += (-f.x * 70 - f.v * 5) * dt; f.x += f.v * dt;
      f.el.style.transform = 'rotate(' + (f.a * o + Math.sin(tt * 1.2 + i * 1.7) * 3.2 * (calme ? .4 : 1) + f.x).toFixed(2) + 'deg) scale(' + (.2 + .8 * o).toFixed(3) + ')';
    }
  });

  /* ================= mesures ================= */
  var bati = {};
  function toutBatir() {
    ajusterTitre(); heroZone.t = -1e9;
    if (active === 'plantes') batirPlantes();
    if (active === 'mariages') batirArche();
    if (active === 'deuil') batirCouronne();
    if (active === 'bouquets') rebatirBouquet();
    lister(); batirTige();
  }
  var attente;
  addEventListener('resize', function () {
    clearTimeout(attente);
    attente = setTimeout(function () { mesures = {}; if (innerWidth !== lVu) { lVu = innerWidth; toutBatir(); batirCrete(); } else { ajusterTitre(); mesureTige(); } heroZone.t = -1e9; if (active === 'accueil') jardin.semer(); yVu = -1; }, 180);
  });
  addEventListener('load', function () { mesureTige(); heroZone.t = -1e9; jardin.poser(); yVu = -1; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mesures = {}; ajusterTitre(); heroZone.t = -1e9; jardin.semer(); mesureTige(); });
  setTimeout(function () { mesureTige(); yVu = -1; }, 1500);

  /* ================= départ ================= */
  montrer(lirePage(), false);
  batirCrete();
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture') && !calme && ouvEl) ouvrir();
  else { H.classList.remove('ouverture'); if (ouvEl) ouvEl.parentNode.removeChild(ouvEl); H.classList.add('entre'); }
  E.demarrer();
})();

/* 10/12 nuit, passe éclair : au téléphone (moins de 700 px), fondus et animations deux fois plus courts.
   Chaque transition ou animation CSS qui démarre est jouée à vitesse double ; les animations en boucle ne bougent pas. */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 700px)').matches || !document.addEventListener) return;
  var accel = function (e) {
    var el = e.target;
    if (!el || !el.getAnimations) return;
    el.getAnimations().forEach(function (a) {
      if (a._vite) return;
      var t = a.effect && a.effect.getTiming ? a.effect.getTiming() : null;
      if (t && t.iterations === Infinity) return;
      a._vite = 1;
      a.playbackRate = a.playbackRate * 2;
    });
  };
  document.addEventListener('transitionrun', accel, true);
  document.addEventListener('animationstart', accel, true);
})();
