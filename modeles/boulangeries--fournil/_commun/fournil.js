/* Famille « Boulangeries », DA « Le fournil » (boulangeries--fournil, 02/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : la nuit du boulanger. Chaque page est une heure (3 h le fournil, 4 h le pain, 5 h la vitrine, 6 h commander,
   7 h la boutique) et le site passe du brun de la nuit à la lumière blonde du matin.
   Ce qui bouge : le chargement (la nuit passe dans un cadre, l'heure court de 3 h à 7 h, puis la photo d'accueil
   s'ouvre à sa place),
   le voile de farine entre deux pages, la nuit au fournil qui défile de côté, la croûte qui dore au défilement,
   les photos qui dorent en arrivant, le bon de commande qui s'écrit.
   Réglages d'adresse : ?sansbonjour (pas de chargement), ?calme=1 (rien ne bouge), ?fixe=1 (captures),
   ?image=N (le chargement figé à N ms, pour les captures image par image),
   ?date=AAAA-MM-JJ et ?heure=HH:MM (vérifier la saison et les horaires un autre jour). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q), FIXE = /[?&]fixe=1/.test(Q);
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var e = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------------- la date du jour (réglable pour vérifier) ---------------- */
  var MAINTENANT = (function () {
    var d = new Date(), m = Q.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)/), h = Q.match(/[?&]heure=(\d\d?):(\d\d)/);
    if (m) d = new Date(+m[1], +m[2] - 1, +m[3], d.getHours(), d.getMinutes());
    if (h) d.setHours(+h[1], +h[2], 0, 0);
    return d;
  })();
  function auj() { var d = new Date(MAINTENANT.getTime()); if (!/[?&](date|heure)=/.test(Q)) d = new Date(); return d; }

  /* ---------------- les mots du commerce ---------------- */
  var NOM = F.nom || 'Votre boulangerie', VILLE = F.ville || '', METIER = F.metier || 'Boulangerie';
  var PRENOM = F.prenom || '';
  var TYPE = F.type || 'boulangerie';
  var PREST = F.prestations || [];
  var a = function (k) { return PREST.indexOf(k) >= 0; };
  var PATISSERIE = TYPE === 'patisserie' || a('patisserie') || a('gateaux');
  var LEVAIN = TYPE === 'levain' || a('levain');
  var BIO = a('bio') || /bio/i.test(METIER);
  var METIER_V = METIER + (VILLE ? ' à ' + VILLE : '');
  var MOBILE = F.mobile || '', FIXE_T = F.fixe || '', MAIL = F.mail || '';
  var TEL = MOBILE || FIXE_T;
  function intl(n) { n = String(n).replace(/[^\d+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var TEL_L = TEL ? 'href="tel:' + intl(TEL) + '"' : 'href="#boutique" data-p="boutique"';
  var PHOTOS = '../_commun/photos/';
  var PH = F.ph || {}, CAD = F.cad || {};

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- les photos ---------------- */
  // Les photos du commerce (champ « photos » de la fiche) passent avant les photos d'illustration.
  var PRO = (F.photos || []).slice();
  var proPris = {};
  var PRIO = ['heros', 'lever', 'bt-tete', 'matin-pain'];
  (function () {
    if (!PRO.length) return;
    var reste = PRO.slice();
    // l'accueil prend la plus large (ou la seule)
    reste.sort(function (x, y) { return (y.l / y.h) - (x.l / x.h); });
    PRIO.forEach(function (s, i) {
      if (!reste.length) return;
      var p = i === 0 ? reste.shift() : reste.splice(reste.length > 1 ? 1 : 0, 1)[0];
      proPris[s] = p;
    });
  })();
  function src(k, petit) { return PHOTOS + k + (petit ? '-800' : '') + '.webp'; }
  function img(slot, alt, cls, opt) {
    opt = opt || {};
    var p = proPris[slot];
    if (p && !opt.illustration) return '<img class="' + (cls || '') + ' mien" src="' + e(p.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '" loading="' + (opt.vite ? 'eager' : 'lazy') + '" decoding="async">';
    var k = PH[slot] || slot;
    var pos = CAD[k] ? ' style="object-position:' + CAD[k] + '"' : '';
    return '<img class="' + (cls || '') + '" src="' + src(k, opt.petit) + '"' + (opt.petit ? '' : ' srcset="' + src(k, true) + ' 800w, ' + src(k) + ' 1600w" sizes="' + (opt.sizes || '100vw') + '"') +
      ' alt="' + e(alt || '') + '" loading="' + (opt.vite ? 'eager' : 'lazy') + '" decoding="async"' + pos + '>';
  }
  function cle(k) { return PH[k] || k; }

  /* ---------------- horaires ---------------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var HOR = null;
  if (F.horaires) {
    HOR = JOURS.map(function (j) {
      var t = (F.horaires[j] || '').toLowerCase(), r = [], m, re = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|-|a)\s*(\d{1,2})\s*h\s*(\d{2})?/g;
      while ((m = re.exec(t))) r.push([+m[1] * 60 + (+m[2] || 0), +m[3] * 60 + (+m[4] || 0)]);
      return r;
    });
    if (!HOR.some(function (r) { return r.length; })) HOR = null;
  }
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function joliJour(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function statut() {
    if (!HOR) return null;
    var n = auj(), j = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    var r = HOR[j];
    for (var i = 0; i < r.length; i++) if (m >= r[i][0] && m < r[i][1]) return { ouvert: true, fin: r[i][1], bientot: r[i][1] - m <= 30 };
    for (i = 0; i < r.length; i++) if (r[i][0] > m) return { ouvert: false, quand: 'à ' + hm(r[i][0]), jour: 0 };
    for (var k = 1; k <= 7; k++) {
      var jj = (j + k) % 7;
      if (HOR[jj].length) return { ouvert: false, quand: (k === 1 ? 'demain' : JOURS[jj]) + ' à ' + hm(HOR[jj][0][0]), jour: k };
    }
    return null;
  }
  function statutTexte() {
    var s = statut();
    if (!s) return { cls: 'inconnu', court: 'Vos horaires ici', long: 'Ouvert ou fermé : le site le dira tout seul, à la minute près, dès que vos horaires sont là.' };
    if (s.ouvert) return { cls: s.bientot ? 'bientot' : 'ouvert', court: s.bientot ? 'Ferme bientôt' : 'Ouvert maintenant', long: (s.bientot ? 'On ferme à ' : 'Ouvert jusqu’à ') + hm(s.fin) };
    return { cls: 'ferme', court: 'Fermé pour l’instant', long: 'On rouvre ' + s.quand };
  }
  function fermetures() {
    if (!HOR) return '';
    var f = ORDRE.filter(function (j) { return !HOR[j].length; }).map(function (j) { return JOURS[j]; });
    if (!f.length) return 'Ouvert tous les jours';
    if (f.length === 1) return 'Fermé le ' + f[0];
    return 'Fermé le ' + f.slice(0, -1).join(', le ') + ' et le ' + f[f.length - 1];
  }

  /* ---------------- la saison, calculée à la date du jour ---------------- */
  function paques(y) {
    var a1 = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e1 = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a1 + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e1 + 2 * i - h - k) % 7, m = Math.floor((a1 + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function plus(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function jours(d1, d2) { return Math.round((Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate()) - Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate())) / 864e5); }
  function dimanche(y, m, n) { var d = new Date(y, m, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; }
  function dernierDimanche(y, m) { var d = new Date(y, m + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function epiphanie(y) { var d = new Date(y, 0, 2); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); return d; }
  function dans(n, quoi) { return n === 0 ? quoi + ', c’est aujourd’hui' : n === 1 ? quoi + ', c’est demain' : quoi + ' dans ' + n + ' jours'; }
  function saison() {
    var d = auj(), y = d.getFullYear(), m = d.getMonth(), j = new Date(y, m, d.getDate());
    var p = paques(y), mardiGras = plus(p, -47), pentecote = plus(p, 49);
    var meres = dernierDimanche(y, 4); if (jours(meres, pentecote) === 0) meres = dimanche(y, 5, 1);
    var peres = dimanche(y, 5, 3);
    var noel = new Date(y, 11, 25), epi = epiphanie(y);
    if (m === 11 && d.getDate() <= 24) return LEVAIN && !PATISSERIE ?
      { mois: 'décembre', t: 'Les pains de fête', p: 'Miches aux noix, aux figues, grandes couronnes à partager : pour la table de Noël, mieux vaut commander.', c: dans(jours(j, noel), 'Noël'), ph: 'sai-noel-pain', g: '' } :
      { mois: 'décembre', t: 'Les bûches de Noël', p: 'Pâtissière, glacée ou tout chocolat : la bûche se commande, pour être sûr de l’avoir le soir venu.', c: dans(jours(j, noel), 'Noël'), ph: 'sai-buche', g: 'Bûche de Noël' };
    if (m === 11) { var e2 = epiphanie(y + 1); return { mois: 'fin décembre', t: 'Bientôt la galette des rois', p: 'Frangipane ou brioche des rois aux fruits confits : l’Épiphanie tombe le dimanche ' + e2.getDate() + ' janvier. On vous la met de côté ?', c: dans(jours(j, e2), 'L’Épiphanie'), ph: 'sai-rois', g: 'Galette des rois' }; }
    if (m === 0) return { mois: 'janvier', t: 'La galette des rois', p: 'Frangipane, pommes, ou brioche des rois aux fruits confits : avec sa fève et sa couronne, tout le mois de janvier.', c: jours(j, epi) >= 0 ? dans(jours(j, epi), 'L’Épiphanie') : 'Tout le mois de janvier', ph: 'sai-rois', g: 'Galette des rois' };
    if (jours(j, mardiGras) >= 0 && m <= 2) return { mois: MOIS[m], t: 'Mardi gras, les beignets', p: 'Beignets, bugnes ou merveilles selon les régions : Mardi gras tombe le ' + mardiGras.getDate() + ' ' + MOIS[mardiGras.getMonth()] + '.', c: dans(jours(j, mardiGras), 'Mardi gras'), ph: 'sai-brioche', g: '' };
    if (jours(j, p) >= 0) return { mois: MOIS[m], t: 'Pâques, le ' + p.getDate() + ' ' + MOIS[p.getMonth()], p: 'Brioches tressées, nids, chocolats : la table de Pâques se prépare, et se commande.', c: dans(jours(j, p), 'Pâques'), ph: 'sai-brioche', g: 'Gâteau de Pâques' };
    if (jours(j, meres) >= 0) return { mois: MOIS[m], t: 'La fête des mères', p: 'Un fraisier, un entremets, quelques mots écrits dessus : un gâteau pour elle, sur commande. C’est le dimanche ' + meres.getDate() + ' ' + MOIS[meres.getMonth()] + '.', c: dans(jours(j, meres), 'La fête des mères'), ph: 'sai-fraisier', g: 'Fraisier' };
    if (jours(j, peres) >= 0) return { mois: MOIS[m], t: 'La fête des pères', p: 'Un entremets chocolat, une tarte, son pain préféré : c’est le dimanche ' + peres.getDate() + ' juin.', c: dans(jours(j, peres), 'La fête des pères'), ph: 'sai-chocolat', g: 'Entremets chocolat' };
    if (m <= 7) return { mois: 'l’été', t: 'Les tartes de l’été', p: 'Abricots, pêches, fraises, fruits rouges : les tartes suivent le marché, semaine après semaine.', c: 'Selon les fruits du moment', ph: 'sai-tarte', g: 'Tarte aux fruits' };
    if (m === 8) return { mois: 'septembre', t: 'La rentrée des goûters', p: 'Pains au chocolat, chaussons, tartes aux quetsches : les goûters reprennent, le pain des tartines aussi.', c: 'Le mois des quetsches', ph: 'sai-chausson', g: 'Tarte aux quetsches' };
    if (m === 9) return { mois: 'octobre', t: 'Le temps des pommes', p: 'Tartes fines, chaussons aux pommes, pain aux noix : l’automne passe au four.', c: 'Le mois des pommes', ph: 'sai-pommes', g: 'Tarte aux pommes' };
    return { mois: 'novembre', t: 'Pain d’épices, et bientôt les bûches', p: 'Pain d’épices, pains aux noix et aux figues : la saison des fêtes commence au fournil.', c: dans(jours(j, noel), 'Noël'), ph: 'sai-epices', g: PATISSERIE ? 'Bûche de Noël' : '' };
  }
  var SAISON = saison();

  /* ---------------- le pain, les viennoiseries, la pâtisserie ---------------- */
  var PAINS = {
    tradition: ['Baguette de tradition', 'Farine, eau, sel, levain ou levure : rien d’autre. Une mie crème, des alvéoles, une croûte qui craque.'],
    baguette: ['Baguette', 'La blanche de tous les jours, croustillante, pour le midi comme pour le soir.'],
    campagne: ['Pain de campagne', 'Un peu de seigle, une croûte épaisse et farinée : il tient plusieurs jours.'],
    levain: ['Pain au levain', 'Fermentation lente, mie dense et parfumée, une pointe d’acidité. Il se garde longtemps.'],
    complet: ['Pain complet', 'La farine avec tout le grain : plus de goût, plus de mâche.'],
    seigle: ['Pain de seigle', 'Mie sombre et serrée, goût profond : avec les huîtres, le fromage, le beurre salé.'],
    cereales: ['Pain aux céréales', 'Lin, tournesol, sésame : une croûte qui croque et une mie pleine de graines.'],
    epeautre: ['Petit épeautre', 'Une céréale ancienne, douce et ronde en bouche.'],
    brioche: ['Brioche', 'Du beurre, des œufs, une mie qui file : pour le dimanche matin.']
  };
  var VIENN = {
    croissant: ['Croissant', 'Feuilleté, doré, croustillant dehors et tendre dedans.'],
    chocolat: ['Pain au chocolat', 'Deux barres de chocolat dans la pâte feuilletée.'],
    raisins: ['Pain aux raisins', 'Crème pâtissière et raisins, roulés en escargot.'],
    chausson: ['Chausson aux pommes', 'Une compote de pommes dans un feuilletage croustillant.'],
    amandes: ['Croissant aux amandes', 'Fourré de crème d’amande, couvert d’amandes effilées.'],
    briochette: ['Brioche', 'Moelleuse, dorée, à partager ou pas.']
  };
  var PATIS = {
    eclair: ['Éclair', 'Pâte à choux, crème au café ou au chocolat, glaçage brillant.'],
    fraises: ['Tarte aux fraises', 'Pâte sablée, crème, fraises fraîches posées une à une.'],
    fruits: ['Tarte aux fruits', 'Les fruits de la saison sur une pâte sablée.'],
    citron: ['Tarte au citron', 'Une crème bien acidulée, meringuée ou non.'],
    millefeuille: ['Mille-feuille', 'Trois couches de feuilletage, deux de crème.'],
    parisbrest: ['Paris-Brest', 'Une couronne de choux et une crème pralinée.'],
    chou: ['Chou à la crème', 'Une pâte à choux gonflée, une crème légère.']
  };
  var NOMS_P = {};
  [PAINS, VIENN, PATIS].forEach(function (o) { Object.keys(o).forEach(function (k) { NOMS_P[k] = o[k][0]; }); });
  function deviner(nom, cat) {
    var n = nom.toLowerCase();
    var tests = cat === 'pains' ? [['tradition', /tradi/], ['levain', /levain/], ['campagne', /campagne/], ['seigle', /seigle/], ['cereales', /c[ée]r[ée]al|graine/], ['complet', /complet/], ['epeautre', /[ée]peautre/], ['brioche', /brioche/], ['baguette', /baguette|ficelle|flûte/]]
      : cat === 'viennoiseries' ? [['chocolat', /chocolat|chocolatine/], ['raisins', /raisin/], ['chausson', /chausson/], ['amandes', /amande/], ['briochette', /brioche/], ['croissant', /croissant/]]
        : [['eclair', /[ée]clair/], ['fraises', /fraise|fraisier/], ['citron', /citron/], ['millefeuille', /mille/], ['parisbrest', /paris/], ['chou', /chou/], ['fruits', /tarte|fruit/]];
    for (var i = 0; i < tests.length; i++) if (tests[i][1].test(n)) return tests[i][0];
    return null;
  }
  // la liste montrée : celle de la fiche (carte) si elle existe, sinon une liste type
  function liste(cat, defaut, table) {
    var c = F.carte && F.carte[cat];
    if (c && c.length) {
      var l = c.map(function (x, i) {
        var k = deviner(x.nom, cat) || defaut[i % defaut.length];
        return { k: k, nom: x.nom, txt: x.texte || (table[k] ? table[k][1] : ''), prix: x.prix || '', ph: (F.items || {})[k] || (F.items || {})[defaut[0]] };
      });
      // une carte courte est complétée par la liste type (sans prix), pour que la vitrine reste pleine
      defaut.forEach(function (k) { if (l.length < Math.min(4, defaut.length) && !l.some(function (x) { return x.k === k; })) l.push({ k: k, nom: table[k][0], txt: table[k][1], prix: '', ph: (F.items || {})[k] }); });
      return l;
    }
    return defaut.map(function (k) { return { k: k, nom: table[k][0], txt: table[k][1], prix: '', ph: (F.items || {})[k] }; });
  }
  var L_PAINS = liste('pains', LEVAIN ? ['levain', 'campagne', 'complet', 'seigle', 'epeautre', 'cereales', 'tradition'] : ['tradition', 'baguette', 'campagne', 'cereales', 'complet', 'seigle', 'brioche'], PAINS);
  var L_VIENN = liste('viennoiseries', ['croissant', 'chocolat', 'raisins', 'chausson', 'amandes', 'briochette'], VIENN);
  var L_PATIS = liste('patisseries', PATISSERIE ? ['eclair', 'fraises', 'citron', 'millefeuille', 'parisbrest', 'fruits'] : ['eclair', 'fruits', 'chou', 'citron'], PATIS);
  var AVEC_PRIX = !!(F.carte && (F.carte.pains || F.carte.viennoiseries));
  function prix(p) { return p ? '<span class="prix">' + e(p) + '</span>' : '<span class="prix vide">Ici, votre prix</span>'; }

  /* ---------------- les pages ---------------- */
  var PAGES = [
    ['fournil', '3 h', 'Le fournil'],
    ['pain', '4 h', 'Le pain'],
    ['vitrine', '5 h', 'La vitrine'],
    ['commander', '6 h', 'Commander'],
    ['boutique', '7 h', 'La boutique']
  ];
  var NOMS = {}, HEURES = {};
  PAGES.forEach(function (p) { NOMS[p[0]] = p[2]; HEURES[p[0]] = p[1]; });
  var TONS = { fournil: 'n', pain: 'f', vitrine: 'a', commander: 'a', boutique: 'b' };

  // un titre découpé en mots (chaque mot insécable), qui arrivent l'un après l'autre
  function titre(t, tag, cls) {
    var i = 0;
    var h = t.replace(/<em>(.*?)<\/em>|([^\s<]+)/g, function (m, it, mot) {
      if (it) return '<em>' + it.split(' ').map(function (w) { return '<span class="m" style="--i:' + (i++) + '">' + w + '</span>'; }).join(' ') + '</em>';
      return '<span class="m" style="--i:' + (i++) + '">' + mot + '</span>';
    });
    return '<' + (tag || 'h2') + ' class="tm ' + (cls || '') + '">' + h + '</' + (tag || 'h2') + '>';
  }
  function kicker(h, t) { return '<p class="kicker monte"><b>' + h + '</b><span>' + t + '</span></p>'; }
  function bouton(p, t, plein) { return '<a class="bt' + (plein ? ' plein' : '') + '" href="#' + p + '" data-p="' + p + '">' + t + '</a>'; }
  var NOTE_ILLU = '<p class="illu">Photos d’illustration, à remplacer par les vôtres.</p>';
  var ST = statutTexte();
  function pastille(grand) {
    return '<p class="statut ' + ST.cls + (grand ? ' grand' : '') + '" data-statut><span class="st-pt" aria-hidden="true"></span><b class="st-c">' + ST.court + '</b><span class="st-l">' + ST.long + '</span></p>';
  }

  /* ---------- 3 h : le fournil (accueil) ---------- */
  function nomAjuste(cls) {
    return '<h1 class="nom ajuste ' + (cls || '') + '">' + NOM.split(' ').map(function (w, i) { return '<span class="m" style="--i:' + i + '">' + e(w) + '</span>'; }).join(' ') + '</h1>';
  }
  function heros() {
    var disp = F.disposition || 'a';
    var actions = '<div class="h-act">' + bouton('commander', 'Commander pour demain', true) + bouton('pain', 'Voir le pain du jour') + '</div>';
    var met = '<p class="h-met monte">' + e(METIER_V) + '</p>';
    var mien = !!proPris.heros;
    var illu = mien ? '' : '<p class="h-illu">Photo d’illustration</p>';
    if (disp === 'b') {
      return '<section class="heros hb s de-n a-n">' +
        '<div class="hb-g">' + met + nomAjuste() +
        '<p class="h-dit monte">' + (F.description ? e(F.description) : 'Le pain pétri cette nuit, la vitrine du matin, et vos commandes pour demain.') + '</p>' + pastille() + actions + '</div>' +
        '<figure class="hb-ph ph dore">' + img('heros', 'Mains qui pétrissent la pâte sur le plan fariné', '', { vite: true, sizes: '60vw' }) + illu + '</figure>' +
        '</section>';
    }
    if (disp === 'c') {
      var lettres = (TYPE === 'patisserie' ? 'Boulangerie · Pâtisserie' : TYPE === 'levain' ? (BIO ? 'Boulangerie bio' : 'Boulangerie au levain') : 'Boulangerie');
      return '<section class="heros hc s de-n a-f">' +
        '<div class="hc-bandeau"><p class="hc-or ajuste-l"><span>' + e(lettres) + '</span></p></div>' +
        '<div class="hc-vitres">' + ['c1', 'c2', 'c3', 'c4'].map(function (s, i) {
          return '<figure class="hc-v ph dore" style="--i:' + i + '">' + img(i === 0 ? 'heros' : 'heros-' + s, '', '', { vite: true, sizes: '26vw' }) + '</figure>';
        }).join('') + '</div>' +
        '<div class="hc-bas">' + nomAjuste('nom-c') + '<div class="hc-d">' + met + pastille() + actions + '</div></div>' + illu.replace('h-illu', 'h-illu hc-illu') +
        '</section>';
    }
    return '<section class="heros ha s de-n a-n">' +
      '<figure class="ha-ph ph dore">' + img('heros', 'Baguettes et pains qui sortent du four', '', { vite: true }) + '</figure>' +
      '<div class="ha-c">' + met + nomAjuste() + '<div class="ha-bas">' + pastille() + actions + '</div></div>' + illu +
      '</section>';
  }
  var NUIT = LEVAIN ? [
    ['3 h', 'Le levain', 'Nourri la veille, il a travaillé toute la soirée. Avec la farine, l’eau et le sel, la pâte se lisse au pétrin.', 'n1'],
    ['4 h', 'Elle lève', 'Le levain prend son temps, et donne au pain son goût et sa tenue. Le temps, c’est l’ingrédient qu’on ne voit pas.', 'n2'],
    ['4 h 30', 'À la main', 'Chaque boule serrée, chaque miche façonnée, une à une sur le plan fariné.', 'n3'],
    ['5 h', 'La grigne', 'Un coup de lame, net. Au four, la croûte s’ouvrira là où on l’a dessinée.', 'n4'],
    ['5 h 30', 'Au four', 'La pelle glisse, la sole est brûlante. Une heure plus tard, la croûte chante en refroidissant.', 'n5'],
    ['6 h 30', 'Sur les claies', 'Les miches refroidissent, la boutique s’éclaire. Le jour se lève.', 'n6']
  ] : [
    ['3 h', 'La pâte', 'Farine, eau, sel, et le levain ou la levure. Le pétrin tourne doucement : la pâte se lisse, se tient.', 'n1'],
    ['4 h', 'Elle lève', 'On la laisse pousser, prendre son goût. Le temps, c’est l’ingrédient qu’on ne voit pas.', 'n2'],
    ['4 h 30', 'À la main', 'Chaque baguette roulée, chaque boule serrée, une à une sur le plan fariné.', 'n3'],
    ['5 h', 'La grigne', 'Un coup de lame, net. Au four, la croûte s’ouvrira en oreille.', 'n4'],
    ['5 h 30', 'Au four', 'La pelle glisse, la vapeur monte. Vingt minutes plus tard, la croûte chante en refroidissant.', 'n5'],
    ['6 h 30', 'La vitrine', 'Les paniers se remplissent, les croissants arrivent. Le jour se lève.', 'n6']
  ];
  function pFournil() {
    var desc = F.description ? '<blockquote class="cite monte"><p>« ' + e(F.description) + ' »</p><footer>' + e(PRENOM ? PRENOM + ', ' + NOM : NOM) + '</footer></blockquote>' : '';
    return heros() +
      '<section class="nuit s" id="nuit"><div class="nuit-col"><div class="nuit-piste">' +
      '<div class="nuit-t">' + kicker('Avant l’aube', 'Une nuit au fournil') + titre('Quand vous dormez, <em>le pain se fait.</em>') + '<p class="monte nuit-dit">Faites défiler : la nuit passe, de la pâte au four, jusqu’à la vitrine.</p></div>' +
      NUIT.map(function (n, i) {
        return '<article class="nuit-p" style="--k:' + (i / (NUIT.length - 1)).toFixed(3) + '"><p class="nuit-h">' + n[0] + '</p><figure class="ph dore nuit-ph">' + img(n[3], n[1], '', { sizes: '(min-width: 900px) 40vw, 92vw' }) + '</figure>' +
          '<div class="nuit-x"><h3>' + n[1] + '</h3><p>' + n[2] + '</p></div></article>';
      }).join('') + '</div></div></section>' +
      lever('lever', '7 h.', 'La boutique ouvre.', 'Le pain est sur les claies, la vitrine est pleine, la porte s’ouvre.') +
      '<section class="matin s de-b a-b"><div class="enveloppe">' +
      kicker('Ce matin', 'Sur le comptoir') + titre('Tout ce qui est sorti du four <em>cette nuit.</em>') +
      '<div class="matin-g">' +
      tuile('pain', 'matin-pain', 'Le pain', L_PAINS.slice(0, 4).map(function (x) { return x.nom; }).join(', ') + '…', 'Voir le pain') +
      tuile('vitrine', 'matin-vitrine', PATISSERIE ? 'Viennoiseries et pâtisseries' : 'Les viennoiseries', L_VIENN.slice(0, 3).map(function (x) { return x.nom; }).join(', ') + '…', 'Voir la vitrine') +
      tuile('commander', 'matin-commande', PATISSERIE ? 'Gâteaux sur commande' : 'Sur commande', PATISSERIE ? 'Le nombre de parts, le parfum, le message : prêt pour le jour dit.' : 'Votre pain de demain, mis de côté à votre nom.', 'Commander') +
      '</div></div></section>' +
      blocSaison(false) +
      '<section class="demain s de-c a-c"><div class="enveloppe demain-g">' +
      '<div class="demain-t">' + kicker('6 h', 'Commander') + titre('Votre pain de demain, <em>mis de côté.</em>') +
      '<p class="monte">Choisissez vos pains et vos viennoiseries, la cuisson, l’heure de passage. Le bon de commande s’écrit tout seul, et part de votre téléphone, par SMS ou par un appel.</p>' +
      '<div class="h-act monte">' + bouton('commander', 'Composer ma commande', true) + (TEL ? '<a class="bt" ' + TEL_L + '>Appeler, ' + e(TEL) + '</a>' : '') + '</div></div>' +
      '<div class="demain-bon monte" aria-hidden="true"><p class="bon-tt">Bon de commande</p><p class="bon-nom">' + e(NOM) + '</p><p class="bon-q">Pour demain, vers 7 h 30</p>' +
      '<p class="bon-l"><b>2</b>' + e(L_PAINS[0].nom) + (/baguette/i.test(L_PAINS[0].nom) ? ', pas trop cuite' : '') + '</p><p class="bon-l"><b>4</b>' + e(L_VIENN[0].nom) + '</p><p class="bon-l"><b>4</b>' + e(L_VIENN[1].nom) + '</p><p class="bon-a">Au nom de : vous</p></div>' +
      '</div>' + desc + '</section>';
  }
  function tuile(p, slot, t, d, b) {
    return '<a class="tuile monte" href="#' + p + '" data-p="' + p + '"><figure class="ph dore">' + img(slot, t, '', { sizes: '(min-width: 900px) 33vw, 92vw' }) + '</figure>' +
      '<span class="tu-h">' + HEURES[p] + '</span><span class="tu-t">' + t + '</span><span class="tu-d">' + e(d) + '</span><span class="tu-b">' + b + '</span></a>';
  }
  function lever(slot, h, t, p) {
    return '<section class="lever s"><figure class="lever-ph ph">' + img(slot, 'La lumière du matin sur le pain', '', {}) + '</figure>' +
      '<div class="lever-c"><p class="lever-h monte">' + h + '</p>' + titre(t, 'h2', 'lever-t') + '<p class="monte lever-p">' + p + '</p>' + pastille(true) + '</div></section>';
  }
  function blocSaison(court) {
    var s = SAISON;
    var btn = s.g ? '<a class="bt plein" href="#commander" data-p="commander" data-gateau="' + e(s.g) + '">Réserver ' + (/^[AÉEIOU]/i.test(s.g) ? 'l’' : 'la ') + e(s.g.toLowerCase()) + '</a>' : bouton('commander', 'Commander', true);
    if (/^Bûche|^Galette|^Tarte/.test(s.g)) btn = btn.replace('Réserver la bûche de noël', 'Réserver une bûche').replace('Réserver la galette des rois', 'Réserver une galette').replace(/Réserver la (tarte.*?)</, 'Réserver une $1<');
    return '<section class="saison s ' + (court ? 'de-c a-c court' : 'de-b a-c') + '"><div class="enveloppe saison-g">' +
      '<figure class="ph dore saison-ph">' + img(cle(s.ph), s.t, '', { sizes: '(min-width: 900px) 45vw, 92vw' }) + '</figure>' +
      '<div class="saison-t">' + kicker('En ce moment', s.mois) + titre(s.t) + '<p class="monte">' + s.p + '</p><p class="compte monte">' + s.c + '</p><div class="h-act monte">' + btn + '</div></div>' +
      '</div></section>';
  }

  /* ---------- 4 h : le pain ---------- */
  function pPain() {
    var mots = LEVAIN ? [['Farine' + (BIO ? ' bio' : ''), 'mot-farine'], ['Eau', ''], ['Sel', 'mot-sel'], ['Levain', 'mot-levain']] : [['Farine', 'mot-farine'], ['Eau', ''], ['Sel', 'mot-sel'], ['Levain', 'mot-levain']];
    var dit = LEVAIN ?
      'Le levain, c’est de la farine et de l’eau qui fermentent toutes seules, nourries chaque jour. Il fait lever la pâte lentement : le pain y gagne du goût, une mie plus dense, et il se garde plusieurs jours.' :
      'La baguette de tradition française, c’est un décret de 1993 qui la définit : farine de blé, eau, sel, levain ou levure, et rien d’autre. Ni additif, ni congélation à aucun moment. Le reste, c’est le temps et la main.';
    return '<section class="ptete s de-f a-f"><div class="ptete-g">' +
      '<div class="ptete-t">' + kicker('4 h', 'Le pain') + titre('Le pain du jour, <em>cuit cette nuit.</em>', 'h1') +
      '<p class="monte">' + (LEVAIN ? 'Des pains au levain naturel, à la croûte épaisse, qui se gardent.' : 'Des baguettes, des pains de campagne, des pains spéciaux : tout sort du four avant l’ouverture.') + '</p>' +
      '<p class="cuisson monte" aria-hidden="true"><span class="c0">Blanche</span><span class="c1">Dorée</span><span class="c2">Bien cuite</span></p></div>' +
      '<figure class="croute" id="croute"><span class="cr-in">' + img('croute', 'La croûte d’un pain en très gros plan', 'cr-d', { vite: true, sizes: '(min-width: 900px) 55vw, 100vw' }) +
      img('croute', '', 'cr-p', { vite: true, sizes: '(min-width: 900px) 55vw, 100vw' }) + img('croute', '', 'cr-b', { vite: true, sizes: '(min-width: 900px) 55vw, 100vw' }) + '</span>' +
      '<figcaption>Faites défiler : la croûte dore.</figcaption></figure></div></section>' +
      '<section class="planche s de-f a-a"><div class="enveloppe">' + kicker('Sur la planche', F.carte && F.carte.pains ? L_PAINS.length + ' pains ce matin' : 'Votre liste de pains ici') + titre('Choisissez votre pain, <em>on vous dit tout.</em>') +
      '<div class="pl-g"><ol class="pl-l">' + L_PAINS.map(function (x, i) {
        return '<li class="monte"><button type="button" class="pl-b' + (i === 0 ? ' actif' : '') + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><span class="pl-n">' + e(x.nom) + '</span>' + prix(x.prix) + '</button>' +
          '<div class="pl-mob"><figure class="ph">' + img(x.ph || 'croute', x.nom, '', { sizes: '92vw', petit: true }) + '</figure><p>' + e(x.txt) + '</p></div></li>';
      }).join('') + '</ol>' +
      '<div class="pl-cadre"><figure class="pl-ph">' + img(L_PAINS[0].ph || 'croute', L_PAINS[0].nom, 'pl-a', { sizes: '45vw' }) + '<img class="pl-b2" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" decoding="async"></figure>' +
      '<div class="pl-txt"><p class="pl-tn">' + e(L_PAINS[0].nom) + '</p><p class="pl-td">' + e(L_PAINS[0].txt) + '</p></div></div></div>' +
      (AVEC_PRIX ? '' : '<p class="note-prix">Vos prix s’affichent ici, pain par pain. La liste se change quand vous voulez.</p>') +
      '</div></section>' +
      '<section class="mots s de-a a-a"><div class="enveloppe">' + kicker('Dedans', LEVAIN ? 'Le levain, c’est quoi ?' : 'La tradition, c’est quoi ?') +
      '<p class="mots-l" aria-label="' + mots.map(function (m) { return m[0]; }).join(', ') + '">' + mots.map(function (m, i) {
        return '<span class="mot monte" style="--i:' + i + '"><span class="mot-t">' + m[0] + '.</span>' + (m[1] ? '<span class="mot-ph ph dore">' + img(m[1], '', '', { petit: true }) + '</span>' : '') + '</span>';
      }).join(' ') + '</p><p class="mots-dit monte">' + dit + '</p></div></section>' +
      '<section class="tablee s de-a a-a"><div class="enveloppe tablee-g">' +
      '<div class="tablee-t">' + kicker('Pour une tablée', 'Combien en prendre ?') + titre('Un repas de famille <em>demain ?</em>') +
      '<p class="monte">Comptez une baguette pour trois ou quatre convives, un grand pain de campagne pour sept ou huit. Dites combien vous serez :</p>' +
      '<label class="tab-r monte"><span>Nous serons <b id="tab-n">8</b> à table</span><input type="range" min="2" max="40" value="8" id="tab-in" aria-label="Nombre de convives"></label></div>' +
      '<div class="tablee-res monte" aria-live="polite"><p class="tab-gros"><b id="tab-b">3</b> <span id="tab-bt">baguettes</span></p><p class="tab-ou">ou <b id="tab-c">1</b> <span id="tab-ct">pain de campagne</span><span id="tab-et"> et <b id="tab-b2">1</b> <span id="tab-bt2">baguette</span></span></p>' +
      '<a class="bt plein" href="#commander" data-p="commander" id="tab-go">Les mettre sur le bon de commande</a></div></div></section>' +
      lever('lever-pain', '6 h 45.', 'Encore tiède.', 'La croûte crépite quand on la presse : c’est le meilleur moment pour l’emporter.') +
      '<section class="garder s de-b a-c"><div class="enveloppe garder-g"><div>' + kicker('Le lendemain', 'Le garder bon') + titre('Un bon pain <em>se garde.</em>') + '</div>' +
      '<ul class="garder-l"><li class="monte">Dans un sac en tissu ou en papier, <em>jamais au frigo</em> : il y rassit plus vite.</li>' +
      '<li class="monte">Sur la planche, <em>la mie contre le bois</em> : la croûte reste croustillante.</li>' +
      '<li class="monte">Tranché, il se congèle très bien : <em>quelques minutes au four</em>, et il revient.</li></ul></div></section>';
  }

  /* ---------- 5 h : la vitrine ---------- */
  function etagere(titreE, l, cls) {
    return '<div class="etagere ' + (cls || '') + '"><h3 class="et-t monte">' + titreE + '</h3><ul class="et-l">' + l.map(function (x, i) {
      return '<li class="et-i monte" style="--i:' + i + '"><figure class="ph dore">' + img(x.ph || 'croute', x.nom, '', { sizes: '(min-width: 900px) 18vw, 60vw', petit: true }) + '</figure>' +
        '<p class="etiq"><b>' + e(x.nom) + '</b>' + prix(x.prix) + '</p></li>';
    }).join('') + '</ul><span class="et-bord" aria-hidden="true"></span></div>';
  }
  function pVitrine() {
    var gat = PATISSERIE ?
      '<section class="gateaux s de-b a-c"><div class="enveloppe gat-g">' +
      '<div class="gat-ph"><figure class="ph dore g1">' + img('gateau-1', 'Un gâteau aux fraises', '', { sizes: '40vw' }) + '</figure><figure class="ph dore g2">' + img('gateau-2', 'Les fruits posés sur un gâteau', '', { sizes: '30vw' }) + '</figure></div>' +
      '<div class="gat-t">' + kicker('Sur commande', 'Les gâteaux') + titre('Pour le jour dit, <em>à votre goût.</em>') +
      '<p class="monte">Un anniversaire, un baptême, un dimanche en famille : dites le nombre de parts, le parfum et le message à écrire dessus. Le gâteau est prêt quand vous passez.</p>' +
      '<p class="gat-l monte">' + ['Fraisier', 'Entremets chocolat', 'Tarte aux fruits', 'Saint-honoré', 'Forêt-noire', SAISON.g === 'Bûche de Noël' ? 'Bûche de Noël' : 'Framboisier'].map(function (g) { return '<a href="#commander" data-p="commander" data-gateau="' + g + '">' + g + '</a>'; }).join('') + '</p>' +
      '<div class="h-act monte">' + bouton('commander', 'Commander un gâteau', true) + '</div></div></div></section>'
      :
      '<section class="gateaux s de-b a-c"><div class="enveloppe gat-g">' +
      '<div class="gat-ph"><figure class="ph dore g1">' + img('gateau-1', 'De grands pains ronds', '', { sizes: '40vw' }) + '</figure><figure class="ph dore g2">' + img('gateau-2', 'Des pains sur les claies', '', { sizes: '30vw' }) + '</figure></div>' +
      '<div class="gat-t">' + kicker('Sur commande', 'Les grosses pièces') + titre('Pour vos tablées, <em>de grands pains.</em>') +
      '<p class="monte">Une grande miche pour un repas de famille, des pains spéciaux pour un buffet, une couronne pour les fêtes : dites-nous combien vous serez, on prépare la fournée.</p>' +
      '<div class="h-act monte">' + bouton('commander', 'Passer une commande', true) + '</div></div></div></section>';
    var midi = a('traiteur') || a('snacking') ? '<section class="midi s de-c a-c"><div class="enveloppe midi-g"><p class="midi-h monte">12 h</p><div>' + titre('Et le midi, <em>on mange quoi ?</em>') +
      '<p class="monte">Sandwichs dans la baguette du matin, quiches, salades, une part de tarte : de quoi déjeuner sur le pouce.</p><p class="monte vide-l">Ici, votre formule du midi et son prix.</p></div></div></section>' : '';
    return '<section class="vtete s de-a a-a"><div class="vtete-g">' +
      '<div class="vtete-t">' + kicker('5 h', 'La vitrine') + titre(PATISSERIE ? 'Viennoiseries <em>et pâtisseries,</em> du matin.' : 'Les viennoiseries <em>du matin.</em>', 'h1') +
      '<p class="monte">' + (PATISSERIE ? 'Croissants pur beurre, feuilletés de la veille, tartes et choux : la vitrine se remplit avant l’ouverture.' : 'Croissants, pains au chocolat, chaussons : sortis du four juste avant l’ouverture.') + '</p></div>' +
      '<figure class="vitre ph dore">' + img('v-tete', 'La vitrine pleine de viennoiseries', '', { vite: true, sizes: '(min-width: 900px) 60vw, 100vw' }) + '<span class="reflet" aria-hidden="true"></span></figure></div></section>' +
      '<section class="etageres s de-a a-a"><div class="enveloppe">' +
      etagere('Les viennoiseries', L_VIENN, 'e1') +
      etagere(PATISSERIE ? 'Les pâtisseries' : 'Quelques douceurs', L_PATIS, 'e2') +
      (AVEC_PRIX ? '' : '<p class="note-prix sombre">Les étiquettes attendent vos prix, et la vitrine vos spécialités.</p>') + NOTE_ILLU +
      '</div></section>' +
      '<section class="feuil s aube"><div class="feuil-g"><figure class="feuil-ph ph dore">' + img('feuilletage', 'Le feuilletage d’un croissant, coupé', '', { sizes: '(min-width: 900px) 55vw, 100vw' }) + '</figure>' +
      '<div class="feuil-t">' + kicker('La veille au soir', 'Le feuilletage') + titre('Du beurre, de la pâte, <em>et des tours.</em>') +
      '<p class="monte">La pâte est pliée sur le beurre, étalée, repliée, plusieurs fois. Au four, les couches se séparent et gonflent : c’est ce qui craque sous la dent, et ce qui fait la mie en alvéoles.</p></div></div></section>' +
      gat + midi;
  }

  /* ---------- 6 h : commander ---------- */
  var GATEAUX = PATISSERIE ? ['Fraisier', 'Entremets chocolat', 'Tarte aux fruits', 'Saint-honoré', 'Forêt-noire', 'Framboisier'] : ['Grande miche', 'Couronne', 'Pain surprise'];
  if (SAISON.g && GATEAUX.indexOf(SAISON.g) < 0 && (PATISSERIE || !/Bûche/.test(SAISON.g))) GATEAUX.unshift(SAISON.g);
  function ligne(cat, x, i) {
    var cuit = cat === 'p' && /baguette|tradition|ficelle/i.test(x.nom);
    return '<li class="cm-i" data-cat="' + cat + '" data-i="' + i + '"><span class="cm-ph">' + img(x.ph || 'croute', '', '', { petit: true }) + '</span>' +
      '<span class="cm-n">' + e(x.nom) + (x.prix ? '<small>' + e(x.prix) + '</small>' : '') + '</span>' +
      '<span class="pas"><button type="button" class="moins" aria-label="Un de moins : ' + e(x.nom) + '">−</button><output aria-live="polite">0</output><button type="button" class="plus" aria-label="Un de plus : ' + e(x.nom) + '">+</button></span>' +
      (cuit ? '<span class="cuit" role="radiogroup" aria-label="Cuisson"><button type="button" data-c="0" aria-pressed="false">Pas trop cuite</button><button type="button" data-c="1" aria-pressed="true">Normale</button><button type="button" data-c="2" aria-pressed="false">Bien cuite</button></span>' : '') + '</li>';
  }
  function pCommander() {
    var envoyer = (MOBILE ? '<a class="bt plein" id="cm-sms" href="#">Envoyer par SMS</a>' : '') +
      (TEL ? '<a class="bt" id="cm-tel" href="tel:' + intl(TEL) + '">Appeler, ' + e(TEL) + '</a>' : '') +
      (MAIL ? '<a class="bt" id="cm-mail" href="#">Par mail</a>' : '') +
      (!TEL && !MAIL ? '<p class="vide-l">Ici, votre numéro : la commande partira vers lui.</p>' : '');
    return '<section class="ctete s de-a a-a"><div class="enveloppe ctete-g">' + '<div>' + kicker('6 h', 'Commander') + titre('Votre commande pour demain, <em>mise de côté.</em>', 'h1') + '</div>' +
      '<p class="monte ctete-p">Composez-la ici : le bon de commande s’écrit à côté. Vous l’envoyez par SMS, ou vous appelez. Rien ne part tout seul, et on règle en passant.</p></div></section>' +
      '<section class="cmd s de-b a-c"><div class="enveloppe cmd-g">' +
      '<form class="cm-f" id="cm-f" onsubmit="return false">' +
      '<fieldset class="cm-g"><legend>Pour quand ?</legend><div class="puces" id="cm-j"></div><label class="cm-autre" id="cm-autre" hidden><span>Le</span><input type="date" id="cm-date"></label><p class="cm-note" id="cm-jn"></p></fieldset>' +
      '<fieldset class="cm-g"><legend>Vers quelle heure ?</legend><div class="cm-h"><output id="cm-ho">7 h 30</output><input type="range" id="cm-hr" min="390" max="1170" step="15" value="450" aria-label="Heure de passage"></div><p class="cm-note" id="cm-hn"></p></fieldset>' +
      '<fieldset class="cm-g"><legend>Le pain</legend><ul class="cm-l">' + L_PAINS.map(function (x, i) { return ligne('p', x, i); }).join('') + '</ul></fieldset>' +
      '<fieldset class="cm-g"><legend>Les viennoiseries</legend><ul class="cm-l">' + L_VIENN.map(function (x, i) { return ligne('v', x, i); }).join('') + '</ul></fieldset>' +
      '<fieldset class="cm-g cm-gat"><legend>' + (PATISSERIE ? 'Un gâteau sur commande ?' : 'Une grosse pièce ?') + '</legend>' +
      '<div class="puces" id="cm-gt">' + GATEAUX.map(function (g) { return '<button type="button" aria-pressed="false" data-g="' + e(g) + '">' + e(g) + '</button>'; }).join('') + '</div>' +
      '<div class="cm-gd" id="cm-gd" hidden><label class="cm-parts"><span>' + (PATISSERIE ? '<b id="cm-po">8</b> parts' : 'Pour <b id="cm-po">8</b> personnes') + '</span><input type="range" id="cm-pr" min="4" max="30" value="8" aria-label="Nombre de parts"></label>' +
      (PATISSERIE ? '<label class="cm-txt"><span>Le message écrit dessus</span><input type="text" id="cm-msg" maxlength="40" placeholder="Joyeux anniversaire Léa"></label>' : '') + '</div></fieldset>' +
      '<fieldset class="cm-g"><legend>À quel nom ?</legend><label class="cm-txt"><span>Votre prénom</span><input type="text" id="cm-nom" maxlength="40" autocomplete="given-name" placeholder="Julie"></label>' +
      '<label class="cm-txt"><span>Un mot (facultatif)</span><input type="text" id="cm-mot" maxlength="120" placeholder="Une tradition coupée en deux, s’il vous plaît"></label></fieldset>' +
      '</form>' +
      '<aside class="bon" id="bon" aria-live="polite"><div class="bon-papier"><p class="bon-tt">Bon de commande</p><p class="bon-nom">' + e(NOM) + (VILLE ? ', ' + e(VILLE) : '') + '</p>' +
      '<p class="bon-q" id="bon-q"></p><div class="bon-ls" id="bon-ls"></div><p class="bon-tot" id="bon-tot"></p><p class="bon-a" id="bon-a"></p></div>' +
      '<div class="bon-env">' + envoyer + '</div><p class="bon-pt">Le message s’ouvre sur votre téléphone, déjà écrit. Vous n’avez plus qu’à l’envoyer.</p></aside>' +
      '</div></section>' + blocSaison(true);
  }

  /* ---------- 7 h : la boutique ---------- */
  function pBoutique() {
    var j = auj().getDay();
    var semaine = ORDRE.map(function (d) {
      var t = HOR ? (F.horaires[JOURS[d]] || '') : '';
      return '<li class="' + (d === j ? 'auj' : '') + (HOR && !HOR[d].length ? ' clos' : '') + '"><span class="sj">' + JOURS[d] + (d === j ? '<small>aujourd’hui</small>' : '') + '</span><span class="sh">' +
        (HOR ? (HOR[d].length ? e(t) : 'Fermé') : '<i>Ici, vos horaires</i>') + '</span></li>';
    }).join('');
    var carte = F.adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(F.adresse + ' ' + (F.cp || '') + ' ' + VILLE) : '';
    var gal = PRO.length ? PRO : null;
    var galerie = gal ?
      gal.map(function (p) { return '<figure class="ga-ph ph dore" style="--r:' + (p.l / p.h).toFixed(3) + '"><img src="' + e(p.f) + '" alt="Photo de ' + e(NOM) + '" loading="lazy" decoding="async"></figure>'; }).join('') :
      (F.galerie || []).map(function (k) { var c = F.dim && F.dim[k]; return '<figure class="ga-ph ph dore" style="--r:' + (c ? (c[0] / c[1]).toFixed(3) : 1) + '">' + img(k, '', '', { petit: true }) + '</figure>'; }).join('');
    return '<section class="btete s de-b a-b"><div class="enveloppe btete-g">' +
      '<div>' + kicker('7 h', 'La boutique') + titre('On ouvre, <em>entrez.</em>', 'h1') + pastille(true) +
      '<p class="bt-adr monte">' + (F.adresse ? e(F.adresse) + ', ' : '<i class="vide-i">Ici, votre adresse</i>, ') + e((F.cp ? F.cp + ' ' : '') + VILLE) + '</p>' +
      '<div class="h-act monte">' + (carte ? '<a class="bt plein" href="' + carte + '" target="_blank" rel="noopener">Itinéraire</a>' : '') + (TEL ? '<a class="bt' + (carte ? '' : ' plein') + '" href="tel:' + intl(TEL) + '">' + e(TEL) + '</a>' : '') + '</div></div>' +
      '<figure class="bt-ph ph dore">' + img('bt-tete', 'La boutique au petit matin', '', { vite: true, sizes: '(min-width: 900px) 50vw, 100vw' }) + (proPris['bt-tete'] ? '' : '<p class="h-illu">Photo d’illustration</p>') + '</figure></div></section>' +
      '<section class="horaires s de-b a-c"><div class="enveloppe hor-g">' +
      '<div class="hor-t">' + kicker('La semaine', 'Les horaires') + titre('Quand passer <em>chercher son pain.</em>') +
      '<p class="monte">' + (HOR ? fermetures() + '. Aujourd’hui, c’est ' + JOURS[j] + ' : la ligne est en couleur.' : 'Vos horaires prendront place ici, et la ligne du jour se colore toute seule. En haut de chaque page, le site dira si la boutique est ouverte, à la minute près.') + '</p>' +
      '<p class="monte vide-l">Ici, vos congés annuels et les jours fériés.</p></div>' +
      '<ul class="semaine">' + semaine + '</ul></div></section>' +
      '<section class="chez s de-c a-c"><div class="enveloppe">' + kicker('Chez ' + (gal ? 'nous' : 'vous'), gal ? 'La boutique en images' : 'Vos photos ici') +
      titre(gal ? 'Le fournil, <em>la boutique.</em>' : 'Le fournil, la vitrine, <em>votre équipe.</em>') +
      '<div class="ga-g">' + galerie + '</div>' + (gal ? '' : NOTE_ILLU) + '</div></section>' +
      '<section class="venir s de-c a-c"><div class="enveloppe venir-g">' +
      '<div>' + kicker('Nous trouver', VILLE) + titre(F.adresse ? e(F.adresse) : 'Au cœur de <em>' + e(VILLE) + '.</em>') +
      (F.communes && F.communes.length ? '<p class="monte">On vient aussi de ' + F.communes.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.</p>' : '') +
      '<p class="monte vide-l">Ici, où se garer, et l’arrêt de bus le plus proche.</p></div>' +
      '<div class="venir-c monte">' + (MOBILE ? '<p><span>Portable</span><a href="tel:' + intl(MOBILE) + '">' + e(MOBILE) + '</a></p>' : '') +
      (FIXE_T ? '<p><span>Boutique</span><a href="tel:' + intl(FIXE_T) + '">' + e(FIXE_T) + '</a></p>' : '') +
      (MAIL ? '<p><span>Mail</span><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></p>' : '') +
      (F.instagram ? '<p><span>Instagram</span><a href="https://www.instagram.com/' + e(F.instagram.replace(/^@/, '')) + '" target="_blank" rel="noopener">@' + e(F.instagram.replace(/^@/, '')) + '</a></p>' : '') +
      (F.facebook ? '<p><span>Facebook</span><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Notre page</a></p>' : '') +
      (!TEL && !MAIL ? '<p class="vide-l">Ici, votre téléphone.</p>' : '') + '</div></div></section>';
  }

  /* ---------------- tête, menu, pied, volet, voile ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '"><i>' + p[1] + '</i><span>' + p[2] + '</span></a>'; }).join('');
  var court = TYPE === 'patisserie' ? 'Boulangerie pâtisserie' : METIER;
  var tete = '<p class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<header class="tete" id="tete"><a class="marque" href="#fournil" data-p="fournil"><span class="mq-n">' + e(NOM) + '</span><span class="mq-m">' + e(court) + (VILLE ? ', ' + e(VILLE) : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="tete-tel" ' + TEL_L + '>' + (TEL ? 'Appeler' : 'Nous trouver') + '</a>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a>' +
    '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span></button></div></header>' +
    '<nav class="menu" id="menu" hidden aria-label="Menu">' + '<div class="menu-l">' + nav + '</div>' +
    '<div class="menu-bas">' + (TEL ? '<a class="bt plein" href="tel:' + intl(TEL) + '">Appeler, ' + e(TEL) + '</a>' : '') +
    '<a class="kz kz-m" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></nav>';
  var pagesPlus = TYPE === 'levain' ? ['Nos farines et nos meuniers', 'Les marchés de la semaine', 'Le pain à la ferme', 'Recrutement'] :
    PATISSERIE ? ['Les commandes de fêtes', 'Le traiteur', 'L’équipe du fournil', 'Recrutement : apprenti boulanger'] : ['Les commandes de fêtes', 'L’équipe du fournil', 'Nos farines', 'Recrutement : apprenti boulanger'];
  var credits = (F.credits || []).join(', ');
  var pied = '<footer class="pied s"><div class="enveloppe">' +
    '<div class="pd-g"><div class="pd-n"><p class="pd-nom">' + e(NOM) + '</p><p>' + e(METIER_V) + '</p>' + pastille() + '</div>' +
    '<nav class="pd-nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="pd-plus"><p><b>Ce site peut avoir autant de pages que vous voulez.</b> Par exemple :</p><ul>' + pagesPlus.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
    '<p class="pd-cr">Photos d’illustration' + (credits ? ' : ' + e(credits) + ', sur Pexels' : '') + '. À remplacer par les vôtres.' + (PRO.length ? ' Les photos de la boutique sont celles de ' + e(NOM) + '.' : '') + '</p>' +
    '<div class="pd-bas"><p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<br><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a></div></div></footer>';
  var voile = '<div class="voile" id="voile" aria-hidden="true"><span class="voile-c"></span><img class="voile-f" src="' + src(cle('voile'), true) + '" alt=""><p class="voile-t" id="voile-t"></p></div>';
  // le chargement : un cadre où passe la nuit (photos de la nuit au fournil) et l'heure qui court
  var ouverture = H.classList.contains('ouverture') ?
    '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-cadre">' + ['n1', 'n2', 'n4', 'n5'].map(function (k) {
      return '<img class="ouv-im" src="' + src(cle(k), true) + '" alt="" decoding="async">';
    }).join('') + '</div><p class="ouv-h"><span id="ouv-h">3</span> h <span id="ouv-m">00</span></p></div>' : '';

  var CONSTR = { fournil: pFournil, pain: pPain, vitrine: pVitrine, commander: pCommander, boutique: pBoutique };
  function typo(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|€|parts)\b/g, '$1 $2').replace(/(\d\d) (\d\d) (\d\d) (\d\d) (\d\d)/g, '$1 $2 $3 $4 $5'); }
  B.insertAdjacentHTML('afterbegin', typo(tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied + voile + ouverture));

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.25 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  var Y = 0;
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); Y = 0; }

  /* ---------------- arrivées au défilement ---------------- */
  var vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -7% 0px', threshold: .06 });
  function observer(page) {
    $$('.tm, .kicker, .ph, .monte, .tuile, .et-i, .semaine li, .mot', page).forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (FIXE || CALME) el.classList.add('vu'); else vigie.observe(el);
    });
  }

  /* ---------------- titres qui tiennent sur leur ligne ---------------- */
  function ajuster(racine) {
    $$('.ajuste', racine).forEach(function (h) {
      h.style.fontSize = '';
      var max = parseFloat(getComputedStyle(h).fontSize), w = h.clientWidth;
      if (!w) return;
      var plus = 0;
      $$('.m', h).forEach(function (m) { plus = Math.max(plus, m.scrollWidth); });
      if (plus > w) h.style.fontSize = Math.floor(max * w / plus * .96) + 'px';
    });
    $$('.ajuste-l', racine).forEach(function (p) {
      var cs = getComputedStyle(p.parentNode), col = p.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (!col) return;
      var s = p.firstChild; p.style.fontSize = '100px';
      var w = s.scrollWidth; var f = Math.min(col / w * 100 * .94, innerHeight * .16, 170);
      p.style.fontSize = Math.floor(f) + 'px';
    });
  }

  /* ---------------- galerie : rangées justifiées ---------------- */
  function ranger(racine) {
    $$('.ga-g', racine).forEach(function (g) {
      var fig = $$('.ga-ph', g); if (!fig.length) return;
      var W = g.clientWidth || innerWidth * .9, cible = innerWidth < 700 ? 170 : innerWidth < 1200 ? 260 : 320;
      var r = fig.map(function (f) { return parseFloat(f.style.getPropertyValue('--r')) || 1; }), tot = r.reduce(function (x, y) { return x + y; }, 0);
      var n = Math.max(1, Math.round(tot * cible / W)), part = tot / n, rangs = [[]], acc = 0;
      fig.forEach(function (f, i) {
        if (acc + r[i] / 2 > part * rangs.length && rangs.length < n && rangs[rangs.length - 1].length) rangs.push([]);
        rangs[rangs.length - 1].push(f); acc += r[i];
      });
      // une photo seule sur la dernière rangée : on la remonte
      if (rangs.length > 1 && rangs[rangs.length - 1].length === 1) rangs[rangs.length - 2].push(rangs.pop()[0]);
      g.textContent = '';
      rangs.forEach(function (l) { var d = D.createElement('div'); d.className = 'ga-r'; l.forEach(function (f) { d.appendChild(f); }); g.appendChild(d); });
    });
  }

  /* ---------------- ce qui suit le défilement (lu dans des mesures prises au redimensionnement) ---------------- */
  var M = { nuit: null, croute: null };
  var piste = null, nuitSec = null, croute = null, crP = null, crB = null, cuisMots = null, cuisEtat = -1;
  function mesurer() {
    var pg = $('.page:not([hidden])');
    nuitSec = pg && $('.nuit', pg); piste = nuitSec && $('.nuit-piste', nuitSec);
    M.nuit = null;
    if (piste && innerWidth >= 900 && innerHeight >= 520 && !CALME) {
      H.classList.add('nuit-cote');
      nuitSec.style.height = '';
      var largeur = piste.scrollWidth, vue = innerWidth;
      var course = Math.max(0, largeur - vue + Math.min(160, vue * .08));
      nuitSec.style.height = (innerHeight + course) + 'px';
      var top = nuitSec.getBoundingClientRect().top + (lenis ? lenis.scroll : window.scrollY);
      M.nuit = { top: top, course: course };
    } else if (piste) { H.classList.remove('nuit-cote'); nuitSec.style.height = ''; piste.style.transform = ''; }
    croute = pg && $('#croute', pg);
    M.croute = null;
    if (croute) {
      crP = $('.cr-p', croute); crB = $('.cr-b', croute); cuisMots = $$('.cuisson span', pg);
      var r = croute.getBoundingClientRect();
      M.croute = { top: r.top + (lenis ? lenis.scroll : window.scrollY), h: r.height };
    }
    defile(lenis ? lenis.scroll : window.scrollY, true);
  }
  var dernierT = -1;
  function defile(y, force) {
    Y = y;
    if (M.nuit) {
      var t = Math.min(1, Math.max(0, (y - M.nuit.top) / (M.nuit.course || 1)));
      if (force || Math.abs(t - dernierT) > .0005) { piste.style.transform = 'translate3d(' + (-t * M.nuit.course).toFixed(1) + 'px,0,0)'; dernierT = t; }
    }
    if (M.croute) {
      // de la pâte crue (pâle) à la croûte dorée, puis bien cuite, sur la hauteur de la photo
      var c = Math.min(1, Math.max(0, (y + innerHeight - M.croute.top - M.croute.h) / (M.croute.h * .9)));
      crP.style.opacity = Math.max(0, 1 - c * 2).toFixed(3);
      crB.style.opacity = Math.max(0, (c - .55) * 1.8).toFixed(3);
      var et = c < .3 ? 0 : c < .78 ? 1 : 2;
      if (et !== cuisEtat) { cuisEtat = et; cuisMots.forEach(function (s, i) { s.classList.toggle('on', i === et); }); }
    }
    var b = y > 30;
    if (b !== tetebas) { tetebas = b; tete.classList.toggle('bas', b); }
  }
  var tetebas = null, tete = $('#tete');
  if (lenis) lenis.on('scroll', function (l) { defile(l.scroll); }); else window.addEventListener('scroll', function () { defile(window.scrollY); }, { passive: true });
  var tR; window.addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(function () { var pg = $('.page:not([hidden])'); ajuster(pg); ranger(pg); mesurer(); if (lenis) lenis.resize(); }, 160); });

  /* ---------------- pages et voile de farine ---------------- */
  var courante = null, enCours = false;
  var voileEl = $('#voile'), voileT = $('#voile-t');
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    $$('[data-p]').forEach(function (l) { if (l.dataset.p === id && !l.classList.contains('bt') && !l.classList.contains('tuile') && !l.closest('.gat-l') && !l.classList.contains('marque')) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    courante = id; H.dataset.page = id; H.dataset.ton = TONS[id];
    var pg = $('.page[data-page="' + id + '"]');
    enHaut(); ajuster(pg); ranger(pg); observer(pg);
    if (lenis) lenis.resize();
    mesurer();
    D.title = NOM + (id === 'fournil' ? ', ' + METIER.toLowerCase() + (VILLE ? ' à ' + VILLE : '') : ', ' + NOMS[id].toLowerCase());
  }
  function aller(id, direct) {
    if (!NOMS[id]) id = 'fournil';
    if (id === courante && !direct) { if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo(0, 0); return; }
    fermerMenu();
    if (direct || CALME) { montrer(id); return; }
    if (enCours) return;
    enCours = true;
    voileT.innerHTML = '<i>' + HEURES[id].replace(' ', ' ') + '</i>' + NOMS[id];
    voileEl.classList.remove('on'); void voileEl.offsetWidth; voileEl.classList.add('on');
    setTimeout(function () { montrer(id); }, 560);
    setTimeout(function () { voileEl.classList.remove('on'); enCours = false; }, 1500);
  }
  function lireAncre() { var h = location.hash.replace('#', ''); return NOMS[h] ? h : null; }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[data-p]');
    if (!l) return;
    ev.preventDefault();
    if (l.dataset.gateau) preGateau = l.dataset.gateau;
    var id = l.dataset.p;
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
    if (id === 'commander') setTimeout(appliquerPre, CALME ? 0 : 620);
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'fournil'); });

  /* ---------------- menu du téléphone ---------------- */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.firstChild.textContent = 'Menu'; H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden; menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    burger.firstChild.textContent = o ? 'Fermer' : 'Menu';
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- ouvert ou fermé, à la minute ---------------- */
  setInterval(function () {
    var s = statutTexte(); if (s.court === ST.court && s.long === ST.long) return; ST = s;
    $$('[data-statut]').forEach(function (p) { p.className = p.className.replace(/\b(ouvert|ferme|bientot|inconnu)\b/, s.cls); $('.st-c', p).textContent = s.court; $('.st-l', p).textContent = s.long; });
  }, 30000);

  /* ---------------- la planche à pain ---------------- */
  (function () {
    var pg = $('.p-pain'); if (!pg) return;
    var bts = $$('.pl-b', pg), cadre = $('.pl-ph', pg), A = $('.pl-a', pg), Bi = $('.pl-b2', pg), tn = $('.pl-tn', pg), td = $('.pl-td', pg), cote = false;
    function choisir(i) {
      bts.forEach(function (b, k) { b.classList.toggle('actif', k === i); b.setAttribute('aria-pressed', String(k === i)); b.parentNode.classList.toggle('ouvert', k === i); });
      var x = L_PAINS[i], k = x.ph || 'croute';
      var neuf = cote ? A : Bi, vieux = cote ? Bi : A;
      neuf.onload = function () { neuf.classList.add('on'); vieux.classList.remove('on'); };
      neuf.alt = x.nom; neuf.srcset = src(k, true) + ' 800w, ' + src(k) + ' 1600w'; neuf.sizes = '45vw'; neuf.src = src(k);
      if (neuf.complete && neuf.naturalWidth) neuf.onload();
      cote = !cote;
      tn.textContent = x.nom; td.textContent = x.txt;
      cadre.classList.remove('bouge'); void cadre.offsetWidth; cadre.classList.add('bouge');
    }
    A.classList.add('on');
    bts[0].parentNode.classList.add('ouvert');
    bts.forEach(function (b, i) {
      b.addEventListener('click', function () { choisir(i); });
      b.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse' && !b.classList.contains('actif')) choisir(i); });
      b.addEventListener('focus', function () { if (!b.classList.contains('actif')) choisir(i); });
    });
  })();

  /* ---------------- combien de pains pour une tablée ---------------- */
  var tablee = null;
  (function () {
    var inp = $('#tab-in'); if (!inp) return;
    function pl(n, s, p) { return n > 1 ? p : s; }
    function maj() {
      var n = +inp.value, bag = Math.max(1, Math.ceil(n / 3.5)), camp = Math.floor(n / 7.5), reste = Math.max(0, Math.ceil((n - camp * 7.5) / 3.5));
      if (camp < 1) { camp = 1; reste = 0; }
      $('#tab-n').textContent = n; $('#tab-b').textContent = bag; $('#tab-bt').textContent = pl(bag, 'baguette', 'baguettes');
      $('#tab-c').textContent = camp; $('#tab-ct').textContent = pl(camp, 'pain de campagne', 'pains de campagne');
      $('#tab-b2').textContent = reste; $('#tab-bt2').textContent = pl(reste, 'baguette', 'baguettes');
      $('#tab-et').style.display = reste ? '' : 'none';
      tablee = bag;
    }
    inp.addEventListener('input', maj); maj();
    $('#tab-go').addEventListener('click', function () { preBaguettes = tablee; });
  })();

  /* ---------------- le bon de commande ---------------- */
  var preGateau = '', preBaguettes = 0;
  var majBon = function () {};
  var appliquerPre = function () {};
  (function () {
    var f = $('#cm-f'); if (!f) return;
    var qte = { p: L_PAINS.map(function () { return 0; }), v: L_VIENN.map(function () { return 0; }) };
    var cuis = {}, jour = null, heure = 450, gateau = '', parts = 8;
    var CUIS = ['pas trop cuite', '', 'bien cuite'];
    // les jours proposés : demain, après-demain (ou les prochains jours ouverts), un autre jour
    var aujd = auj(), base = new Date(aujd.getFullYear(), aujd.getMonth(), aujd.getDate());
    function ouvert(d) { return !HOR || HOR[d.getDay()].length; }
    var choix = [], k = 1;
    while (choix.length < 2 && k < 10) { var d = plus(base, k); if (ouvert(d)) choix.push(d); k++; }
    var jn = $('#cm-jn'), puces = $('#cm-j');
    puces.innerHTML = choix.map(function (d, i) {
      var j = jours(base, d), mot = j === 1 ? 'Demain' : j === 2 ? 'Après-demain' : JOURS[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); });
      return '<button type="button" data-d="' + i + '" aria-pressed="' + (i === 0) + '"><b>' + mot + '</b><span>' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()] + '</span></button>';
    }).join('') + '<button type="button" data-d="x" aria-pressed="false"><b>Un autre jour</b><span>au choix</span></button>';
    if (HOR && jours(base, choix[0]) > 1) jn.textContent = 'Demain, la boutique est fermée : premier jour possible, ' + joliJour(choix[0]) + '.';
    var autre = $('#cm-autre'), dateIn = $('#cm-date');
    function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    dateIn.min = iso(plus(base, 1)); dateIn.value = iso(choix[0]);
    jour = choix[0];
    function bornes() {
      var hr = $('#cm-hr'), hn = $('#cm-hn');
      var r = HOR ? HOR[jour.getDay()] : null;
      if (r && r.length) {
        hr.min = r[0][0]; hr.max = r[r.length - 1][1] - 15;
        var pauses = r.length > 1 ? ' (fermé de ' + hm(r[0][1]) + ' à ' + hm(r[1][0]) + ')' : '';
        hn.textContent = 'Ouvert ce jour-là de ' + hm(r[0][0]) + ' à ' + hm(r[r.length - 1][1]) + pauses + '.';
      } else if (HOR) { hn.textContent = 'La boutique est fermée ce jour-là : choisissez un autre jour.'; }
      else { hr.min = 390; hr.max = 1170; hn.textContent = 'Les heures possibles suivront vos horaires d’ouverture.'; }
      heure = Math.min(+hr.max, Math.max(+hr.min, heure));
      if (r && r.length > 1) for (var i = 0; i < r.length - 1; i++) if (heure >= r[i][1] && heure < r[i + 1][0]) heure = r[i + 1][0];
      hr.value = heure; $('#cm-ho').textContent = hm(heure);
    }
    puces.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      $$('button', puces).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (b.dataset.d === 'x') { autre.hidden = false; var v = dateIn.value.split('-'); jour = new Date(+v[0], +v[1] - 1, +v[2]); dateIn.focus(); }
      else { autre.hidden = true; jour = choix[+b.dataset.d]; }
      bornes(); majBon();
    });
    dateIn.addEventListener('change', function () { var v = dateIn.value.split('-'); if (v.length === 3) { jour = new Date(+v[0], +v[1] - 1, +v[2]); bornes(); majBon(); } });
    $('#cm-hr').addEventListener('input', function () {
      heure = +this.value;
      var r = HOR ? HOR[jour.getDay()] : null;
      if (r && r.length > 1) for (var i = 0; i < r.length - 1; i++) if (heure >= r[i][1] && heure < r[i + 1][0]) heure = heure - r[i][1] < r[i + 1][0] - heure ? r[i][1] - 15 : r[i + 1][0];
      $('#cm-ho').textContent = hm(heure); majBon();
    });
    $$('.cm-i', f).forEach(function (li) {
      var cat = li.dataset.cat, i = +li.dataset.i, out = $('output', li);
      function pose(n) { qte[cat][i] = Math.max(0, Math.min(99, n)); out.textContent = qte[cat][i]; li.classList.toggle('pris', qte[cat][i] > 0); majBon(); }
      li._pose = pose;
      $('.plus', li).addEventListener('click', function () { pose(qte[cat][i] + 1); });
      $('.moins', li).addEventListener('click', function () { pose(qte[cat][i] - 1); });
      $$('.cuit button', li).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.cuit button', li).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          cuis[cat + i] = +b.dataset.c; li.dataset.cuit = b.dataset.c; if (!qte[cat][i]) pose(1); else majBon();
        });
      });
    });
    var gt = $('#cm-gt'), gd = $('#cm-gd');
    function choisirGateau(g) {
      gateau = gateau === g ? '' : g;
      $$('button', gt).forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.g === gateau)); });
      gd.hidden = !gateau; majBon();
    }
    gt.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) choisirGateau(b.dataset.g); });
    $('#cm-pr').addEventListener('input', function () { parts = +this.value; $('#cm-po').textContent = parts; majBon(); });
    ['#cm-msg', '#cm-nom', '#cm-mot'].forEach(function (s) { var x = $(s); if (x) x.addEventListener('input', function () { majBon(); }); });

    var avant = {};
    function lignes() {
      var l = [];
      L_PAINS.forEach(function (x, i) { if (qte.p[i]) { var c = cuis['p' + i]; l.push({ k: 'p' + i, n: qte.p[i], t: x.nom + (c != null && CUIS[c] ? ', ' + CUIS[c] : ''), prix: x.prix }); } });
      L_VIENN.forEach(function (x, i) { if (qte.v[i]) l.push({ k: 'v' + i, n: qte.v[i], t: x.nom, prix: x.prix }); });
      if (gateau) { var msg = ($('#cm-msg') || {}).value; l.push({ k: 'g', n: 1, t: gateau + (PATISSERIE ? ', ' + parts + ' parts' : ', pour ' + parts + ' personnes'), s: msg ? '« ' + msg + ' »' : '' }); }
      return l;
    }
    function euros(p) { var m = String(p || '').replace(',', '.').match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; }
    majBon = function () {
      var l = lignes(), nom = $('#cm-nom').value.trim(), mot = $('#cm-mot').value.trim();
      var quand = (jours(base, jour) === 1 ? 'demain, ' : '') + joliJour(jour) + ', vers ' + hm(heure);
      $('#bon-q').textContent = 'Pour ' + quand;
      var ls = $('#bon-ls');
      if (!l.length) ls.innerHTML = '<p class="bon-vide">Ajoutez un pain, un croissant ou un gâteau : la ligne s’écrit ici.</p>';
      else ls.innerHTML = l.map(function (x) {
        var neuf = avant[x.k] !== x.n + x.t + (x.s || '');
        return '<p class="bon-l' + (neuf ? ' neuf' : '') + '"><b>' + x.n + '</b><span>' + e(x.t) + (x.s ? '<br><i>' + e(x.s) + '</i>' : '') + '</span></p>';
      }).join('');
      avant = {}; l.forEach(function (x) { avant[x.k] = x.n + x.t + (x.s || ''); });
      var tot = 0, connu = l.length > 0;
      l.forEach(function (x) { var p = euros(x.prix); if (x.k === 'g' || isNaN(p)) connu = false; else tot += p * x.n; });
      $('#bon-tot').textContent = connu ? 'Environ ' + tot.toFixed(2).replace('.', ',') + ' €, réglés en passant' : (l.length ? 'Le prix vous est confirmé par retour.' : '');
      $('#bon-a').innerHTML = (nom ? 'Au nom de <b>' + e(nom) + '</b>' : '<span class="bon-manque">Votre prénom, pour la mettre de côté</span>') + (mot ? '<br><i>' + e(mot) + '</i>' : '');
      // le message préparé
      var txt = 'Bonjour, je voudrais commander pour ' + quand + ' :\n' + l.map(function (x) { return '- ' + x.t + (x.s ? ' ' + x.s : '') + ' : ' + x.n; }).join('\n') +
        (mot ? '\n' + mot : '') + '\n' + (nom ? 'Au nom de ' + nom + '. ' : '') + 'Merci !';
      var sms = $('#cm-sms'), ml = $('#cm-mail');
      var vide = !l.length;
      if (sms) { sms.href = vide ? '#' : 'sms:' + intl(MOBILE) + '?&body=' + encodeURIComponent(txt); sms.classList.toggle('eteint', vide); sms.setAttribute('aria-disabled', String(vide)); }
      if (ml) { ml.href = vide ? '#' : 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Commande pour ' + joliJour(jour)) + '&body=' + encodeURIComponent(txt); ml.classList.toggle('eteint', vide); }
      $('#bon').classList.toggle('plein', !vide);
    };
    $$('#cm-sms, #cm-mail').forEach(function (b) { b.addEventListener('click', function (ev) { if (b.classList.contains('eteint')) { ev.preventDefault(); var p = $('.cm-l button.plus', f); if (p) p.focus(); } }); });
    appliquerPre = function () {
      if (preGateau) { var g = preGateau; preGateau = ''; if (gateau !== g) { var b = $$('button', gt).filter(function (x) { return x.dataset.g === g; })[0]; if (b) choisirGateau(g); } }
      if (preBaguettes) { var n = preBaguettes; preBaguettes = 0; var li = $$('.cm-i[data-cat="p"]', f).filter(function (x) { return /baguette/i.test(L_PAINS[+x.dataset.i].nom); })[0] || $('.cm-i[data-cat="p"]', f); li._pose(n); }
    };
    bornes(); majBon();
  })();

  /* ---------------- Ouverture : la nuit passe en une seconde, puis la photo d'accueil va à sa place ----------------
     html.ouverture (posée par la page) : le site est déjà là, éteint. Dans un cadre au centre, quatre moments de la nuit
     (la pâte, elle lève, la grigne, le four) passent en coupe franche pendant que l'heure court de 3 h à 7 h ; à 7 h, le
     cadre montre la photo d'accueil, qui glisse et s'agrandit jusqu'à sa place exacte dans l'accueil pendant que le reste
     de l'accueil arrive. Il attend les polices et les photos (0,8 s au moins, 2,5 s au plus).
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms). */
  aller(lireAncre() || 'fournil', true);
  window.OUVERTURE = (function () {
    var ov = $('#ouv');
    if (!ov) return null;
    var TL = 1150, TT = 950, MAX = 2500, FIN_NUIT = .74;
    var cadre = $('.ouv-cadre', ov), ims = $$('.ouv-im', ov), hE = $('#ouv-h'), mE = $('#ouv-m'), heure = $('.ouv-h', ov);
    var pg = $('.page:not([hidden])'), fig = pg && ($('.hc-v', pg) || $('.hb-ph', pg) || $('.ha-ph', pg));
    var heroImg = fig && $('img', fig);
    if (!fig || !heroImg) { ov.parentNode.removeChild(ov); H.classList.remove('ouverture'); return null; }
    // la photo d'accueil, posée sur sa section le temps du voyage (sous les textes de l'accueil, au-dessus de la photo)
    var vol = D.createElement('div'); vol.className = 'ouv-vol';
    var volImg = D.createElement('img'); volImg.alt = ''; volImg.decoding = 'async'; vol.appendChild(volImg); fig.parentNode.appendChild(vol);
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now();
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null,
      (heroImg.decode ? heroImg.decode() : Promise.resolve()).catch(function () {}).then(function () {
        volImg.src = heroImg.currentSrc || heroImg.src;
        return volImg.decode ? volImg.decode().catch(function () {}) : null;
      })].concat(ims.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; }));
    Promise.all(attentes).then(function () { pret = true; });
    // l'horloge ne part qu'une fois la première image de la nuit prête (le cadre n'apparaît jamais vide)
    var premier = false;
    (ims[0].decode ? ims[0].decode() : Promise.resolve()).catch(function () {}).then(function () { premier = true; });
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var doux = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var sin = function (x) { return .5 - .5 * Math.cos(Math.PI * x); };
    var lerp = function (a, b, x) { return a + (b - a) * x; };
    var rayon = parseFloat(getComputedStyle(fig).borderTopLeftRadius) || 0;
    function cadreF() {
      var vw = innerWidth, vh = innerHeight, w = vw < 700 ? Math.min(214, vw * .56) : Math.min(290, vw * .2), h = Math.min(w * 1.25, vh * .5);
      w = h / 1.25;
      return { l: (vw - w) / 2, t: (vh - h) / 2 - Math.min(30, vh * .04), w: w, h: h };
    }
    function dessine(t) {
      var F = cadreF(), nuit = t < TL * FIN_NUIT;
      // les quatre moments de la nuit, en coupe franche, chacun qui se pose (léger recul de l'image)
      var n = ims.length, pas = TL * FIN_NUIT / n, k = Math.floor(t / pas);
      cadre.style.cssText = 'left:' + F.l + 'px;top:' + F.t + 'px;width:' + F.w + 'px;height:' + F.h + 'px;opacity:' + (nuit && premier ? 1 : 0);
      ims.forEach(function (im, i) {
        var on = nuit && i === k;
        im.style.opacity = on ? 1 : 0;
        if (on) im.style.transform = 'scale(' + (1.16 - .16 * doux(dans(i * pas, (i + 1) * pas, t))).toFixed(4) + ')';
      });
      // l'heure : de 3 h 00 à 7 h 00, par cinq minutes, sous le cadre
      var mins = Math.round(sin(dans(0, TL * .96, t)) * 48) * 5, h = 3 + Math.floor(mins / 60), m = mins % 60;
      hE.textContent = h; mE.textContent = (m < 10 ? '0' : '') + m;
      var sortH = dans(TL, TL + TT * .28, t);
      heure.style.left = (F.l + F.w / 2) + 'px';
      heure.style.top = (F.t + F.h + 18) + 'px';
      heure.style.opacity = premier ? (1 - sortH).toFixed(3) : 0;
      heure.style.transform = 'translate(-50%,' + (-14 * doux(sortH)).toFixed(1) + 'px)';
      // à 7 h : la photo d'accueil dans le cadre, puis elle glisse jusqu'à sa place dans l'accueil
      var R = fig.getBoundingClientRect(), o = ease(dans(TL, TL + TT * .78, t)), x = dans(TL + TT * .78, TL + TT, t);
      vol.style.cssText = nuit ? 'opacity:0' : 'left:' + lerp(F.l, R.left, o).toFixed(1) + 'px;top:' + lerp(F.t, R.top, o).toFixed(1) + 'px;width:' + lerp(F.w, R.width, o).toFixed(1) +
        'px;height:' + lerp(F.h, R.height, o).toFixed(1) + 'px;border-radius:' + lerp(4, rayon, o).toFixed(1) + 'px;opacity:' + (1 - x).toFixed(3) + ';--g:' + sin(dans(TL + TT * .15, TL + TT * .7, t)).toFixed(3);
      volImg.style.objectPosition = getComputedStyle(heroImg).objectPosition;
      volImg.style.transform = !nuit && t < TL ? 'scale(' + (1.16 - .16 * doux(dans(TL * FIN_NUIT, TL, t))).toFixed(4) + ')' : '';
      fig.style.visibility = o >= 1 ? '' : 'hidden';
    }
    function ouvrir() {
      if (ouvert) return; ouvert = true;
      H.classList.remove('ouverture'); H.classList.add('ouvre');
    }
    function finir() {
      if (fin) return; fin = true;
      H.classList.remove('ouverture', 'ouvre');
      fig.style.visibility = '';
      [ov, vol].forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
      mesurer(); if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // on tient sur la photo d'accueil tant que photos et polices ne sont pas prêtes (2,5 s au plus en tout)
      if (!premier && now - debut < 700) dt = 0;
      if (!pret && now - debut < MAX - TT && t + dt > TL * .95) t = TL * .95; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; premier = true; t = ms;
      if (t >= TL) {
        ouvrir();
        getComputedStyle(B).opacity;
        // les arrivées de l'accueil (transitions CSS) : à leur instant
        (D.getAnimations ? D.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = Math.min(t - TL, 5000); } catch (x) {} });
      }
      dessine(Math.min(t, TL + TT - 1));
      return t;
    }
    if (lenis) lenis.stop();
    ov.addEventListener('click', function () { if (t < TL) t = TL; });
    var mImg = Q.match(/[?&]image=(\d+)/);
    dessine(0);
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  D.fonts && D.fonts.ready && D.fonts.ready.then(function () { var pg = $('.page:not([hidden])'); ajuster(pg); mesurer(); });
  window.addEventListener('load', function () { mesurer(); if (lenis) lenis.resize(); });
})();
