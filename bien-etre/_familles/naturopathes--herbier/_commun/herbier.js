/* Famille « naturopathes, DA L'herboristerie » (refaite le 10/12/2026). Écrit toute la maquette à partir de window.FICHE
   (voir _outils/generer.py) et des textes de herbier-textes.js.
   L'idée : la devanture peinte d'une herboristerie de quartier. Le store rayé se déroule, le nom se dore sur le bandeau,
   les vitrines s'allument ; on défile, les portes s'ouvrent et l'on entre. Dedans : un herbier dont les pages tournent
   au défilement, un meuble à tiroirs pour les plantes, la cure de saison (la vraie date choisit la saison), et quatre
   questions qui écrivent la demande de rendez-vous (SMS ou mail depuis le téléphone du visiteur). Aucun diagnostic.
   Ne lit jamais la préférence système de mouvement réduit : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture.
   Essais : ?palette=absinthe|safran|corail|terre  ?polices=didone|gravure|fell  ?date=2027-05-01  ?porte=0.5  ?livre=2.5 */
(function () {
  'use strict';
  var F = window.FICHE || {}, TX = window.HERBIER_TEXTES, CAT = window.HERBIER_PHOTOS || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/'/g, '’').replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  function ef(t) { return fr(e(t).replace(/&#39;/g, '’')); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function min1(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function seg(t, a, b) { return borne((t - a) / (b - a), 0, 1); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  var calme = H.classList.contains('calme');

  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
  })();
  function fnv(s) { var h = 0x811c9dc5; s = unescape(encodeURIComponent(s)); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var GRAINE = fnv(F.slug || F.dossier || F.nom || 'x');

  /* ---------------- la fiche ---------------- */
  var nom = (F.nom || F.personne || 'Votre cabinet').trim();
  var personne = (F.personne || '').trim();
  var prenom = (F.prenom || (personne.split(/\s+/)[0]) || '').trim();
  var ville = (F.ville || '').trim();
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var metier = (function () {
    var a = /^(.+?) (?:à|au|aux) /.exec(F.accroche || '');
    var m = a && a[1].length < 60 ? a[1] : (F.metier || 'Naturopathe');
    return cap(m.trim());
  })();
  var PRA = F.pratique && TX.pratiques[F.pratique] ? F.pratique : 'naturo';
  var PR = TX.pratiques[PRA];
  var chiffres = function (s) { return String(s || '').replace(/\D/g, ''); };
  var tel = F.mobile || F.tel || F.fixe || '';
  var telN = chiffres(tel); if (/^33/.test(telN)) telN = '0' + telN.slice(2);
  var telLien = tel ? (F.telLien || ('tel:+33' + telN.slice(1))) : '';
  var portable = /^0[67]\d{8}$/.test(telN);
  var mail = F.mail || '';
  var rdvTxt = F.rdv || 'Sur rendez-vous';
  var lisible = function (x) { return typeof x === 'string' ? x : x && (x.texte || x.titre || '') || ''; };
  var citation = lisible((F.approche || [])[0]) || F.description || F.conviction || '';
  var apropos = (F.apropos || []).map(lisible).filter(Boolean);
  var tarifs = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var communes = (F.communes || []).filter(Boolean);
  var PERSO = (F.photos || []).slice();
  var SPEC_CLES = (F.specialites || []).filter(function (k) { return TX.specialites[k]; });
  if (!SPEC_CLES.length) SPEC_CLES = PR.defaut.slice();
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&’']+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

  /* ---------------- la date (réelle, ou ?date=) et les saisons ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11) : new Date(); })();
  var J0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var dateLongue = J0.getDate() + (J0.getDate() === 1 ? 'er' : '') + ' ' + MOIS[J0.getMonth()];
  var SAISONS = TX.saisons;
  var SN = (function () {
    var y = J0.getFullYear(), l = [];
    [y - 1, y, y + 1].forEach(function (a) { SAISONS.forEach(function (s, i) { l.push({ i: i, d: new Date(a, s.debut[0], s.debut[1]) }); }); });
    var cour = null, proch = null;
    l.forEach(function (x) { if (x.d <= J0) cour = x; else if (!proch) proch = x; });
    var dans = Math.round((proch.d - J0) / 864e5);
    return { cour: cour.i, proch: proch.i, dans: dans, vedette: dans <= 21 ? proch.i : cour.i };
  })();
  function joursTxt(n) { return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  var SV = SAISONS[SN.vedette];
  var saisonDe = { printemps: 'de printemps', ete: 'd’été', automne: 'd’automne', hiver: 'd’hiver' };
  var phraseSaison = 'Nous sommes le ' + dateLongue + '. ' + (SN.vedette === SN.proch ? SAISONS[SN.proch].n + ' commence ' + joursTxt(SN.dans) + ' : c’est le moment de préparer sa cure.' : SV.n + ' est là. ' + SAISONS[SN.proch].n + ' arrive ' + joursTxt(SN.dans) + '.');

  /* ---------------- les photos ---------------- */
  var credits = {}, RATIO = {}, vus = {};
  (function () { for (var c in CAT) CAT[c].forEach(function (x) { credits[x[0]] = x[1]; RATIO[x[0]] = x[3] || .75; }); })();
  function existe(k) { return !!credits[k]; }
  function prise(k) { for (var j = 0; j < PERSO.length; j++) if (String(PERSO[j]).indexOf('/' + k + '.') >= 0 || String(PERSO[j]).indexOf('/' + k + '-') >= 0) return true; return false; }
  function tire(cat, i) { var l = (CAT[cat] || []).filter(function (x) { return !prise(x[0]); }); return l.length ? l[((i || 0) % l.length + l.length) % l.length][0] : null; }
  function ph(k) { return '../_commun/photos/' + k; }
  function img(k, alt, tailles, charge, cls) {
    if (!k) return '';
    var c = cls ? ' class="' + cls + '"' : '';
    if (typeof k === 'object') return '<img' + c + ' src="' + e(k.f) + '" alt="' + e(alt || 'Une photo de ' + nom) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    vus[k] = 1;
    return '<img' + c + ' src="' + ph(k) + '-800.webp" srcset="' + ph(k) + '-800.webp 800w, ' + ph(k) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 90vw, 40vw') +
      '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? { f: PERSO[persoPris++] } : null; }
  function photoSaison(id) {
    var m = { printemps: [tire('printemps', 0)], ete: [tire('ete', 0), tire('fleur', 6)], automne: [tire('automne', 0), tire('feuille', 2)], hiver: [tire('hiver', 0), tire('tisane', 4)] }[id] || [];
    for (var i = 0; i < m.length; i++) if (m[i]) return m[i];
    return tire('herbier', 0);
  }

  /* les plantes de l'herbier, chacune avec sa photo sur fond blanc (posée sur le papier, en multiplication) */
  var PH_PLANTE = { lavande: 'brin-06', romarin: 'brin-02', souci: 'fleur-03', menthe: 'brin-07', camomille: 'fleur-02', thym: 'brin-04', sureau: 'fleur-15', eucalyptus: 'brin-15', carotte: 'fleur-14', basilic: 'brin-09', persil: 'brin-16' };
  var HB = TX.herbier.map(function (p) { var k = PH_PLANTE[p.ph]; return existe(k) ? { p: p, k: k } : null; }).filter(Boolean);

  /* ---------------- petits morceaux ---------------- */
  function mots(t) {
    var i = 0;
    return fr(t).split(/(<em>.*?<\/em>)/).map(function (part) {
      var it = /^<em>/.test(part), txt = part.replace(/<\/?em>/g, '');
      var h = txt.split(' ').map(function (m) { return m ? '<span class="m"><span style="--i:' + (i++) + '">' + e(m) + '</span></span>' : ''; }).join(' ');
      return it ? '<em>' + h + '</em>' : h;
    }).join('');
  }
  function titre(t, niveau, cls) { return '<' + (niveau || 'h2') + ' class="' + (cls || 'tt') + ' monte">' + mots(t) + '</' + (niveau || 'h2') + '>'; }
  function sur(t) { return '<p class="sur">' + ef(t) + '</p>'; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';
  var FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', n: 'Accueil' },
    { id: 'bilan', n: PR.onglet || PR.bilan[0] },
    { id: 'plantes', n: 'Les plantes' },
    { id: 'saisons', n: 'La cure de saison' },
    { id: 'rendez-vous', n: 'Rendez-vous' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function pageDe(id) { return PAGES[IDS.indexOf(id)]; }
  var telA = tel ? '<a class="lien" href="' + e(telLien) + '">Appeler le ' + e(tel) + '</a>' : '';

  /* ================= ACCUEIL ================= */
  function devanture() {
    var lettres = 0;
    var enseigne = MOTS_NOM.map(function (m) { return '<span class="m">' + m.split('').map(function (c) { return c === ' ' ? ' ' : '<span class="l" style="--i:' + (lettres++) + '">' + e(c) + '</span>'; }).join('') + '</span>'; }).join(' ');
    var specs = SPEC_CLES.slice(0, 3).map(function (k) { return '<span>' + ef(TX.specialites[k][0]) + '</span>'; }).join('');
    var vitD = '<span>' + ef(rdvTxt.replace(/,.*$/, '')) + '</span>' + (ville ? '<span>' + ef(ville) + '</span>' : '');
    var dedans = sienne() || tire('table', 9) || tire('mortier', 6);
    var vitrine = function (cote, k, txt) {
      return '<div class="vit ' + cote + '"><div class="vit-v">' + img(k, '', '(max-width: 900px) 30vw, 22vw', 'eager') + '<i class="reflet"></i><p class="peint">' + txt + '</p></div><div class="soub"><i></i></div></div>';
    };
    var vantail = function (cote, pancarte) {
      return '<div class="vtl ' + cote + '"><div class="vtl-f"><div class="vtl-v"><i></i><i></i><i></i><i></i><i></i><i></i>' + (pancarte ? '<div class="pancarte"><i class="fil"></i><b>Ouvert</b><small>' + ef(rdvTxt.replace(/,.*$/, '').toLowerCase()) + '</small></div>' : '') + '</div><div class="vtl-p"><i></i></div><i class="poignee"></i></div><div class="vtl-d"></div></div>';
    };
    return '<section class="dev" id="dev" aria-label="' + e(nom) + ', ' + e(metier) + (aVille ? ' ' + e(aVille) : '') + '">' +
      '<div class="dev-sc"><div class="mur" aria-hidden="true"></div><div class="dev-plein" id="devPlein" aria-hidden="true">' + img(dedans, '', '100vw', 'eager') + '</div>' +
      '<div class="fac" id="fac"><div class="corniche"></div><div class="bandeau"><h1 class="enseigne" id="enseigne"><span class="eg">' + enseigne + '</span></h1></div>' +
      '<div class="store" aria-hidden="true"><i class="toile"></i><i class="festons"></i></div>' +
      '<div class="rdc"><i class="pil"></i>' + vitrine('g', tire('mortier', 1), specs) + '<i class="pil"></i>' +
      '<div class="porte" id="porte"><div class="imposte"><span>' + ef(metier) + '</span></div><div class="baie" id="baie">' + vantail('g', false) + vantail('d', true) + '</div><i class="seuil"></i></div>' +
      '<i class="pil"></i>' + vitrine('d', tire('mortier', 7), vitD) + '<i class="pil"></i></div></div>' +
      '<div class="trottoir" aria-hidden="true"></div>' +
      '<div class="dev-bas"><p class="dev-met">' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + '</p><div class="dev-act"><a class="btn" href="#rendez-vous">Prendre <span class="insec">rendez-vous</span></a>' + telA + '</div>' +
      '<p class="entrez" aria-hidden="true"><span>Descendez, la porte s’ouvre</span><i></i></p></div>' +
      '<div class="dev-dedans" id="devDedans"><p class="dd-sur">Bienvenue chez ' + ef(nom) + '</p><p class="dd-t">' + ef(PR.quoi) + '</p></div>' +
      '</div></section>';
  }

  var LVL = [];
  function livre() {
    var l = HB.slice(), d0 = GRAINE % Math.max(l.length, 1);
    l = l.slice(d0).concat(l.slice(0, d0));
    LVL = l.slice(0, 5);
    var N = LVL.length; if (!N) return '';
    var nb = ['', 'Une plante', 'Deux plantes', 'Trois plantes', 'Quatre plantes', 'Cinq plantes'][N];
    var texte = function (x, i) {
      var p = x.p;
      return '<div class="pg-in"><span class="pg-no">N° ' + (i + 1) + '</span><p class="pg-nom">' + ef(p.n) + '</p><p class="pg-lat">' + ef(p.l) + '</p>' +
        '<dl class="pg-l"><div><dt>On cueille</dt><dd>' + ef(p.p) + '</dd></div><div><dt>Quand</dt><dd>' + ef(p.s) + '</dd></div></dl>' +
        '<p class="pg-u">' + ef(p.u) + '</p><p class="pg-pied">Un usage d’autrefois, pas un conseil.</p></div>';
    };
    var fin = '<div class="pg-in fin"><span class="pg-no">Fin</span><p class="pg-nom">Les autres plantes ? <em>Au cabinet.</em></p><a class="btn" href="#rendez-vous">Prendre <span class="insec">rendez-vous</span></a><a class="lien" href="#plantes">Ouvrir les tiroirs</a></div>';
    var feuillets = LVL.map(function (x, i) {
      var p = x.p;
      return '<div class="ft" data-i="' + i + '"><div class="ft-f pg recto"><span class="pg-no">N° ' + (i + 1) + '</span><div class="pg-ph">' + img(x.k, p.n, '(max-width: 900px) 80vw, 30vw') + '</div>' +
        '<p class="pg-leg"><b>' + ef(p.n) + '</b><i>' + ef(p.l) + '</i><span class="pg-uu">' + ef(p.u) + '</span></p><i class="ombre"></i></div>' +
        '<div class="ft-d pg verso" aria-hidden="true">' + (i < N - 1 ? texte(LVL[i + 1], i + 1) : fin) + '<i class="ombre"></i></div></div>';
    }).join('');
    return '<section class="livre" id="livre"><div class="lv-sc"><div class="lv-t">' + sur('L’herbier du cabinet') + titre(nb + ', <em>page à page</em>') + '<p class="lv-aide">Descendez : les pages tournent toutes seules.</p></div>' +
      '<div class="lv" id="lv"><i class="lv-couv" aria-hidden="true"></i><i class="signet" aria-hidden="true"></i><div class="pg verso lv-g">' + texte(LVL[0], 0) + '</div><div class="pg recto lv-d"><div class="garde"><div class="exl"><span>Ex-libris</span><b>' + e(nom) + '</b><i>' + ef(ville || metier) + '</i></div></div>' + fin + '</div>' + feuillets + '</div>' +
      '<div class="lv-nav"><button type="button" id="lvPrec" aria-label="Page précédente">' + FLECHE + '</button><span id="lvNum">1 / ' + N + '</span><button type="button" id="lvSuiv" aria-label="Page suivante">' + FLECHE + '</button></div>' +
      '</div></section>';
  }

  function accueil() {
    var html = devanture();
    // qui vous reçoit
    var cam = sienne();
    var camK = cam || tire('table', 7) || tire('tisane', 2);
    var qui = personne && personne !== nom ? personne : (prenom && nom.indexOf(prenom) === 0 ? nom : personne || '');
    var faits = apropos.length ? apropos.slice(0, 3).map(function (a) { return '<li>' + ef(a) + '</li>'; }).join('') :
      '<li>' + ici('Ici, votre formation') + '</li><li>' + ici('Ici, depuis quand vous recevez') + '</li><li>' + ici('Ici, le cabinet') + '</li>';
    html += '<section class="qui"><div class="env qui-in"><figure class="qui-ph monte">' + img(camK, cam ? 'Une photo de ' + nom : '', '(max-width: 900px) 88vw, 36vw') +
      (cam ? '' : '<figcaption>Photo d’illustration, à remplacer par la vôtre.</figcaption>') + '</figure><div class="qui-t">' + sur('Qui vous reçoit') +
      (citation ? '<p class="citation monte">« ' + ef(citation) + ' »</p>' : '<p class="citation monte">' + ici('Ici, quelques mots de vous : pourquoi les plantes, comment vous recevez.') + '</p>') +
      (qui ? '<p class="signe monte">' + ef(qui) + '</p>' : '') + '<ul class="faits monte">' + faits + '</ul></div></div></section>';
    html += livre();
    // la cure de saison
    html += '<section class="ss"><i class="festons-h" aria-hidden="true"></i><div class="env ss-in"><div class="ss-t">' + sur('La cure de saison') + titre(SV.n + ', <em>' + SV.verbe + '</em>') +
      '<p class="ss-date monte">' + ef(phraseSaison) + '</p><ul class="ss-g monte">' + SV.gestes.slice(0, 3).map(function (g) { return '<li>' + ef(g) + '</li>'; }).join('') + '</ul>' +
      '<a class="btn clair" href="#saisons">Voir la cure ' + saisonDe[SV.id] + '</a></div><figure class="ss-ph monte">' + img(photoSaison(SV.id), '', '(max-width: 900px) 88vw, 40vw') + '</figure></div></section>';
    // pourquoi on vient
    html += '<section class="motifs"><div class="env">' + sur('On vient souvent pour') + '<ul class="mo">' +
      TX.motifs.map(function (m, i) { return '<li class="monte" style="--d:' + (i * .07) + 's"><a href="#' + m[1] + '"><span>' + ef(m[0]) + '</span>' + FLECHE + '</a></li>'; }).join('') + '</ul></div></section>';
    // les photos du praticien
    var reste = PERSO.slice(persoPris);
    if (reste.length) {
      var montrees = reste.slice(0, 12);
      html += '<section class="galerie"><div class="env">' + sur('Le cabinet en images') + '<div class="gal" data-n="' + montrees.length + '">' + montrees.map(function (p) { return '<figure class="monte">' + img({ f: p }) + '</figure>'; }).join('') + '</div></div></section>';
    }
    html += appel();
    return html;
  }
  function appel() {
    return '<section class="appel"><div class="env appel-in"><p class="appel-t">' + mots('Quatre questions, <em>et c’est prêt.</em>') + '</p><p class="appel-s">Vous répondez, le message de rendez-vous se remplit. Il part de votre téléphone.</p>' +
      '<a class="btn" href="#rendez-vous">Écrire ma demande</a></div></section>';
  }

  /* ================= LE BILAN ================= */
  function bilan() {
    var html = '<section class="tete-page"><div class="env tp-in"><div>' + sur('Le premier rendez-vous') + titre('Faire le point, <em>sans se presser</em>', 'h1') +
      '<p class="chapo monte">Le premier rendez-vous est le plus long. On fait le tour de votre quotidien, puis vous repartez avec quelques conseils écrits.</p></div>' +
      '<figure class="tp-ph monte">' + img(tire('table', 1), '', '(max-width: 900px) 88vw, 34vw') + '</figure></div></section>';
    var propres = !F.etapesEmplacement && (F.etapes || []).filter(function (x) { return x && x.titre && !/^Ici,/.test(x.texte || ''); });
    var lignes = propres && propres.length >= 2 ? propres.map(function (x) { return [x.titre, x.texte || '']; }) : TX.feuille;
    html += '<section class="deroule"><div class="env">' + lignes.map(function (l, i) { return '<div class="dr monte" style="--d:' + (i * .05) + 's"><p class="dr-m">' + ef(l[0]) + '</p><p class="dr-t">' + ef(l[1]) + '</p></div>'; }).join('') + '</div></section>';
    html += '<section class="nonmed"><div class="env"><p class="monte">Ce n’est <em>pas un diagnostic</em>, et cela ne remplace jamais votre médecin. C’est de l’hygiène de vie, à côté.</p></div></section>';
    var duree = F.dureePremiere ? ef(F.dureePremiere) : '';
    var lst = tarifs.length ? tarifs.map(function (t) { return '<li><span>' + ef(t.titre || '') + (t.duree ? ' <small>' + ef(t.duree) + '</small>' : '') + '</span><i></i><b>' + ef(t.prix || '') + '</b></li>'; }).join('') :
      [cap(PR.bilanCourt.replace(/^un /, '')), 'Le rendez-vous de suivi', 'La cure de saison'].map(function (t, i) { return '<li><span>' + ef(t) + (i === 0 && duree ? ' <small>' + duree + '</small>' : '') + '</span><i></i><b>' + ici('prix') + '</b></li>'; }).join('');
    html += '<section class="tarif"><div class="env tarif-in"><div class="ardoise monte"><p class="ard-t">Les tarifs</p><ul>' + lst + '</ul><p class="ard-n">' + (F.paiement ? ef(F.paiement) + '. ' : '') + 'Certaines mutuelles participent.</p></div>' +
      '<div class="faq">' + sur('Avant de venir') + TX.questions.map(function (q) { return '<details><summary>' + ef(q[0]) + '<i></i></summary><div class="rep"><p>' + ef(q[1]) + '</p></div></details>'; }).join('') + '</div></div></section>';
    return html + appel();
  }

  /* ================= LES PLANTES ================= */
  function plantes() {
    var html = '<section class="tete-page"><div class="env tp-in"><div>' + sur('Ce qu’on ajuste, et avec quoi') + titre('Ce qui pousse <em>près de chez vous</em>', 'h1') +
      '<p class="chapo monte">On ne change pas tout d’un coup. On choisit ensemble deux ou trois habitudes, et parfois une plante, toujours avec prudence.</p></div>' +
      '<figure class="tp-ph monte">' + img(tire('mortier', 3), '', '(max-width: 900px) 88vw, 34vw') + '</figure></div></section>';
    html += '<section class="leviers"><div class="env">' + TX.leviers.map(function (l, i) { return '<div class="lev monte" style="--d:' + (i * .05) + 's"><p class="lev-m">' + ef(l[0]) + '</p><p class="lev-t">' + ef(l[1]) + '</p></div>'; }).join('') + '</div></section>';
    var cases = HB.map(function (x, i) { return '<button type="button" class="tiroir" data-i="' + i + '" aria-pressed="false"><span class="ti-et"><b>' + ef(x.p.n) + '</b></span><i class="ti-b"></i></button>'; }).join('');
    var vides = (3 - HB.length % 3) % 3;
    for (var v = 0; v < vides; v++) cases += '<a class="tiroir autre" href="#rendez-vous"><span class="ti-et"><b>Les autres, au cabinet</b></span><i class="ti-b"></i></a>';
    html += '<section class="meuble-s"><div class="env meuble-in"><div class="meuble-t">' + sur('Le meuble à tiroirs') + titre('Ouvrez <em>un tiroir</em>') + '<p class="chapo monte">Chaque tiroir garde une plante et ce qu’on en faisait autrefois.</p></div>' +
      '<div class="meuble" id="meuble" role="group" aria-label="Les tiroirs des plantes">' + cases + '</div>' +
      '<div class="fiche-p" id="ficheP" aria-live="polite"></div></div></section>';
    html += '<section class="prudence"><div class="env"><p>Ce sont des usages de tradition, pour le plaisir de connaître les plantes. Une plante se choisit toujours en rendez-vous, selon votre santé et vos traitements.</p></div></section>';
    return html + appel();
  }
  function fichePlante(i) {
    var x = HB[i], p = x.p;
    return '<div class="fp"><div class="fp-ph">' + img(x.k, p.n, '(max-width: 900px) 70vw, 26vw', 'eager') + '</div><div class="fp-t"><p class="fp-nom">' + ef(p.n) + '</p><p class="fp-lat">' + ef(p.l) + '</p>' +
      '<dl><div><dt>On cueille</dt><dd>' + ef(p.p) + '</dd></div><div><dt>Quand</dt><dd>' + ef(p.s) + '</dd></div></dl><p class="fp-u">' + ef(p.u) + '</p></div></div>';
  }

  /* ================= LA CURE DE SAISON ================= */
  function saisons() {
    var html = '<section class="tete-page court"><div class="env">' + sur('Au fil de l’année') + titre(SV.n + ', <em>' + SV.verbe + '</em>', 'h1') + '<p class="chapo monte">' + ef(phraseSaison) + '</p></div></section>';
    var an = J0.getFullYear(), d0 = new Date(an, 0, 1), dAn = (new Date(an + 1, 0, 1) - d0) / 864e5;
    function pos(m, j) { return ((new Date(an, m, j) - d0) / 864e5) / dAn * 100; }
    var bandes = '<button type="button" data-s="3" style="left:0;width:' + pos(2, 20).toFixed(2) + '%" aria-label="L’hiver"><span></span></button>';
    [[0, 2, 20, 5, 21], [1, 5, 21, 8, 22], [2, 8, 22, 11, 21]].forEach(function (b) {
      var g = pos(b[1], b[2]), w = pos(b[3], b[4]) - g;
      bandes += '<button type="button" data-s="' + b[0] + '" style="left:' + g.toFixed(2) + '%;width:' + w.toFixed(2) + '%"><span>' + ef(SAISONS[b[0]].n) + '</span></button>';
    });
    bandes += '<button type="button" data-s="3" style="left:' + pos(11, 21).toFixed(2) + '%;width:' + (100 - pos(11, 21)).toFixed(2) + '%"><span>' + ef(SAISONS[3].n) + '</span></button>';
    var ajd = pos(J0.getMonth(), J0.getDate());
    html += '<section class="almanach"><div class="env"><div class="alm monte"><div class="alm-mois">' + MOIS_C.map(function (m, i) { return '<span' + (i === J0.getMonth() ? ' class="ce"' : '') + '><i>' + m + '</i><b aria-hidden="true">' + m.charAt(0) + '</b></span>'; }).join('') + '</div>' +
      '<div class="alm-b">' + bandes + '<span class="alm-j" style="left:' + ajd.toFixed(2) + '%"><i>aujourd’hui</i></span></div></div>' +
      '<div class="s-tabs" role="group" aria-label="Choisir une saison">' + SAISONS.map(function (s, i) {
        return '<button type="button" data-s="' + i + '" aria-pressed="false">' + ef(s.n) + (i === SN.cour ? '<small>en ce moment</small>' : i === SN.proch ? '<small>bientôt</small>' : '') + '</button>';
      }).join('') + '</div></div></section>';
    html += '<section class="saison"><div class="env s-corps" id="sCorps"></div></section>';
    html += '<section class="cure"><div class="env cure-in"><p class="cure-q">Une cure, <em>c’est quoi ?</em></p><div><p class="monte">Quelques semaines d’habitudes choisies pour l’époque de l’année : l’assiette, le sommeil, le mouvement, parfois des plantes.</p>' +
      '<p class="monte">On la prépare ensemble en rendez-vous, on la commence souvent un peu avant la saison, et on fait le point à la fin.</p><a class="btn" href="#rendez-vous" data-motif="cure">Préparer ma cure ' + saisonDe[SV.id] + '</a></div></div></section>';
    return html;
  }
  function corpsSaison(i) {
    var s = SAISONS[i];
    return '<figure class="s-ph">' + img(photoSaison(s.id), '', '(max-width: 900px) 88vw, 42vw') + '</figure>' +
      '<div class="s-txt"><p class="s-nom">La cure <em>' + saisonDe[s.id] + '</em></p><p class="s-t">' + ef(s.t) + '</p>' +
      '<p class="s-sous">Les gestes</p><ul class="s-g">' + s.gestes.map(function (g, k) { return '<li style="--d:' + (k * .06) + 's">' + ef(g) + '</li>'; }).join('') + '</ul>' +
      '<p class="s-sous">Les plantes</p><p class="s-pl">' + s.plantes.map(function (p) { return '<span>' + ef(p[0]) + ' <i>' + ef(p[1]) + '</i></span>'; }).join('') + '</p>' +
      '<p class="s-sous">Au marché</p><p class="s-m">' + ef(s.marche) + '</p>' +
      '<a class="btn" href="#rendez-vous" data-motif="cure" data-saison="' + i + '">Préparer ma cure ' + saisonDe[s.id] + '</a></div>';
  }

  /* ================= RENDEZ-VOUS ================= */
  var MOTIFS = [['bilan', cap(PR.bilanCourt)], ['cure', 'Une cure de saison'], ['suivi', 'Un suivi'], ['question', 'Juste une question']];
  function rendezvous() {
    var html = '<section class="tete-page court"><div class="env">' + sur('Quatre questions, si vous voulez') + titre('Votre demande, <em>prête en une minute</em>', 'h1') +
      '<p class="chapo monte">Répondez à ce que vous voulez : le message se remplit à côté, puis part de votre téléphone.</p></div></section>';
    html += '<section class="rdv"><div class="env rdv-in"><div class="qs">' +
      '<div class="qq"><p class="qq-n">Pour</p><div class="choix" data-q="motif">' + MOTIFS.map(function (m) { return '<button type="button" data-v="' + m[0] + '" aria-pressed="' + (m[0] === 'bilan') + '">' + ef(m[1]) + '</button>'; }).join('') + '</div></div>' +
      TX.questionnaire.map(function (q) {
        return '<div class="qq"><p class="qq-n">' + ef(q.q) + '</p><div class="choix" data-q="' + q.id + '">' + q.r.map(function (r, i) { return '<button type="button" data-v="' + i + '" aria-pressed="false">' + ef(r) + '</button>'; }).join('') + '</div></div>';
      }).join('') +
      '<label class="champ"><span>Votre prénom</span><input id="rPrenom" autocomplete="given-name"></label>' +
      '<label class="champ"><span>Un mot, vos disponibilités</span><textarea id="rMot" rows="3"></textarea></label></div>' +
      '<aside class="sachet" aria-live="polite"><div class="sa-in"><div class="sa-tampon"><span>' + ef(nom) + '</span></div><p class="sa-t">Le message</p><div id="dLignes"></div>' +
      '<p class="sa-msg" id="dMsg"></p><div class="sa-act" id="dAct"></div><p class="sa-note">Ces réponses ne disent rien de votre santé : elles aident juste à préparer le rendez-vous.</p></div></aside></div></section>';
    var villeTitre = ville ? ef(ville) : ici('Votre ville');
    html += '<section class="cabinet"><div class="env cab-in"><div><p class="sur">Le cabinet</p><p class="cab-ville">' + villeTitre + '</p>' +
      '<p class="cab-c">' + (communes.length ? 'Et aussi pour ' + ef(communes.join(', ')) + '.' : ici('Ici, l’adresse et les communes autour') + (F.cp ? ' (' + ef(F.cp) + ')' : '')) + '</p></div>' +
      '<div><p class="sur">' + ef(rdvTxt) + '</p>' + (tel ? '<a class="cab-tel" href="' + e(telLien) + '">' + e(tel) + '</a>' : '<p class="cab-tel">' + ici('Votre numéro') + '</p>') +
      (mail ? '<a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '<p class="cab-c">' + ici('Ici, vos horaires et votre mail') + '</p>') + '</div></div></section>';
    return html;
  }

  /* ================= assemblage ================= */
  var apTxt = F.apercu || ('Aperçu préparé pour ' + nom + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.');
  var apCoupe = apTxt.indexOf('. ');
  var corps = '<div class="apercu" id="apercu"><span>' + (apCoupe > 0 ? ef(apTxt.slice(0, apCoupe + 1)) + '<span class="ap-plus">' + ef(apTxt.slice(apCoupe + 1)) + '</span>' : ef(apTxt)) + '</span>' + KZ + '</div>' +
    '<header class="tete" id="tete"><div class="tete-in"><a class="logo' + (nom.length > 24 ? ' long' : '') + '" href="#accueil" aria-label="' + e(nom) + ', accueil">' + e(nom) + '</a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.slice(0, 4).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + ef(p.n) + '</a>'; }).join('') + '</nav>' +
    '<a class="btn petit" href="#rendez-vous" data-lien="rendez-vous">Rendez-vous</a><button id="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><i class="festons-h" aria-hidden="true"></i><div class="menu-h"><span>' + e(nom) + '</span><button id="fermer" type="button">Fermer</button></div><nav aria-label="Pages">' +
    PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + ef(p.n) + '</a>'; }).join('') + '</nav>' +
    '<div class="menu-b">' + (tel ? '<a class="lien" href="' + e(telLien) + '">Appeler le ' + e(tel) + '</a>' : '') + '</div></div>' +
    '<main id="contenu">' +
    '<div class="page" data-page="accueil">' + accueil() + '</div>' +
    '<div class="page" data-page="bilan">' + bilan() + '</div>' +
    '<div class="page" data-page="plantes">' + plantes() + '</div>' +
    '<div class="page" data-page="saisons">' + saisons() + '</div>' +
    '<div class="page" data-page="rendez-vous">' + rendezvous() + '</div>' +
    '</main>';
  HB.forEach(function (x) { vus[x.k] = 1; }); SAISONS.forEach(function (s) { var k = photoSaison(s.id); if (k) vus[k] = 1; });
  var photographes = {}; Object.keys(vus).forEach(function (k) { if (credits[k]) photographes[credits[k]] = 1; });
  var noms = Object.keys(photographes).sort();
  corps += '<footer class="pied" id="pied"><i class="festons-h" aria-hidden="true"></i><div class="env pied-in"><div><p class="p-nom">' + e(nom) + '</p><p class="p-met">' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + ', ' + ef(min1(rdvTxt)) + '</p>' +
    (tel ? '<a class="lien" href="' + e(telLien) + '">' + e(tel) + '</a>' : '') + '</div>' +
    '<div><p class="sur">Ce site peut aussi avoir</p><p class="p-pages">' + TX.autresPages.map(function (p) { return '<span>' + ef(p) + '</span>'; }).join('') + '</p></div></div>' +
    '<div class="env"><p class="p-av">' + ef(F.avertissement || 'Les accompagnements proposés relèvent du bien-être. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.') + '</p>' +
    '<p class="p-cred">Photos d’illustration (Pexels), à remplacer par les vôtres : ' + noms.map(function (n) { return e(n.replace(/[☀-➿️]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '').trim()); }).filter(Boolean).join(', ') + '.</p></div>' +
    '<div class="pied-bas">' + KZ + '<span>Cette maquette vous plaît ? Répondez simplement au message.</span></div></footer>' +
    '<div class="rideau" id="rideau" aria-hidden="true"><i class="festons"></i><p></p></div>';
  document.body.insertAdjacentHTML('beforeend', corps);

  /* ================= apparitions ================= */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (!x.isIntersecting) return; x.target.classList.add('vu'); vigie.unobserve(x.target); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .05 }) : null;
  function observer(racine) {
    $$('.monte', racine).forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (calme || !vigie) { el.classList.add('vu'); return; }
      vigie.observe(el);
    });
  }

  /* ================= défilement doux ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: .85, touchMultiplier: 1.1 });
  var tete = $('#tete'), ombre = false, crochets = [];
  function boucle(t) { if (lenis) lenis.raf(t); for (var ci = 0; ci < crochets.length; ci++) crochets[ci](t); var o = window.scrollY > 30; if (o !== ombre) { ombre = o; tete.classList.toggle('flotte', o); } requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function allerY(y, direct) { if (lenis) lenis.scrollTo(y, direct ? { immediate: true, force: true } : { duration: 1.2, force: true }); else window.scrollTo(0, y); }

  /* ================= les pages et le rideau ================= */
  var rideau = $('#rideau'), courante = null, enCours = false;
  function mesurerTete() { H.style.setProperty('--ap', $('#apercu').offsetHeight + 'px'); H.style.setProperty('--th', tete.offsetHeight + 'px'); }
  mesurerTete();
  window.addEventListener('resize', mesurerTete);
  var reglages = [mesurerTete];
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    courante = id;
    H.setAttribute('data-courante', id);
    enHaut();
    observer($('.page[data-page="' + id + '"]')); observer($('#pied'));
    reglages.forEach(function (f) { f(true); });
    if (lenis) lenis.resize();
  }
  function aller(id, anime) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { allerY(0); return; }
    if (!anime || calme || enCours) { montrer(id); return; }
    enCours = true;
    $('p', rideau).textContent = pageDe(id).n.replace(/'/g, '’');
    rideau.className = 'rideau';
    void rideau.offsetWidth;
    rideau.className = 'rideau descend';
    var RK = window.matchMedia && matchMedia('(max-width: 699px)').matches ? 0.55 : 1;   /* 10/12 nuit, passe de fond : rideau plus court au téléphone (CSS assortie) */
    setTimeout(function () {
      montrer(id);
      setTimeout(function () {
        rideau.className = 'rideau remonte';
        setTimeout(function () { rideau.className = 'rideau'; enCours = false; }, 900 * RK);
      }, 260 * RK);
    }, 860 * RK);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    if (a.hasAttribute('data-motif')) { choisir('motif', a.getAttribute('data-motif')); if (a.hasAttribute('data-saison')) S.saison = +a.getAttribute('data-saison'); composer(); }
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* les questions s'ouvrent doucement */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), r = $('.rep', d);
    s.addEventListener('click', function (ev) {
      if (calme) return;
      ev.preventDefault();
      if (d.open) { var h = r.scrollHeight; r.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 420, easing: 'ease' }).onfinish = function () { d.open = false; }; }
      else { d.open = true; var h2 = r.scrollHeight; r.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.2,.7,.1,1)' }); }
    });
  });

  /* ================= l'enseigne : le nom tient sur le bandeau ================= */
  var eg = $('#enseigne .eg'), bandeau = $('.bandeau');
  function ajusterEnseigne() {
    if (!eg || !bandeau.clientWidth) return;
    var W = bandeau.clientWidth * .9, Hb = bandeau.clientHeight * .8, ms = $$('.m', eg);
    eg.classList.remove('deux'); ms.forEach(function (m) { m.classList.remove('br'); });
    eg.style.fontSize = '100px';
    var fs = Math.min(W / eg.offsetWidth * 100, Hb / 1.1);
    if (fs < Hb * .6 && ms.length > 1) {
      // sur deux lignes, coupées au plus équilibré
      var best = null;
      for (var c = 1; c < MOTS_NOM.length; c++) { var d = Math.abs(MOTS_NOM.slice(0, c).join(' ').length - MOTS_NOM.slice(c).join(' ').length); if (!best || d < best.d) best = { c: c, d: d }; }
      ms[best.c].classList.add('br'); eg.classList.add('deux');
      eg.style.fontSize = '100px';
      fs = Math.min(W / eg.offsetWidth * 100, Hb / 2.15);
    }
    eg.style.fontSize = fs.toFixed(1) + 'px';
    var lw = eg.offsetWidth; if (lw > W + 1) eg.style.fontSize = (fs * W / lw).toFixed(1) + 'px';
    // le métier au-dessus de la porte : rétrécit au lieu d'être coupé
    var im = $('.imposte span'); if (im) { im.style.fontSize = ''; im.style.letterSpacing = ''; var iw = im.parentNode.clientWidth * .9;
      if (im.scrollWidth > iw) { im.style.letterSpacing = '.12em'; var f = parseFloat(getComputedStyle(im).fontSize); im.style.fontSize = Math.max(6, f * iw / im.scrollWidth).toFixed(1) + 'px'; } }
  }
  reglages.push(ajusterEnseigne);

  /* ================= la devanture : on défile, la porte s'ouvre, on entre ================= */
  var dev = $('#dev');
  if (dev) (function () {
    var fac = $('#fac'), porte = $('#porte'), baie = $('#baie'), plein = $('#devPlein'), pim = $('img', plein), dedans = $('#devDedans'), bas = $('.dev-bas', dev);
    var vg = $('.vtl.g', baie), vd = $('.vtl.d', baie), store = $('.store', dev);
    var B = null, fige = /[?&]porte=([\d.]+)/.exec(Q), pPrec = -1;
    function regle() {
      var vh = innerHeight, mob = innerWidth < 900;
      dev.style.height = Math.round(vh * (mob ? 2.5 : 2.7)) + 'px';
      fac.style.transform = ''; plein.style.clipPath = '';
      var rf = fac.getBoundingClientRect(), rb = baie.getBoundingClientRect(), sc = $('.dev-sc', dev).getBoundingClientRect();
      B = { x: rb.left - rf.left, y: rb.top - rf.top, w: rb.width, h: rb.height, fx: rf.left - sc.left, fy: rf.top - sc.top, sw: sc.width, sh: sc.height };
      pPrec = -1;
    }
    reglages.push(function () { regle(); maj(); });
    window.addEventListener('resize', function () { regle(); ajusterEnseigne(); maj(); });
    function maj() {
      if (courante !== 'accueil' || !B) return;
      var r = dev.getBoundingClientRect();
      var course = dev.offsetHeight - B.sh;
      var p = fige ? borne(parseFloat(fige[1]), 0, 1) : borne(-r.top / Math.max(course, 1), 0, 1);
      if (Math.abs(p - pPrec) < .0004) return; pPrec = p;
      // les vantaux s'ouvrent vers la rue
      var o = doux(seg(p, .04, .4));
      vg.style.transform = 'rotateY(' + (108 * o).toFixed(2) + 'deg)';
      vd.style.transform = 'rotateY(' + (-108 * o).toFixed(2) + 'deg)';
      baie.style.setProperty('--o', o.toFixed(3));
      // on s'approche : la baie grandit jusqu'à remplir l'écran
      var z = doux(seg(p, .3, .86));
      var cx = B.fx + B.x + B.w / 2, cy = B.fy + B.y + B.h / 2;
      var S = Math.max(B.sw / B.w, B.sh / B.h) * 1.12;
      var s = 1 + (S - 1) * Math.pow(z, 1.6);
      var tx = (B.sw / 2 - cx) * z, ty = (B.sh / 2 - cy) * z;
      fac.style.transformOrigin = (B.x + B.w / 2).toFixed(1) + 'px ' + (B.y + B.h / 2).toFixed(1) + 'px';
      fac.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
      fac.style.visibility = z > .97 ? 'hidden' : '';
      // l'intérieur, net à toute taille, découpé exactement dans la baie
      var w = B.w * s, h = B.h * s, x = cx + tx - w / 2, y = cy + ty - h / 2;
      plein.style.clipPath = 'inset(' + Math.max(0, y).toFixed(1) + 'px ' + Math.max(0, B.sw - x - w).toFixed(1) + 'px ' + Math.max(0, B.sh - y - h).toFixed(1) + 'px ' + Math.max(0, x).toFixed(1) + 'px)';
      pim.style.transform = 'scale(' + (1.25 - .25 * z).toFixed(4) + ')';
      plein.style.setProperty('--n', (.22 + .18 * seg(p, .1, .5) + .22 * seg(p, .72, .95)).toFixed(3));
      store.style.opacity = (1 - seg(p, .45, .7)).toFixed(3);
      bas.style.opacity = (1 - seg(p, .05, .22)).toFixed(3);
      var k = seg(p, .78, .96);
      dedans.style.opacity = k.toFixed(3);
      dedans.style.transform = 'translateY(' + (24 * (1 - k)).toFixed(1) + 'px)';
      dev.classList.toggle('entre', p > .5);
    }
    crochets.push(maj);
    regle();
  })();

  /* ================= l'herbier : la page tourne en suivant le défilement ================= */
  var lv = $('#lv');
  if (lv) (function () {
    var sec = $('#livre'), sc = $('.lv-sc', sec), num = $('#lvNum');
    var O = $$('.ft', lv), N = O.length, PW = 0, PH = 0, dbl = true, tour = 0, pre = 0, p = 0, yPrec = -1, tCalme = 0, aimante = false;
    var fige = /[?&]livre=([\d.]+)/.exec(Q), legP = -1;
    function regle() {
      var w = innerWidth, h = innerHeight;
      dbl = w >= 900;
      var dispo = sc.clientHeight - $('.lv-t', sec).offsetHeight - $('.lv-nav', sec).offsetHeight - 44 - 28 - 34;
      if (dbl) { PH = Math.min(dispo, 640); PW = PH / 1.36; if (PW * 2 > w * .86) { PW = w * .43; PH = PW * 1.36; } }
      else { PW = Math.min(w - 56, 440); PH = PW * 1.36; if (PH > dispo) { PH = dispo; PW = PH / 1.36; } }
      lv.style.setProperty('--pw', PW.toFixed(1) + 'px'); lv.style.setProperty('--ph', PH.toFixed(1) + 'px');
      lv.classList.toggle('simple', !dbl);
      pre = h * .12; tour = h * .7;
      sec.style.height = Math.round(h + pre + N * tour + h * .25) + 'px';
    }
    reglages.push(function () { regle(); });
    window.addEventListener('resize', regle);
    function allerP(pv, direct) { allerY(window.scrollY + sec.getBoundingClientRect().top + pre + pv * tour + 1, direct); }
    function maj(now) {
      if (courante !== 'accueil' || !PW) return;
      var r = sec.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return;
      p = borne((-r.top - pre) / tour, 0, N); if (Math.abs(p - Math.round(p)) < .003) p = Math.round(p);
      if (fige) p = borne(parseFloat(fige[1]), 0, N);
      var y = window.scrollY;
      if (y !== yPrec) { yPrec = y; tCalme = now; aimante = false; }
      else if (!fige && !aimante && now - tCalme > 280 && p > 0 && p < N) { var fp = p - Math.floor(p); if (fp > .01 && fp < .99) { aimante = true; allerP(Math.round(p), false); } }
      for (var i = 0; i < N; i++) {
        var t = borne(p - i, 0, 1), el = O[i], a = -180 * doux(t);
        el.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
        el.style.setProperty('--k', Math.sin(Math.PI * t).toFixed(3));
        el.style.zIndex = t > 0 && t < 1 ? 60 : t === 0 ? 40 - i : 10 + i;
        el.classList.toggle('tourne', t >= 1);
      }
      var ip = Math.min(N, Math.round(p));
      if (ip !== legP) { legP = ip; num.textContent = ip >= N ? 'Fin' : (ip + 1) + ' / ' + N; }
    }
    crochets.push(maj);
    $('#lvPrec').addEventListener('click', function () { allerP(Math.max(0, Math.ceil(p - .01) - 1), false); });
    $('#lvSuiv').addEventListener('click', function () { allerP(Math.min(N, Math.floor(p + .01) + 1), false); });
    lv.addEventListener('click', function (ev) {
      if (ev.target.closest('a, button')) return;
      var rr = lv.getBoundingClientRect(), droite = dbl ? ev.clientX > rr.left + rr.width / 2 : ev.clientX > rr.left + rr.width * .35;
      allerP(droite ? Math.min(N, Math.floor(p + .01) + 1) : Math.max(0, Math.ceil(p - .01) - 1), false);
    });
    regle();
  })();

  /* ================= le meuble à tiroirs ================= */
  var ficheP = $('#ficheP'), tI = -1;
  function ouvrirTiroir(i, direct) {
    if (!ficheP || i === tI) return;
    tI = i;
    $$('.tiroir[data-i]').forEach(function (b) { var on = +b.getAttribute('data-i') === i; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('ouvert', on); });
    var poser = function () { ficheP.innerHTML = fichePlante(i); ficheP.classList.remove('change'); };
    if (direct || calme) poser(); else { ficheP.classList.add('change'); setTimeout(poser, 380); }
    if (!direct && innerWidth < 900) { var r = ficheP.getBoundingClientRect(); if (r.top > innerHeight * .6 || r.bottom < 0) setTimeout(function () { allerY(window.scrollY + ficheP.getBoundingClientRect().top - tete.offsetHeight - 20); }, 120); }
  }
  $$('.tiroir[data-i]').forEach(function (b) { b.addEventListener('click', function () { ouvrirTiroir(+b.getAttribute('data-i')); }); });
  if (HB.length) ouvrirTiroir(GRAINE % HB.length, true);

  /* ================= les saisons ================= */
  var sCorps = $('#sCorps'), sI = -1;
  function montrerSaison(i, direct) {
    if (i === sI) return;
    sI = i;
    $$('.s-tabs button, .alm-b button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-s') === i)); });
    var poser = function () { sCorps.innerHTML = corpsSaison(i); sCorps.classList.remove('change'); };
    if (direct || calme) poser(); else { sCorps.classList.add('change'); setTimeout(poser, 420); }
  }
  $$('.s-tabs button, .alm-b button').forEach(function (b) { b.addEventListener('click', function () { montrerSaison(+b.getAttribute('data-s')); }); });
  montrerSaison(SN.vedette, true);

  /* ================= le questionnaire et la demande ================= */
  var S = { sommeil: null, energie: null, digestion: null, stress: null, motif: 'bilan', saison: SN.vedette };
  function choisir(q, v) {
    S[q] = (S[q] === v && q !== 'motif') ? null : v;
    $$('.choix[data-q="' + q + '"] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(S[q]))); });
  }
  $$('.choix').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var q = c.getAttribute('data-q'), v = b.getAttribute('data-v');
      choisir(q, q === 'motif' ? v : +v);
      composer(q);
    });
  });
  function message() {
    var l = [], m = S.motif;
    l.push('Bonjour,');
    l.push(m === 'bilan' ? 'je souhaiterais ' + PR.bilanCourt + '.' : m === 'cure' ? 'je souhaiterais préparer une cure ' + saisonDe[SAISONS[S.saison].id] + ' avec vous.' : m === 'suivi' ? 'je souhaiterais un rendez-vous de suivi.' : 'j’aurais une question avant de prendre rendez-vous.');
    var rep = TX.questionnaire.filter(function (q) { return S[q.id] != null; }).map(function (q) { return cap(q.n.replace(/^(Le |La |L’)/, '')) + ' : ' + min1(q.r[S[q.id]]) + '.'; });
    if (rep.length) { l.push(''); l.push('En ce moment :'); l = l.concat(rep); }
    var mot = ($('#rMot') || {}).value; mot = mot ? mot.trim() : '';
    if (mot) { l.push(''); l.push(mot); }
    l.push('');
    l.push(m === 'question' ? 'Merci d’avance.' : 'Pouvez-vous me proposer un rendez-vous ? Merci.');
    var pn = ($('#rPrenom') || {}).value; pn = pn ? pn.trim() : '';
    if (pn) l.push(pn);
    return l.join('\n').replace(/ ([?!:;])/g, ' $1');
  }
  var deja = {};
  function composer(q) {
    var dl = $('#dLignes'); if (!dl) return;
    var motif = MOTIFS.filter(function (x) { return x[0] === S.motif; })[0][1] + (S.motif === 'cure' ? ' (' + min1(SAISONS[S.saison].n) + ')' : '');
    var lignes = [['Pour', motif]].concat(TX.questionnaire.map(function (x) { return [x.n.replace(/^(Le |La |L’)/, ''), S[x.id] != null ? x.r[S[x.id]] : '']; }));
    var pn = ($('#rPrenom') || {}).value;
    lignes.push(['De la part de', pn ? pn.trim() : '']);
    dl.innerHTML = lignes.map(function (x) { var neuf = q && x[1] && deja[x[0]] !== x[1]; deja[x[0]] = x[1]; return '<div class="sa-l' + (x[1] ? '' : ' vide') + (neuf ? ' neuf' : '') + '"><span>' + ef(cap(x[0])) + '</span><i>' + (x[1] ? ef(x[1]) : '. . .') + '</i></div>'; }).join('');
    var msg = message();
    $('#dMsg').textContent = msg;
    var act = '';
    if (portable) act += '<a class="btn" href="sms:' + telN + '?&body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>';
    if (mail) act += '<a class="btn' + (portable ? ' sec' : '') + '" href="mailto:' + e(mail) + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>';
    if (!portable && !mail && tel) act += '<a class="btn" href="' + e(telLien) + '">Appeler le ' + e(tel) + '</a>';
    act += '<button type="button" class="btn sec" id="dCopie">Copier le message</button>';
    $('#dAct').innerHTML = act;
    $('#dCopie').addEventListener('click', function () {
      var b = this, fini = function () { b.textContent = 'Message copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(msg).then(fini, fini); else fini();
    });
  }
  ['#rPrenom', '#rMot'].forEach(function (s) { var el = $(s); if (el) el.addEventListener('input', function () { composer(); }); });
  composer();

  /* ================= l'ouverture : le store se déroule, le nom se dore, les vitrines s'allument ================= */
  var depart = location.hash.slice(1);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  var ouvre = H.classList.contains('ouverture') && !calme && courante === 'accueil';
  function finir() { H.classList.add('pret'); setTimeout(function () { H.classList.remove('ouverture'); }, window.matchMedia && matchMedia('(max-width: 699px)').matches ? 1700 : 2600); }   /* 10/12 : ouverture plus courte au téléphone */
  if (!ouvre) { H.classList.remove('ouverture'); H.classList.add('pret'); }
  else {
    var attente = Promise.race([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise(function (r) { setTimeout(r, 1400); })]);
    attente.then(function () { ajusterEnseigne(); requestAnimationFrame(function () { requestAnimationFrame(finir); }); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterEnseigne(); reglages.forEach(function (f) { f(true); }); });
  window.addEventListener('load', function () { ajusterEnseigne(); });

  if (/[?&]essai/.test(Q)) window.__herbier = { S: S, SN: SN, aller: aller, ouvrirTiroir: ouvrirTiroir, montrerSaison: montrerSaison };
})();

/* ===== passe 10/12 ===== */

/* 10/12 : pas de « ? » ni de « : » seul en début de ligne (espace insécable, aussi dans les textes écrits à la volée) */
(function () {
  var re = / ([?!:;\u00bb])/g, re2 = /\u00ab /g;
  function fixe(racine) {
    var tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
      var v = n.nodeValue;
      if (re.test(v) || re2.test(v)) { re.lastIndex = 0; re2.lastIndex = 0; n.nodeValue = v.replace(re, '\u00a0$1').replace(re2, '\u00ab\u00a0'); }
      re.lastIndex = 0; re2.lastIndex = 0;
    }
  }
  function go() {
    fixe(document.body);
    var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { fixe(document.body); }, 60); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
