/* Famille « esthétique », DA « L'institut » (Kazura, 04/12/2026) : sobre et classique, la belle brochure d'institut.
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py et LISEZ-MOI.md).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « réduire les animations » du système n'est jamais lu : seul ?calme=1 calme la page. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var fixe = H.classList.contains('fixe');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, '').replace(/^33/, '0'); }
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function minus(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function liste(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
  function sansAccent(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  /* Un titre découpé en mots : chaque mot est insécable (il ne se coupe jamais) et monte de derrière sa ligne. */
  function mots(html) {
    var out = [], dans = false, i = 0;
    String(html).replace(/ ([?!:;»])/g, "\u202f$1").split(/[ \t\n\r]+/).forEach(function (w) {
      if (!w) return;
      if (w.indexOf('<em>') === 0) { dans = true; w = w.slice(4); }
      var fin = w.match(/<\/em>([,.;:!?]*)$/), apres = '';
      if (fin) { apres = fin[1]; w = w.slice(0, w.length - fin[0].length); }
      out.push('<span class="m" style="--i:' + (i++) + '"><span>' + (dans ? '<em>' + w + '</em>' : w) + apres + '</span></span>');
      if (fin) dans = false;
    });
    return out.join(' ');
  }
  function titre(tag, html, cls, d) { return '<' + tag + ' class="t mots rv ' + (cls || '') + '"' + (d ? ' style="--d:' + d + 's"' : '') + '>' + mots(html) + '</' + tag + '>'; }
  function lab(t, cls) { return '<p class="lab rv ' + (cls || '') + '">' + t + '</p>'; }

  /* ================= la maison ================= */
  var nom = (F.nom || 'Votre institut').replace(/'/g, '’');
  var ville = F.ville || '';
  var metier = F.metier || 'Institut de beauté';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var metierCourt = metier.replace(/\s*à domicile\s*/i, ' ').replace(/\s+/g, ' ').trim();
  var metierLigne = metierCourt + (domicile ? ' à domicile' : '');
  var ouLigne = domicile ? 'autour de ' + ville : 'à ' + ville;
  var estInstitut = /institut|spa/i.test(metierCourt);
  var specCils = /cils|sourcils|regard/i.test(metier);
  var leLieu = domicile ? 'chez vous' : estInstitut ? 'l’institut' : 'le salon';
  var aLieu = domicile ? 'chez vous' : estInstitut ? 'à l’institut' : 'au salon';
  var prenom = F.prenom || '';
  var mobile = chiffres(F.mobile), fixeTel = chiffres(F.fixe);
  var tel = mobile || fixeTel;
  var mail = F.mail || '';
  var insta = String(F.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, '').replace(/^@/, '');
  var instaUrl = insta ? 'https://www.instagram.com/' + encodeURIComponent(insta) + '/' : '';
  var communes = (F.communes || []).filter(Boolean);
  var horaires = (F.horaires || []).filter(Boolean);
  var adresse = F.adresse || '';
  var PH = F.ph || {};
  var VOS = F.vos || [];

  /* Le monogramme de la maison : les initiales des deux premiers mots qui comptent, dans un cartouche. */
  var PETITS = ['l', 'd', 'le', 'la', 'les', 'de', 'du', 'des', 'et', 'au', 'aux', 'un', 'une', 'en', 'chez', 'a', 'à', 'by', 'par', 'institut', 'salon'];
  var initiales = (function () {
    var m = nom.replace(/[’']/g, ' ').split(/[\s\-&+,.]+/).filter(function (w) { return w && PETITS.indexOf(w.toLowerCase()) < 0 && /[A-Za-zÀ-ÿ]/.test(w); });
    if (!m.length) m = [nom];
    return m.slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
  })();
  function monogramme(cls) {
    return '<span class="mono ' + (cls || '') + '" aria-hidden="true"><svg viewBox="0 0 120 120"><path class="mono-c" d="M18 6h84a12 12 0 0 0 12 12v84a12 12 0 0 0-12 12H18a12 12 0 0 0-12-12V18A12 12 0 0 0 18 6z"/><path class="mono-c2" d="M22 12h76a10 10 0 0 0 10 10v76a10 10 0 0 0-10 10H22a10 10 0 0 0-10-10V22a10 10 0 0 0 10-10z"/></svg><b>' + e(initiales) + '</b></span>';
  }

  /* Le sceau Kazura (repris de la famille artisans). */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la carte des soins ================= */
  function dur(m) { if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); }
  var FAM = {
    visage: { t: 'Soins du visage', c: 'Visage', court: 'Nettoyer, nourrir, détendre les traits', intro: 'Chaque soin commence par un regard sur votre peau et quelques questions. Viennent ensuite le nettoyage, le gommage, le masque, et un modelage qui détend les traits.', l: [
      { k: 'v-decouverte', t: 'Soin découverte', d: 'Un premier soin pour faire connaissance avec votre peau : nettoyage, gommage doux, masque adapté et modelage.', m: 45, a: 'un soin découverte' },
      { k: 'v-hydra', t: 'Soin hydratant', d: 'Pour les peaux qui tiraillent : des textures riches, un masque crème et un modelage lent. La peau redevient souple.', m: 60, a: 'un soin hydratant' },
      { k: 'v-purif', t: 'Soin purifiant', d: 'Pour les peaux mixtes à grasses : nettoyage en profondeur, vapeur, extraction douce des points noirs, masque à l’argile.', m: 60, a: 'un soin purifiant' },
      { k: 'v-eclat', t: 'Soin éclat', d: 'Pour un teint fatigué, avant une fête ou au changement de saison : la peau paraît reposée en sortant.', m: 50, a: 'un soin éclat' },
      { k: 'v-ferm', t: 'Soin fermeté', d: 'Pour les peaux mûres : des textures choisies, un modelage plus tonique du visage et du cou, et du temps pour soi.', m: 75, a: 'un soin fermeté' },
      { k: 'v-modelage', t: 'Modelage du visage et de la nuque', d: 'Des gestes lents sur le visage, la nuque et les épaules, pour relâcher les traits et souffler.', m: 30, a: 'un modelage du visage' }] },
    corps: { t: 'Soins du corps', c: 'Corps', court: 'Gommer, envelopper, détendre', intro: 'Gommer, nourrir, détendre : des soins du corps dans le calme de la cabine, qui laissent la peau douce et l’esprit léger.', l: [
      { k: 'k-gommage', t: 'Gommage du corps', d: 'Un grain fin retire les peaux mortes, puis une huile nourrit : la peau est lisse et douce.', m: 30, a: 'un gommage du corps' },
      { k: 'k-envel', t: 'Enveloppement', d: 'Un masque crème ou argile sur tout le corps, et un temps de pause au chaud, sous une couverture.', m: 45, a: 'un enveloppement' },
      { k: 'k-modelage', t: 'Modelage relaxant', d: 'Des gestes lents et enveloppants à l’huile tiède, du dos aux pieds, pour relâcher les tensions.', m: 60, a: 'un modelage relaxant' },
      { k: 'k-dos', t: 'Soin du dos', d: 'Nettoyage, gommage et masque sur la zone qu’on ne soigne jamais soi-même.', m: 45, a: 'un soin du dos' },
      { k: 'k-jambes', t: 'Jambes légères', d: 'Un modelage qui remonte des chevilles aux cuisses, et une crème fraîche. Idéal en été.', m: 30, a: 'un soin jambes légères' }] },
    epilation: { t: 'Épilations', c: 'Épilations', court: 'À la cire tiède ou chaude', tableau: true, intro: 'À la cire, tiède ou chaude selon la zone et votre peau. Des gestes sûrs et rapides, et toujours un soin apaisant pour finir.', l: [
      { k: 'e-sourcils', t: 'Sourcils', m: 15, a: 'une épilation des sourcils' },
      { k: 'e-levre', t: 'Lèvre ou menton', m: 10, a: 'une épilation de la lèvre ou du menton' },
      { k: 'e-aisselles', t: 'Aisselles', m: 10, a: 'une épilation des aisselles' },
      { k: 'e-bras', t: 'Bras', m: 20, a: 'une épilation des bras' },
      { k: 'e-maillot', t: 'Maillot simple', m: 15, a: 'une épilation du maillot simple' },
      { k: 'e-echancre', t: 'Maillot échancré', m: 20, a: 'une épilation du maillot échancré' },
      { k: 'e-integral', t: 'Maillot intégral', m: 30, a: 'une épilation du maillot intégral' },
      { k: 'e-demi', t: 'Demi-jambes', m: 20, a: 'une épilation des demi-jambes' },
      { k: 'e-jambes', t: 'Jambes entières', m: 40, a: 'une épilation des jambes entières' },
      { k: 'e-forfait', t: 'Demi-jambes, maillot et aisselles', m: 45, a: 'une épilation demi-jambes, maillot et aisselles' }] },
    mains: { t: 'Mains et pieds', c: 'Mains et pieds', court: 'Mains nettes, pieds doux', intro: 'Des ongles nets, des cuticules soignées, une peau adoucie. Le soin des pieds proposé ici est esthétique.', l: [
      { k: 'p-mains', t: 'Beauté des mains', d: 'Limage, cuticules, gommage, modelage à la crème, et un vernis si vous le souhaitez.', m: 45, a: 'une beauté des mains' },
      { k: 'p-pieds', t: 'Beauté des pieds', d: 'Bain tiède, limage, cuticules, râpe douce et crème : des pieds prêts pour l’été.', m: 60, a: 'une beauté des pieds' },
      { k: 'p-paraf', t: 'Soin des mains à la paraffine', d: 'Les mains enveloppées de paraffine tiède : la peau ressort souple et douce.', m: 20, a: 'un soin à la paraffine' },
      { k: 'p-vernis', t: 'Pose de vernis', d: 'Une couleur nette, posée avec soin, sur des ongles préparés.', m: 15, a: 'une pose de vernis' },
      { k: 'p-semi', t: 'Vernis semi-permanent', d: 'Un vernis qui sèche sous lampe et garde son brillant plusieurs semaines.', m: 45, a: 'un vernis semi-permanent' }] },
    cils: { t: 'Cils et sourcils', c: 'Cils et sourcils', court: 'Une forme, une couleur, une courbe', intro: 'Le regard se travaille au millimètre : une forme de sourcil qui va à votre visage, une couleur naturelle, une courbe qui tient.', l: [
      { k: 'c-restruct', t: 'Restructuration des sourcils', d: 'On dessine ensemble la forme qui vous va, puis on épile à la pince et à la cire.', m: 20, a: 'une restructuration des sourcils' },
      { k: 'c-teinture', t: 'Teinture des cils ou des sourcils', d: 'Une couleur qui densifie le regard, sans mascara.', m: 20, a: 'une teinture des cils ou des sourcils' },
      { k: 'c-rehauss', t: 'Rehaussement de cils', d: 'Vos cils naturels sont recourbés et teintés : le regard s’ouvre pour plusieurs semaines.', m: 60, a: 'un rehaussement de cils' },
      { k: 'c-ext', t: 'Extensions de cils, pose complète', d: 'Une pose cil à cil, effet naturel ou plus intense, selon vos envies.', m: 120, a: 'une pose d’extensions de cils' },
      { k: 'c-rempl', t: 'Remplissage des extensions', d: 'Toutes les trois semaines environ, pour garder un regard fourni.', m: 60, a: 'un remplissage des extensions' }] },
    mariee: { t: 'Mariée et maquillage', c: 'Mariée', court: 'Essai, jour J, et vos proches', intro: 'Pour le plus beau jour, on prépare la peau, le regard et les mains en amont, et l’on fait un essai pour choisir ensemble.', l: [
      { k: 'm-essai', t: 'Essai maquillage de mariée', d: 'Le teint, le regard, la bouche : on cherche ensemble, photos de la robe et de la coiffure à l’appui.', m: 60, a: 'un essai maquillage de mariée' },
      { k: 'm-mariee', t: 'Maquillage de la mariée, le jour J', d: 'Le maquillage choisi à l’essai, posé pour tenir toute la journée et toute la soirée.', m: 60, a: 'le maquillage de mariée du jour J' },
      { k: 'm-proches', t: 'Maquillage des proches', d: 'Mère, témoins, demoiselles d’honneur : chacune à son tour, le même jour.', m: 40, a: 'un maquillage pour des proches' },
      { k: 'm-jour', t: 'Maquillage jour ou soirée', d: 'Un teint lumineux, un regard travaillé, pour une fête, une photo ou un rendez-vous.', m: 45, a: 'un maquillage' },
      { k: 'm-cours', t: 'Cours d’automaquillage', d: 'Les gestes et les produits qui vous vont, pour vous maquiller seule chez vous.', m: 60, a: 'un cours d’automaquillage' }],
      cal: [['Deux à trois mois avant', 'L’essai maquillage, pour choisir ensemble le teint, le regard et la bouche.'],
        ['Trois semaines avant', 'Un rehaussement de cils ou une restructuration des sourcils : le regard sera prêt sans retouche.'],
        ['La semaine du mariage', 'Un soin éclat et les épilations, pour une peau calme et lumineuse.'],
        ['La veille', 'La beauté des mains et le vernis.'],
        ['Le jour J', 'Le maquillage, le matin même, avec le temps qu’il faut.']] }
  };
  var ORDRE = ['visage', 'corps', 'epilation', 'mains', 'cils', 'mariee'];
  var ALIAS = { maquillage: 'mariee', makeup: 'mariee', sourcils: 'cils', regard: 'cils', extensions: 'cils', epil: 'epilation', cire: 'epilation', pieds: 'mains', manucure: 'mains', ongles: 'mains' };
  var fams = (F.prestations || []).map(function (k) { k = String(k).toLowerCase(); return ALIAS[k] || k; }).filter(function (k) { return FAM[k]; });
  if (!fams.length) fams = ORDRE.slice();
  if (specCils && fams.indexOf('cils') < 0) fams.push('cils');
  fams = ORDRE.filter(function (k) { return fams.indexOf(k) >= 0; });
  if (specCils) fams = ['cils'].concat(fams.filter(function (k) { return k !== 'cils'; }));
  var SOIN = {};
  fams.forEach(function (f) { FAM[f].l.forEach(function (s) { s.fam = f; SOIN[s.k] = s; }); });
  function plage(f) {
    var ms = FAM[f].l.map(function (s) { return s.m; });
    var a = Math.min.apply(null, ms), b = Math.max.apply(null, ms);
    return a === b ? dur(a) : 'de ' + dur(a) + ' à ' + dur(b);
  }
  var NOMBRES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  var nbSoins = Object.keys(SOIN).length;

  /* ================= les photos ================= */
  var AUX_VOS = {};
  VOS.forEach(function (v) { if (v.s) AUX_VOS[v.s] = v; });
  function src(slot, petit) {
    if (AUX_VOS[slot]) return AUX_VOS[slot].f;
    var k = PH[slot]; if (!k) return '';
    return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp';
  }
  function img(slot, alt, opt) {
    opt = opt || {};
    var s = src(slot, opt.petit); if (!s) return '';
    var jeu = AUX_VOS[slot] || opt.petit ? '' : ' srcset="../_commun/photos/' + PH[slot] + '-800.webp 800w, ../_commun/photos/' + PH[slot] + '.webp 1600w" sizes="' + (opt.sizes || '(max-width: 700px) 94vw, 50vw') + '"';
    var pos = opt.pos ? ' style="object-position:' + opt.pos + '"' : '';
    return '<img src="' + s + '"' + jeu + pos + ' alt="' + e(alt || '') + '"' + (opt.vite ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  /* Un cadre photo : il se dévoile comme un rideau qui remonte ; « px » ajoute une très légère parallaxe. */
  function cadre(slot, cls, alt, opt) {
    var i = img(slot, alt, opt); if (!i) return '';
    opt = opt || {};
    return '<figure class="ph ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '"' + (opt.d ? ' style="--d:' + opt.d + 's"' : '') + '><span class="ph-i"><span class="ph-p">' + i + '</span></span>' +
      (opt.leg && !AUX_VOS[slot] ? '<figcaption class="leg">' + opt.leg + '</figcaption>' : '') + '</figure>';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });

  /* ================= horaires : ouvert maintenant, calculé à la minute ================= */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
  var MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function lireHoraires(lignes) {
    var sem = [[], [], [], [], [], [], []], connus = [false, false, false, false, false, false, false], lu = false;
    lignes.forEach(function (l) {
      var k = l.indexOf(':'); if (k < 0) return;
      var j = sansAccent(l.slice(0, k)), h = sansAccent(l.slice(k + 1));
      var re = /(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/g, m, tr = [];
      while ((m = re.exec(j))) tr.push({ d: JOURS.indexOf(m[1]), i: m.index });
      if (!tr.length) return;
      var jours = [];
      if (tr.length === 2 && / au /.test(j.slice(tr[0].i, tr[1].i + 1))) {
        for (var d = tr[0].d, n = 0; n < 7; n++) { jours.push(d); if (d === tr[1].d) break; d = (d + 1) % 7; }
      } else jours = tr.map(function (t) { return t.d; });
      var iv = [], rh = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/g;
      while ((m = rh.exec(h))) iv.push([+m[1] * 60 + (+m[2] || 0), +m[3] * 60 + (+m[4] || 0)]);
      jours.forEach(function (d) { connus[d] = true; sem[d] = sem[d].concat(iv).sort(function (a, b) { return a[0] - b[0]; }); });
      lu = true;
    });
    return lu ? { sem: sem, connus: connus } : null;
  }
  var HR = lireHoraires(horaires);
  function hFr(m) { var h = Math.floor(m / 60), x = m % 60; return h + ' h' + (x ? ' ' + (x < 10 ? '0' : '') + x : ''); }
  function etat() {
    if (!HR || domicile) return null;
    var now = new Date(), d = now.getDay(), mn = now.getHours() * 60 + now.getMinutes();
    var auj = HR.sem[d];
    for (var i = 0; i < auj.length; i++) if (mn >= auj[i][0] && mn < auj[i][1]) return { ouvert: true, txt: 'Ouvert en ce moment, jusqu’à ' + hFr(auj[i][1]) };
    for (var k = 0; k < 8; k++) {
      var dd = (d + k) % 7, ivs = HR.sem[dd];
      for (var j = 0; j < ivs.length; j++) if (k > 0 || ivs[j][0] > mn) return { ouvert: false, txt: 'Fermé en ce moment, ouvre ' + (k === 0 ? 'à ' : k === 1 ? 'demain à ' : JOURS[dd] + ' à ') + hFr(ivs[j][0]) };
    }
    return { ouvert: false, txt: 'Fermé en ce moment' };
  }
  function etatHtml(cls) {
    var x = etat();
    if (x) return '<p class="etat ' + (x.ouvert ? 'ouvert ' : '') + (cls || '') + '" data-etat><i aria-hidden="true"></i><span>' + x.txt + '</span></p>';
    if (domicile) return '<p class="etat ' + (cls || '') + '"><i aria-hidden="true"></i><span>Sur rendez-vous, à ' + e(ville) + (communes.length ? ' et dans ' + (communes.length <= 10 ? NOMBRES[communes.length] : communes.length) + ' commune' + (communes.length > 1 ? 's' : '') + ' autour' : ' et autour') + '</span></p>';
    return '<p class="etat ' + (cls || '') + '"><i aria-hidden="true"></i><span>Sur rendez-vous, ' + e(aLieu) + ', ' + e(ville) + '</span></p>';
  }
  function tableHoraires() {
    if (!horaires.length) {
      return '<table class="hor vide"><tbody>' + ['Lundi', 'Mardi au vendredi', 'Samedi', 'Dimanche'].map(function (j) { return '<tr><th>' + j + '</th><td>' + ici('à préciser') + '</td></tr>'; }).join('') + '</tbody></table><p class="note">' + ici('Ici, vos horaires d’ouverture') + '</p>';
    }
    var d = new Date().getDay();
    return '<table class="hor"><tbody>' + horaires.map(function (l) {
      var k = l.indexOf(':'), j = k < 0 ? l : l.slice(0, k), h = k < 0 ? '' : l.slice(k + 1);
      var r = lireHoraires([l]), auj = r && r.connus[d];
      return '<tr' + (auj ? ' class="auj"' : '') + '><th>' + e(j.trim()) + (auj ? ' <small>aujourd’hui</small>' : '') + '</th><td>' + e(h.trim()) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  /* ================= les pages ================= */
  var nomMaison = domicile ? 'À domicile' : estInstitut ? 'L’institut' : 'Le salon';
  var PAGES = [['accueil', 'Accueil', 'La couverture'], ['carte', 'La carte des soins', 'Première partie'], ['maison', nomMaison, 'Deuxième partie'], ['cadeaux', 'Bons cadeaux', 'Troisième partie'], ['rdv', 'Rendez-vous', 'Dernière page']];
  var ids = PAGES.map(function (p) { return p[0]; });
  function bt(t, page, cls, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-page-lien="' + page + '"' + (extra || '') + '><span>' + t + '</span></a>'; }
  var fl = ' <span class="fl" aria-hidden="true">&#8594;</span>';
  var telLien = tel ? 'href="tel:' + tel + '"' : 'href="#rdv" data-page-lien="rdv"';
  var C = {};

  /* La saison des bons cadeaux, calculée chaque jour. */
  var auj = new Date();
  function saison() {
    var m = auj.getMonth(), d = auj.getDate();
    if ((m === 10 && d >= 10) || (m === 11 && d <= 24)) {
      var noel = new Date(auj.getFullYear(), 11, 25), n = Math.ceil((noel - new Date(auj.getFullYear(), m, d)) / 864e5);
      return { mois: m === 11 ? 'Décembre' : 'Avant Noël', t: 'Offrez un <em>moment</em> pour Noël.', c: n === 1 ? 'Noël, c’est demain : le bon cadeau se prépare en quelques minutes.' : 'Noël dans ' + n + ' jours : il est encore temps.', occ: 'Noël' };
    }
    if (m === 11 || (m === 0 && d <= 10)) return { mois: 'Pour la nouvelle année', t: 'Commencez l’année <em>en douceur</em>.', c: 'Un soin à offrir, ou à vous offrir, pour bien commencer.', occ: 'La nouvelle année' };
    if (m === 1 && d <= 14) return { mois: 'Février', t: 'Pour la <em>Saint-Valentin</em>.', c: 'Un soin à deux, ou un bon cadeau glissé dans une enveloppe.', occ: 'La Saint-Valentin' };
    if (m === 4 || (m === 5 && d <= 5)) return { mois: 'Mai', t: 'Pour la <em>fête des mères</em>.', c: 'Le cadeau qu’elle ne s’offre jamais : une heure rien que pour elle.', occ: 'La fête des mères' };
    return { mois: 'Toute l’année', t: 'Offrez un <em>moment</em>.', c: 'Un anniversaire, un merci, un « pour rien » : un bon cadeau se prépare en quelques minutes.', occ: 'Un anniversaire' };
  }
  var S = saison();

  /* La carte cadeau (accueil et page Bons cadeaux). */
  function carteBon(id) {
    return '<div class="bon' + (id ? ' fonce" id="' + id + '"' : '"') + '><div class="bon-in">' +
      '<div class="bon-f bon-av"><span class="bon-cadre" aria-hidden="true"></span>' + monogramme('bon-mono') +
      '<p class="bon-l">Bon cadeau</p><p class="bon-t" data-bon="quoi">Un soin de votre choix</p>' +
      '<p class="bon-p"><span>Pour</span> <b data-bon="pour">vous</b></p><p class="bon-p"><span>De la part de</span> <b data-bon="de">quelqu’un qui vous aime</b></p>' +
      '<p class="bon-n">' + e(nom) + '<small>' + e(metierLigne) + ' ' + e(ouLigne) + '</small></p></div>' +
      '<div class="bon-f bon-ar"><span class="bon-cadre" aria-hidden="true"></span><p class="bon-l">Un mot pour vous</p><p class="bon-mot" data-bon="mot">Prenez ce temps pour vous. Vous le méritez.</p>' +
      '<p class="bon-occ" data-bon="occ">' + e(S.occ) + '</p><p class="bon-v">' + ici('Ici, la durée de validité du bon') + '</p></div></div></div>';
  }

  /* ---------- l'accueil ---------- */
  var labH = '<p class="lab rv lab-h"><span>' + e(metierLigne) + '</span><span class="sep" aria-hidden="true"></span><span>' + e(domicile ? 'autour de ' + ville : ville) + '</span></p>';
  var nomH = '<h1 class="t mots rv nom">' + mots(e(nom)) + '</h1>';
  var ACC = F.accroche || (specCils ? 'Restructuration des sourcils, rehaussement et extensions de cils : un regard travaillé avec précision, et qui vous ressemble.'
    : domicile ? 'Soins du visage, épilations, mains et regard, chez vous : la table de soin, le linge et les produits arrivent avec moi.'
    : 'Soins du visage et du corps, épilations, beauté des mains et du regard. Une maison où l’on prend le temps.');
  var accH = '<p class="acc rv" style="--d:.35s">' + e(ACC) + '</p>';
  var btsH = '<div class="bts rv" style="--d:.5s">' + bt('Découvrir la carte' + fl, 'carte', 'plein') + bt('Prendre rendez-vous', 'rdv', 'trait') + '</div>';
  var disp = H.classList.contains('disp-b') ? 'b' : H.classList.contains('disp-c') ? 'c' : 'a';
  var leg1 = AUX_VOS.h1 ? '' : 'Photo d’illustration';
  var heros;
  if (disp === 'b') {
    heros = '<section class="heros heros-b"><div class="hb-panneau"><div class="hb-in">' + monogramme('rv hb-mono') + labH + nomH + accH + btsH + etatHtml('rv') + '</div></div>' +
      cadre('h1', 'hb-ph px', 'Un soin du visage en cabine', { vite: true, sizes: '(max-width: 900px) 100vw, 50vw', leg: leg1 }) + '</section>';
  } else if (disp === 'c') {
    heros = '<section class="heros heros-c cadre-l"><div class="hc-txt">' + labH + nomH + accH + btsH + etatHtml('rv') + '</div>' +
      '<div class="hc-ph">' + cadre('h1', 'hc-1 px', 'Un soin du visage en cabine', { vite: true, sizes: '(max-width: 900px) 100vw, 40vw' }) + cadre('h2', 'hc-2', 'Les produits de l’institut', { sizes: '(max-width: 900px) 50vw, 20vw', d: 0.35 }) +
      '<p class="hc-leg lab">' + (leg1 ? 'Photos d’illustration' : e(nom)) + '</p></div></section>';
  } else {
    heros = '<section class="heros heros-a"><div class="ha-txt cadre-l">' + labH + nomH + accH + btsH + '</div>' +
      '<div class="ha-bas cadre-l">' + cadre('h1', 'ha-ph px', 'Un soin du visage en cabine', { vite: true, sizes: '100vw' }) +
      '<div class="ha-faits rv"><span>' + etatHtml() + '</span><span class="lab">' + (tel ? '<a ' + telLien + '>' + telFr(tel) + '</a>' : 'Sur rendez-vous') + '</span><span class="lab">' + (leg1 ? 'Photo d’illustration' : e(ville)) + '</span></div></div></section>';
  }

  /* Le mot de la maison, avec sa lettrine. */
  var cite = F.description ? '<blockquote class="cite rv"><p>« ' + e(F.description) + ' »</p>' + (prenom ? '<footer>' + e(prenom) + '</footer>' : '') + '</blockquote>' : '';
  var depuis = F.creation ? ' depuis ' + e(F.creation) : '';
  var MOT = domicile
    ? 'Recevoir un soin chez soi, c’est s’accorder une heure sans trajet ni salle d’attente. Je viens avec la table, le linge et les produits ; vous n’avez qu’à prévoir une pièce calme. Chaque rendez-vous commence par quelques mots : ce que vous aimez, ce que votre peau supporte mal, le temps dont vous disposez. Puis viennent les gestes, précis et calmes. Je ne propose que ce qui vous fait du bien, et je range tout en partant.'
    : 'Entrer ' + (estInstitut ? 'dans un institut' : 'dans un salon') + ', c’est s’accorder une heure à soi. Ici, chaque rendez-vous commence par quelques mots : ce que vous aimez, ce que votre peau supporte mal, le temps dont vous disposez. Viennent ensuite les gestes, précis et calmes, dans une cabine propre et silencieuse. On ne vous propose que ce qui vous fait du bien, et l’on vous laisse repartir sans hâte.';
  var motH = '<section class="mot cadre-l"><div class="mot-txt">' + lab('Le mot de la maison') + titre('h2', 'Une heure <em>à soi</em>.', 'grand') + cite +
    '<p class="lettrine rv">' + MOT + '</p><p class="signe rv">' + (prenom ? '<em>' + e(prenom) + '</em>, ' : '') + '<span class="lab">' + e(nom) + depuis + '</span></p></div>' +
    cadre('mot', 'mot-ph px', domicile ? 'Le linge et les produits' : 'L’accueil de l’institut', { sizes: '(max-width: 900px) 94vw, 40vw', leg: AUX_VOS.mot ? '' : 'Photo d’illustration' }) + '</section>';

  /* La frise des soins de la maison. */
  var friseH = '<section class="frise cadre-l"><div class="frise-tete">' + lab('La carte, en un coup d’œil') + titre('h2', 'Les soins de <em>la maison</em>.', 'grand') +
    '<a class="lien rv" href="#carte" data-page-lien="carte">Toute la carte, ' + nbSoins + ' soins' + fl + '</a></div>' +
    '<div class="frise-l n' + fams.length + '">' + fams.map(function (f, i) {
      return '<a class="fr rv" style="--d:' + (i * 0.08).toFixed(2) + 's" href="#carte" data-page-lien="carte" data-fam="' + f + '">' + cadre('f-' + f, 'fr-ph', FAM[f].t, { sizes: '(max-width: 700px) 46vw, 16vw', petit: false }) +
        '<span class="fr-t t">' + FAM[f].t + '</span><span class="fr-d">' + FAM[f].court + '</span><span class="fr-m lab">' + plage(f) + '</span></a>';
    }).join('') + '</div></section>';

  /* Décembre : les bons cadeaux mis en avant. */
  var saisonH = '<section class="saison"><div class="saison-in cadre-l"><div class="sa-txt">' + lab(e(S.mois), 'clair') + titre('h2', S.t, 'grand') +
    '<p class="sa-c rv">' + S.c + '</p><p class="rv sa-p">Un soin de la carte ou un montant, un mot de votre main : le bon se compose ici, puis ' + (domicile ? 'je vous le remets ou je vous l’envoie' : 'on le prépare pour vous') + '.</p>' +
    '<div class="bts rv">' + bt('Composer un bon cadeau' + fl, 'cadeaux', 'clair') + '</div></div>' +
    '<div class="sa-vis">' + cadre('cadeau', 'sa-ph px', 'Un cadeau emballé', { sizes: '(max-width: 900px) 70vw, 30vw' }) + '<div class="sa-bon rv" style="--d:.3s">' + carteBon('') + '</div></div></div></section>';

  /* Les engagements, en une phrase qui se compose ligne à ligne. */
  var engH = '<section class="eng cadre-l"><div class="eng-txt">' + lab('Nos engagements') +
    '<p class="eng-l t rv">On prend le <em>temps</em>,</p><p class="eng-l t rv" style="--d:.12s">on vous <em>écoute</em>,</p><p class="eng-l t rv" style="--d:.24s">tout est <em>propre</em>,</p><p class="eng-l t rv" style="--d:.36s">et rien ne presse.</p>' +
    '<p class="eng-p rv" style="--d:.45s">Du linge propre pour chaque cliente, un matériel désinfecté, des produits choisis pour leur qualité et leur douceur, et jamais de soin proposé « pour vendre ». Si un soin ne vous convient pas, on vous le dit.</p></div>' +
    '<div class="eng-ph">' + cadre('eng1', 'eng-1 px', 'Les produits de soin', { sizes: '(max-width: 900px) 60vw, 24vw' }) + cadre('eng2', 'eng-2', 'Le soin des mains', { sizes: '(max-width: 900px) 60vw, 24vw', d: 0.2 }) + '</div></section>';

  /* Venir, appeler, les horaires. */
  function pratique(cls) {
    var lieuCol = domicile
      ? '<div class="pr-c"><p class="lab">Où je me déplace</p>' + (communes.length ? '<p class="pr-g t">' + e(ville) + '</p><p class="pr-communes">' + communes.map(e).join(', ') + '</p>' : '<p class="pr-g t">' + e(ville) + ' et autour</p><p class="note">' + ici('Ici, la liste de vos communes') + '</p>') + '</div>'
      : '<div class="pr-c"><p class="lab">L’adresse</p><p class="pr-g t">' + (adresse ? e(adresse) : ici('Ici, votre adresse')) + '</p><p>' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' +
        (adresse ? '<a class="lien" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(adresse + ' ' + (F.cp || '') + ' ' + ville) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire' + fl + '</a>' : '') + '</div>';
    var horCol = '<div class="pr-c"><p class="lab">' + (domicile ? 'Les rendez-vous' : 'Les horaires') + '</p>' + (domicile && !horaires.length ? '<p class="pr-g t">Sur rendez-vous</p><p>Du lundi au samedi, ' + ici('vos jours et vos heures') + '</p>' : tableHoraires()) + etatHtml() + '</div>';
    var telCol = '<div class="pr-c"><p class="lab">Le téléphone</p>' + (tel ? '<a class="pr-tel t" href="tel:' + tel + '">' + telFr(tel) + '</a><p class="pr-acts"><a class="lien" href="sms:' + tel + '">Écrire un SMS</a>' + (mail ? '<a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</p>' : '<p class="pr-g t">' + ici('Ici, votre numéro') + '</p>') +
      (instaUrl ? '<p class="pr-insta"><a class="lien" href="' + instaUrl + '" target="_blank" rel="noopener">Instagram, @' + e(insta) + '</a></p>' : '') + '</div>';
    return '<section class="pratique cadre-l ' + (cls || '') + '"><div class="pr-tete">' + lab('Pour venir') + titre('h2', domicile ? 'Je viens <em>chez vous</em>.' : 'Nous <em>trouver</em>.', 'moyen') + '</div><div class="pr-cols rv">' + lieuCol + horCol + telCol + '</div></section>';
  }

  /* Les photos du prospect, s'il en a assez. */
  var galH = VOS.length >= 4 ? '<section class="gal cadre-l">' + lab('En images') + titre('h2', 'La maison, <em>en vrai</em>.', 'moyen') + '<div class="gal-l">' +
    VOS.map(function (v, i) { return '<figure class="ph gal-ph vos" style="--d:' + (i % 3 * 0.1) + 's;aspect-ratio:' + v.l + '/' + v.h + '"><span class="ph-i"><img src="' + v.f + '" alt="Photo de ' + e(nom) + '" loading="lazy" decoding="async"></span></figure>'; }).join('') + '</div></section>' : '';

  C.accueil = heros + motH + friseH + saisonH + engH + galH + pratique();

  /* ---------- la carte des soins ---------- */
  function ligneSoin(s) {
    return '<li class="so rv" data-soin="' + s.k + '"><div class="so-n"><h4 class="so-t t">' + s.t + '</h4>' + (s.d ? '<p>' + s.d + '</p>' : '') + '</div>' +
      '<span class="so-m">' + dur(s.m) + '</span><span class="so-p">' + ici('votre tarif') + '</span>' +
      '<button type="button" class="so-b" data-ajout="' + s.k + '" aria-pressed="false"><span class="so-b1">Ajouter</span><span class="so-b2">Ajouté</span></button></li>';
  }
  var carteH = '<header class="p-tete cadre-l"><div>' + lab(fams.length === 1 ? nbSoins + ' soins' : e(maj(NOMBRES[fams.length] || String(fams.length))) + ' familles, ' + nbSoins + ' soins') + titre('h1', 'Prenez le temps <em>de choisir</em>.', 'enorme') + '</div>' +
    '<p class="p-intro rv">Chaque soin avec sa durée. Ajoutez ceux qui vous tentent, puis demandez votre rendez-vous.</p></header>' +
    '<div class="carte cadre-l"><nav class="sommaire" aria-label="Familles de soins"><p class="lab">Sommaire</p><ol>' + fams.map(function (f) {
      return '<li><a href="#carte" data-fam-ancre="' + f + '"><span class="t">' + FAM[f].t + '</span><small>' + FAM[f].l.length + '</small></a></li>';
    }).join('') + '</ol><p class="som-n">Durées indicatives. ' + ici('Vos tarifs') + ' prendront place en face de chaque soin.</p></nav>' +
    '<div class="familles">' + fams.map(function (f, i) {
      var x = FAM[f];
      var cal = x.cal ? '<div class="cal rv"><p class="lab">Le calendrier de la mariée</p><ol>' + x.cal.map(function (c) { return '<li><span class="t">' + c[0] + '</span><p>' + c[1] + '</p></li>'; }).join('') + '</ol></div>' : '';
      return '<section class="fam" id="fam-' + f + '" data-fam="' + f + '">' + cadre('b-' + f, 'fam-ph px', x.t, { sizes: '(max-width: 900px) 94vw, 66vw' }) +
        '<div class="fam-tete"><p class="lab rv">' + x.l.length + ' soins, ' + plage(f) + '</p>' + titre('h2', x.t, 'grand') + '<p class="fam-i rv">' + x.intro + '</p></div>' +
        '<ul class="soins' + (x.tableau ? ' tableau' : '') + '">' + x.l.map(ligneSoin).join('') + '</ul>' + cal + '</section>';
    }).join('') + '</div></div>';
  C.carte = carteH;

  /* ---------- la maison (ou à domicile) ---------- */
  var QR = domicile ? [
    ['De quoi avez-vous besoin chez moi ?', 'D’une pièce calme, d’un peu de place pour la table de soin (deux mètres sur un), et d’une prise électrique à proximité. J’apporte tout le reste.'],
    ['Combien de temps prévoir ?', 'La durée du soin, plus une dizaine de minutes pour installer et ranger. Pour un premier rendez-vous, on prend quelques minutes de plus pour faire connaissance.'],
    ['Et si ma peau est sensible ?', 'Dites-le simplement au moment de prendre rendez-vous : je choisis les produits en conséquence, et l’on commence toujours par en parler.'],
    ['Peut-on prendre rendez-vous à plusieurs ?', 'Oui, entre amies ou en famille, les soins s’enchaînent le même jour, au même endroit.']]
    : [
    ['Combien de temps prévoir pour la première fois ?', 'La durée du soin, et cinq minutes de plus : on fait connaissance, on parle de votre peau, de vos habitudes, de ce que vous aimez ou non.'],
    ['Faut-il venir démaquillée ?', 'Ce n’est pas nécessaire : le soin commence toujours par un démaquillage doux.'],
    ['Et si ma peau est sensible, ou réagit vite ?', 'Dites-le au moment de prendre rendez-vous. Les produits sont choisis en conséquence, et l’on vous demande votre avis à chaque étape.'],
    ['Peut-on venir à deux ?', 'Oui, il suffit de le préciser : les rendez-vous sont organisés pour que vous soyez prises au même moment, ou l’une après l’autre.']];
  var maisonH = '<header class="p-tete p-tete-m cadre-l"><div>' + lab(e(metierLigne) + ' ' + e(ouLigne)) + titre('h1', domicile ? 'L’institut <em>vient à vous</em>.' : 'La maison, <em>de l’intérieur</em>.', 'enorme') + '</div></header>' +
    cadre(domicile ? 'dom1' : 'maison1', 'm-bande px cadre-l', domicile ? 'Le linge et les produits du soin' : 'La cabine de soin', { sizes: '100vw', leg: 'Photo d’illustration' }) +
    '<section class="m-texte cadre-l"><div class="m-col">' + titre('h2', domicile ? 'Tout arrive <em>avec moi</em>.' : 'Un lieu <em>calme</em>, tenu avec soin.', 'moyen') +
    '<p class="lettrine rv">' + (domicile
      ? 'La table de soin, le linge propre, les produits, les serviettes chaudes : tout arrive avec moi, et tout repart avec moi. Vous n’avez qu’à prévoir une pièce tranquille et une prise électrique. Les gestes et les produits sont ceux de l’institut ; seul le trajet a disparu.'
      : 'Une cabine lumineuse et silencieuse, du linge propre pour chaque cliente, un matériel désinfecté entre chaque soin, des produits choisis pour leur douceur. Ce sont des choses qu’on ne voit pas toujours, et qui font pourtant toute la différence entre un soin pressé et un vrai moment pour soi.') + '</p>' +
    '<p class="rv">' + (domicile ? 'Je me déplace à ' + e(ville) + (communes.length ? ' et à ' + e(liste(communes)) : ' et dans les communes autour') + '. ' + ici('Ici, vos conditions de déplacement') + '.' : 'Les produits utilisés en cabine sont ceux que l’on vous conseillera pour chez vous, si vous le souhaitez, sans jamais insister. ' + ici('Ici, les marques de l’institut') + '.') + '</p></div>' +
    '<div class="m-ph">' + cadre(domicile ? 'dom2' : 'maison2', 'm-ph1', 'Un détail de la maison', { sizes: '(max-width: 900px) 60vw, 26vw' }) + cadre(domicile ? 'mot' : 'maison3', 'm-ph2', 'Les produits', { sizes: '(max-width: 900px) 60vw, 26vw', d: 0.2 }) + '</div></section>' +
    '<section class="visite cadre-l"><div class="vi-tete">' + lab('Votre première visite') + titre('h2', domicile ? 'Les questions <em>qu’on me pose</em>.' : 'Les questions <em>qu’on nous pose</em>.', 'moyen') + '</div><dl class="qr">' +
    QR.map(function (q, i) { return '<div class="qr-i rv" style="--d:' + (i * 0.06) + 's"><dt class="t">' + q[0] + '</dt><dd>' + q[1] + '</dd></div>'; }).join('') + '</dl></section>' + pratique('pr-m');
  C.maison = maisonH;

  /* ---------- les bons cadeaux ---------- */
  var optSoins = fams.map(function (f) { return '<optgroup label="' + FAM[f].t + '">' + FAM[f].l.map(function (s) { return '<option value="' + s.k + '">' + s.t + ' (' + dur(s.m) + ')</option>'; }).join('') + '</optgroup>'; }).join('');
  var cadeauxH = '<header class="p-tete cadre-l"><div>' + lab(e(S.mois)) + titre('h1', 'Offrir <em>un moment</em>.', 'enorme') + '</div>' +
    '<p class="p-intro rv">' + S.c + ' Un soin ou un montant, un mot de votre main : ' + (domicile ? 'je prépare' : 'on prépare') + ' le bon pour vous.</p></header>' +
    '<section class="bc cadre-l"><div class="bc-vis"><div class="bc-colle">' + carteBon('bon-p') + '<button type="button" class="bt trait bc-tourne" id="bc-tourne"><span>Retourner la carte</span></button></div></div>' +
    '<form class="bc-f form" id="bc-f" autocomplete="off" novalidate>' +
    '<fieldset><legend class="lab">Pour qui ?</legend><div class="ch2"><label class="champ"><span>Son prénom</span><input name="pour" maxlength="30" placeholder="Marie"></label><label class="champ"><span>De la part de</span><input name="de" maxlength="30" placeholder="Paul et les enfants"></label></div></fieldset>' +
    '<fieldset><legend class="lab">Ce que vous offrez</legend><div class="choix" role="radiogroup">' +
    '<label class="opt"><input type="radio" name="type" value="soin" checked><span>Un soin de la carte</span></label><label class="opt"><input type="radio" name="type" value="montant"><span>Un montant</span></label><label class="opt"><input type="radio" name="type" value="libre"><span>Au choix de la personne</span></label></div>' +
    '<label class="champ" data-si="soin"><span>Le soin</span><select name="soin">' + optSoins + '</select></label>' +
    '<label class="champ" data-si="montant" hidden><span>Le montant, en euros</span><input name="montant" inputmode="numeric" maxlength="4" placeholder="50"></label></fieldset>' +
    '<fieldset><legend class="lab">L’occasion</legend><div class="choix">' + [S.occ, 'Un anniversaire', 'Un merci', 'Pour le plaisir'].filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (o, i) {
      return '<label class="opt"><input type="radio" name="occ" value="' + e(o) + '"' + (i === 0 ? ' checked' : '') + '><span>' + e(o) + '</span></label>';
    }).join('') + '</div></fieldset>' +
    '<fieldset><legend class="lab">Comment le recevoir</legend><div class="choix">' + (domicile ? ['En main propre', 'Par e-mail', 'Par courrier'] : ['À retirer ' + aLieu, 'Par e-mail', 'Par courrier']).map(function (o, i) {
      return '<label class="opt"><input type="radio" name="rec" value="' + e(o) + '"' + (i === 0 ? ' checked' : '') + '><span>' + e(o) + '</span></label>';
    }).join('') + '</div></fieldset>' +
    '<label class="champ"><span>Un mot, écrit au dos du bon</span><textarea name="mot" rows="3" maxlength="160" placeholder="Prenez ce temps pour vous. Vous le méritez."></textarea></label>' +
    '<div class="envoi"><p class="lab">Votre demande</p><p class="msg" id="bc-msg"></p><div class="bts" id="bc-bts"></div><p class="note">Le message s’ouvre sur votre téléphone, prêt à être envoyé. ' + ici('Ici, vos moyens de règlement') + '.</p></div></form></section>' +
    '<section class="bc-bas cadre-l">' + cadre('cadeau2', 'bc-ph px', 'Des cadeaux emballés', { sizes: '100vw', leg: 'Photo d’illustration' }) + '</section>';
  C.cadeaux = cadeauxH;

  /* ---------- le rendez-vous : la carte de rendez-vous s'écrit en direct ---------- */
  var MOMENTS = ['Le matin', 'À midi', 'L’après-midi', 'En fin de journée'];
  function prochainsJours() {
    var out = [], d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + 1);
    for (var n = 0; out.length < 10 && n < 21; n++) {
      var j = d.getDay(), ok = HR ? HR.sem[j].length > 0 : j !== 0;
      if (ok) out.push({ v: JOURS[j] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()], c: JC[j], n: d.getDate(), m: MC[d.getMonth()] });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  var JP = prochainsJours();
  var rdvH = '<header class="p-tete cadre-l"><div>' + lab(e(nom)) + titre('h1', 'Choisir <em>son moment</em>.', 'enorme') + '</div>' +
    '<p class="p-intro rv">Vos soins, deux ou trois jours qui vous arrangent, un moment de la journée : ' + (domicile ? 'je vous réponds' : 'on vous répond') + ' pour fixer l’heure.</p></header>' +
    '<section class="rdv cadre-l"><form class="rdv-f form" id="rdv-f" autocomplete="off" novalidate>' +
    '<fieldset><legend class="lab">Vos soins</legend><div class="rdv-soins" id="rdv-soins"></div><p class="rdv-vide note" id="rdv-vide">Aucun soin choisi pour l’instant. <a class="lien" href="#carte" data-page-lien="carte">Choisir dans la carte</a>, ou en ajouter un ici :</p>' +
    '<label class="champ"><span>Ajouter un soin</span><select id="rdv-ajout"><option value="">Choisir un soin</option>' + optSoins + '</select></label></fieldset>' +
    '<fieldset><legend class="lab">Les jours qui vous arrangent</legend><div class="jours">' + JP.map(function (j) {
      return '<label class="jour"><input type="checkbox" name="jour" value="' + e(j.v) + '"><span><small>' + j.c + '</small><b class="t">' + j.n + '</b><small>' + j.m + '</small></span></label>';
    }).join('') + '</div></fieldset>' +
    '<fieldset><legend class="lab">Le moment</legend><div class="choix">' + MOMENTS.map(function (m, i) { return '<label class="opt"><input type="radio" name="moment" value="' + e(m) + '"' + (i === 0 ? ' checked' : '') + '><span>' + m + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<fieldset><legend class="lab">Vous</legend><div class="ch2"><label class="champ"><span>Votre prénom et nom</span><input name="qui" maxlength="40" placeholder="Hélène Martin"></label>' +
    '<div class="champ"><span>Première visite ?</span><div class="choix"><label class="opt"><input type="radio" name="prem" value="oui"><span>Oui</span></label><label class="opt"><input type="radio" name="prem" value="non" checked><span>Non, je suis cliente</span></label></div></div></div>' +
    (domicile ? '<label class="champ"><span>Votre commune</span><input name="commune" maxlength="40" placeholder="' + e(communes[0] || ville) + '"></label>' : '') +
    '<label class="champ"><span>Un mot (facultatif)</span><textarea name="mot" rows="2" maxlength="200" placeholder="Une peau qui réagit vite, une question…"></textarea></label></fieldset></form>' +
    '<aside class="rdv-vis"><div class="rdv-colle"><div class="carton" id="carton"><span class="bon-cadre" aria-hidden="true"></span><div class="ca-tete">' + monogramme('ca-mono') + '<p><b class="t">' + e(nom) + '</b><small>' + e(metierLigne) + ' ' + e(ouLigne) + '</small></p></div>' +
    '<p class="lab">Carte de rendez-vous</p><dl class="ca-l"><div><dt>Pour</dt><dd data-ca="qui">' + ici('votre nom') + '</dd></div><div><dt>Soins</dt><dd data-ca="soins">' + ici('à choisir') + '</dd></div>' +
    '<div><dt>Le</dt><dd data-ca="jours">' + ici('les jours qui vous arrangent') + '</dd></div><div><dt>À</dt><dd data-ca="moment">le matin</dd></div></dl><p class="ca-dur" data-ca="duree"></p></div>' +
    '<div class="envoi"><p class="lab">Le message</p><p class="msg" id="rdv-msg"></p><div class="bts" id="rdv-bts"></div><p class="note">Le message s’ouvre sur votre téléphone, prêt à être envoyé.</p></div></div></aside></section>' +
    '<section class="faq cadre-l"><div class="vi-tete">' + lab('Bon à savoir') + titre('h2', 'Avant de <em>venir</em>.', 'moyen') + '</div><div class="faq-l">' +
    [['Je suis en retard, ou je ne peux plus venir.', 'Prévenez simplement par SMS ou par téléphone, le plus tôt possible : le créneau pourra être proposé à quelqu’un d’autre. ' + ici('Ici, vos conditions d’annulation')],
      ['Peut-on offrir un rendez-vous ?', 'Oui, avec un bon cadeau : un soin de la carte ou un montant, et un mot de votre main. <a class="lien" href="#cadeaux" data-page-lien="cadeaux">Composer un bon cadeau</a>.'],
      ['Comment régler ?', ici('Ici, les moyens de règlement acceptés') + '.'],
      ['Puis-je venir avec une question, sans soin ?', 'Bien sûr. Un conseil sur votre peau, un produit, une épilation qui irrite : posez la question, on prend le temps d’y répondre.']].map(function (q) {
      return '<details class="faq-i rv"><summary class="t">' + q[0] + '<span class="plus" aria-hidden="true"></span></summary><p>' + q[1] + '</p></details>';
    }).join('') + '</div></section>';
  C.rdv = rdvH;

  /* ================= la page entière ================= */
  var navG = PAGES.slice(0, 3), navD = PAGES.slice(3);
  function lienNav(p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + e(p[1]) + '</a>'; }
  var SUGG = domicile ? ['Mes communes et mes tarifs de déplacement', 'Les forfaits et les cures', 'Les mariées à domicile', 'Les marques que j’utilise', 'Avis de clientes', 'Questions fréquentes']
    : ['Les marques de la maison', 'Les forfaits et les cures', 'L’équipe', 'Les offres du moment', 'Avis de clientes', 'Questions fréquentes'];
  var credits = (F.credits || []);
  function fines(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  document.body.insertAdjacentHTML('afterbegin', fines(
    '<div class="apercu"><a class="ap-kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete" id="tete"><div class="tete-in"><nav class="nav nav-g" aria-label="Pages">' + navG.map(lienNav).join('') + '</nav>' +
    '<a class="marque" href="#accueil" data-page-lien="accueil" aria-label="' + e(nom) + ', accueil">' + monogramme('mq-mono') + '<span class="mq-t"><b class="t">' + e(nom) + '</b><small>' + e(metierLigne) + ' ' + e(ouLigne) + '</small></span></a>' +
    '<nav class="nav nav-d" aria-label="Pages, suite">' + navD.slice(0, 1).map(lienNav).join('') + bt('Prendre rendez-vous', 'rdv', 'plein petit') + '</nav>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu"><span class="bm-l" aria-hidden="true"><i></i><i></i></span><span>Menu</span></button></div></header>' +
    '<nav class="menu" id="menu" hidden aria-label="Menu"><div class="menu-in"><div class="menu-h">' + monogramme('menu-mono') + '<button type="button" class="menu-f" id="menu-f">Fermer</button></div><ol>' +
    PAGES.map(function (p, i) { return '<li style="--i:' + i + '"><a href="#' + p[0] + '" data-page-lien="' + p[0] + '"><small class="lab">' + e(p[2]) + '</small><span class="t">' + e(p[1]) + '</span></a></li>'; }).join('') + '</ol>' +
    '<div class="menu-b">' + (tel ? '<a class="bt clair" href="tel:' + tel + '"><span>' + telFr(tel) + '</span></a>' : '') + '<p class="lab">' + e(metierLigne) + ' ' + e(ouLigne) + '</p></div></div></nav>' +
    '<main id="pages">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '" id="page-' + p[0] + '">' + C[p[0]] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-in cadre-l">' + monogramme('pied-mono rv') + '<p class="pied-nom t rv">' + e(nom) + '</p><p class="lab rv">' + e(metierLigne) + ' ' + e(ouLigne) + '</p>' +
    '<div class="pied-cols"><div><p class="lab">Les pages</p><ul>' + PAGES.map(function (p) { return '<li>' + lienNav(p) + '</li>'; }).join('') + '</ul></div>' +
    '<div><p class="lab">Votre site peut avoir autant de pages que vous le souhaitez</p><ul class="sugg">' + SUGG.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' +
    '<div><p class="lab">Nous joindre</p><ul>' + (tel ? '<li><a href="tel:' + tel + '">' + telFr(tel) + '</a></li>' : '<li>' + ici('Ici, votre numéro') + '</li>') + (mail ? '<li><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></li>' : '') +
    (instaUrl ? '<li><a href="' + instaUrl + '" target="_blank" rel="noopener">Instagram</a></li>' : '') + (adresse ? '<li>' + e(adresse) + ', ' + e(ville) + '</li>' : '<li>' + e(ville) + '</li>') + '</ul></div></div>' +
    '<div class="pied-bas"><p>' + (illu && credits.length ? 'Photos d’illustration, à remplacer par les vôtres : ' + credits.map(e).join(', ') + ' (Pexels).' : illu ? 'Photos d’illustration, à remplacer par les vôtres (Pexels).' : 'Photos : ' + e(nom) + '.') + '</p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></div>' +
    '<p class="pied-fin">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>' +
    '<div class="sel" id="sel" aria-live="polite"><p><b id="sel-n"></b><span id="sel-d"></span></p>' + bt('Demander ce rendez-vous' + fl, 'rdv', 'clair petit') + '</div>' +
    '<div class="inter" id="inter" aria-hidden="true"><div class="inter-in"><span class="inter-f" aria-hidden="true"></span><p class="lab inter-p"></p><p class="t inter-t"></p></div></div>' ));

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.1 });
  function scrollY() { return lenis ? lenis.scroll : window.scrollY; }
  function versY(y, vite) { if (lenis) lenis.scrollTo(y, { immediate: !!vite, force: true, duration: 1.3 }); else window.scrollTo(0, y); }
  var tete = $('#tete');

  /* Apparitions au défilement : une seule vigie, et l'élément est oublié une fois vu. */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 }) : null;
  function observer() {
    $$('.page.active .rv:not(.vu), .page.active .ph:not(.vu), .pied .rv:not(.vu)').forEach(function (el) {
      if (el.closest('.heros') || el.closest('.p-tete')) return;
      if (vigie && !calme) vigie.observe(el); else el.classList.add('vu');
    });
  }
  function lancerHeros() {
    if (H.classList.contains('ouverture')) return;
    $$('.page.active .heros .rv, .page.active .heros .ph, .page.active .p-tete .rv').forEach(function (el, i) { el.classList.add('vu'); });
  }

  /* La parallaxe, très légère : les positions sont mesurées à l'ouverture d'une page et au redimensionnement,
     jamais pendant le défilement ; seules les photos visibles bougent, par transform. */
  var pxs = [], vh = window.innerHeight;
  function mesurer() {
    vh = window.innerHeight;
    var sy = scrollY();
    pxs = calme || fixe ? [] : $$('.page.active .px .ph-p').map(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      return { el: el, top: r.top + sy, h: r.height };
    }).filter(function (o) { return o.h > 0; });
    parallaxe(sy);
    mesurerSommaire();
  }
  function parallaxe(sy) {
    for (var i = 0; i < pxs.length; i++) {
      var o = pxs[i];
      if (o.top > sy + vh + 80 || o.top + o.h < sy - 80) continue;
      var p = (sy + vh - o.top) / (vh + o.h) - 0.5;
      o.el.style.transform = 'translate3d(0,' + (p * -9).toFixed(2) + '%,0)';
    }
  }

  /* Le sommaire de la carte suit la famille lue (positions mesurées hors défilement). */
  var somPos = [], somIci = '';
  function mesurerSommaire() {
    var sy = scrollY();
    somPos = actuelle === 'carte' ? $$('.page.active .fam').map(function (s) { return { f: s.dataset.fam, top: s.getBoundingClientRect().top + sy }; }) : [];
    sommaire(sy);
  }
  function sommaire(sy) {
    if (!somPos.length) return;
    var f = somPos[0].f;
    for (var i = 0; i < somPos.length; i++) if (somPos[i].top - vh * 0.4 <= sy) f = somPos[i].f;
    if (f !== somIci) { somIci = f; $$('.sommaire a').forEach(function (a) { a.classList.toggle('ici-fam', a.dataset.famAncre === f); }); }
  }

  var colle = false;
  function surDefile(sy) { var c = sy > 40; if (c !== colle) { colle = c; tete.classList.toggle('colle', c); } parallaxe(sy); sommaire(sy); }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else {
    var attendu = false;
    window.addEventListener('scroll', function () { if (attendu) return; attendu = true; requestAnimationFrame(function () { attendu = false; surDefile(window.scrollY); }); }, { passive: true });
  }

  /* ---------------- les pages, et l'intercalaire qui monte d'une partie à l'autre ---------------- */
  var inter = $('#inter'), enCours = false, actuelle = null, apres = null;
  function activer(id) {
    actuelle = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-page-lien]').forEach(function (a) { var on = a.dataset.pageLien === id && !!a.closest('.nav, .menu'); a.classList.toggle('ici-page', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = (id === 'accueil' ? '' : PAGES[ids.indexOf(id)][1] + ', ') + nom + ', ' + minus(metierLigne) + ' ' + ouLigne;
    H.dataset.ici = id;
    versY(0, true);
    if (lenis) lenis.resize();
    lancerHeros(); observer();
    majSel();
    setTimeout(function () { mesurer(); if (apres) { var f = apres; apres = null; f(); } }, 60);
  }
  function aller(id) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    if (id === actuelle) { if (apres) { var f = apres; apres = null; f(); } else versY(0); return; }
    if (calme || enCours) { activer(id); return; }
    enCours = true;
    var p = PAGES[ids.indexOf(id)];
    $('.inter-p', inter).textContent = p[2];
    $('.inter-t', inter).textContent = p[1];
    inter.classList.remove('sort'); void inter.offsetWidth; inter.classList.add('entre');
    setTimeout(function () {
      activer(id);
      var pg = $('.page.active'); pg.classList.remove('arrive'); void pg.offsetWidth; pg.classList.add('arrive');
      inter.classList.add('sort'); inter.classList.remove('entre');
      setTimeout(function () { inter.classList.remove('sort'); pg.classList.remove('arrive'); enCours = false; }, 1000);
    }, 900);
  }
  function versFam(f) {
    var s = document.getElementById('fam-' + f); if (!s) return;
    versY(s.getBoundingClientRect().top + scrollY() - (window.innerWidth < 1000 ? 120 : 96));
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-fam-ancre]');
    if (t) { ev.preventDefault(); versFam(t.dataset.famAncre); return; }
    var a = ev.target.closest && ev.target.closest('[data-page-lien]');
    if (!a) return;
    ev.preventDefault();
    fermerMenu();
    var id = a.dataset.pageLien;
    if (a.dataset.fam && id === 'carte') { var fa = a.dataset.fam; apres = function () { versFam(fa); }; }
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });
  var tRedim = null;
  window.addEventListener('resize', function () { clearTimeout(tRedim); tRedim = setTimeout(mesurer, 160); });
  window.addEventListener('load', function () { setTimeout(mesurer, 100); });

  /* ---------------- le menu du téléphone ---------------- */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 650); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (!menu.hidden) { fermerMenu(); return; }
    menu.hidden = false; btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    var a = $('a', menu); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 80);
  });
  $('#menu-f').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- la sélection de soins (carte puis rendez-vous) ---------------- */
  var SEL = [];
  function totalSel() { return SEL.reduce(function (a, k) { return a + SOIN[k].m; }, 0); }
  function majSel() {
    $$('[data-ajout]').forEach(function (b) { var on = SEL.indexOf(b.dataset.ajout) >= 0; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.closest('.so').classList.toggle('pris', on); });
    var bar = $('#sel'), n = SEL.length;
    $('#sel-n').textContent = n ? (n === 1 ? 'Un soin choisi' : maj(NOMBRES[n] || String(n)) + ' soins choisis') : '';
    $('#sel-d').textContent = n ? ', environ ' + dur(totalSel()) : '';
    var vis = n > 0 && actuelle === 'carte';
    bar.classList.toggle('vis', vis); H.classList.toggle('sel-vis', vis);
    majRdv();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-ajout]');
    if (b) { var k = b.dataset.ajout, i = SEL.indexOf(k); if (i < 0) SEL.push(k); else SEL.splice(i, 1); majSel(); return; }
    var r = ev.target.closest && ev.target.closest('[data-retire]');
    if (r) { var j = SEL.indexOf(r.dataset.retire); if (j >= 0) SEL.splice(j, 1); majSel(); }
  });

  /* ---------------- envoyer : SMS, appel, e-mail ---------------- */
  function liensEnvoi(msg, objet) {
    var b = '';
    if (mobile) b += '<a class="bt plein" href="sms:' + mobile + '?&body=' + encodeURIComponent(msg) + '"><span>Envoyer par SMS</span></a>';
    if (tel) b += '<a class="bt trait" href="tel:' + tel + '"><span>Appeler, ' + telFr(tel) + '</span></a>';
    if (mail) b += '<a class="bt trait" href="mailto:' + e(mail) + '?subject=' + encodeURIComponent(objet) + '&body=' + encodeURIComponent(msg) + '"><span>Par e-mail</span></a>';
    if (!b) b = '<span class="bt trait inactif"><span>' + 'Ici, votre numéro pour recevoir les demandes' + '</span></span>';
    return b;
  }

  /* ---------------- le rendez-vous ---------------- */
  var fR = $('#rdv-f');
  function majRdv() {
    if (!fR) return;
    var box = $('#rdv-soins');
    box.innerHTML = SEL.map(function (k) { return '<span class="pastille"><span>' + SOIN[k].t + ' <small>' + dur(SOIN[k].m) + '</small></span><button type="button" data-retire="' + k + '" aria-label="Retirer ' + e(SOIN[k].t) + '">Retirer</button></span>'; }).join('');
    $('#rdv-vide').hidden = SEL.length > 0;
    var jours = $$('input[name="jour"]:checked', fR).map(function (x) { return x.value; });
    var moment = (($('input[name="moment"]:checked', fR) || {}).value || '').toLowerCase().replace('l’', 'l’');
    var qui = fR.qui.value.trim(), mot = fR.mot.value.trim(), prem = ($('input[name="prem"]:checked', fR) || {}).value === 'oui';
    var commune = fR.commune ? fR.commune.value.trim() : '';
    var soinsTxt = SEL.map(function (k) { return SOIN[k].a; });
    var t = 'Bonjour, je souhaite prendre rendez-vous' + (soinsTxt.length ? ' pour ' + liste(soinsTxt) + ' (environ ' + dur(totalSel()) + ')' : '') + '.';
    if (jours.length) t += ' Plutôt ' + liste(jours).replace(/ et /g, ' ou ') + ', ' + moment + '.';
    else t += ' Plutôt ' + moment + '.';
    if (domicile && commune) t += ' À ' + commune + '.';
    if (prem) t += ' C’est ma première visite.';
    if (mot) t += ' ' + mot;
    if (qui) t += ' ' + qui + '.';
    t += ' (demande préparée sur votre site)';
    $('#rdv-msg').textContent = t;
    $('#rdv-bts').innerHTML = liensEnvoi(t, 'Demande de rendez-vous');
    var ca = function (k, v) { var el = $('[data-ca="' + k + '"]'); if (el) el.innerHTML = v; };
    ca('qui', qui ? e(qui) : ici('votre nom'));
    ca('soins', SEL.length ? e(liste(SEL.map(function (k) { return SOIN[k].t; }))) : ici('à choisir'));
    ca('jours', jours.length ? e(liste(jours).replace(/ et /g, ' ou ')) : ici('les jours qui vous arrangent'));
    ca('moment', e(moment));
    ca('duree', SEL.length ? 'Durée prévue : environ ' + dur(totalSel()) : '');
  }
  if (fR) {
    fR.addEventListener('input', majRdv); fR.addEventListener('change', majRdv);
    fR.addEventListener('submit', function (ev) { ev.preventDefault(); });
    $('#rdv-ajout').addEventListener('change', function () { var k = this.value; if (k && SEL.indexOf(k) < 0) SEL.push(k); this.value = ''; majSel(); });
  }

  /* ---------------- le bon cadeau : il se compose, et se retourne ---------------- */
  var fB = $('#bc-f'), bonP = $('#bon-p');
  function majBon(tourner) {
    if (!fB) return;
    var type = ($('input[name="type"]:checked', fB) || {}).value;
    $$('[data-si]', fB).forEach(function (x) { x.hidden = x.dataset.si !== type; });
    var s = SOIN[fB.soin.value], mt = fB.montant.value.replace(/\D/g, '');
    var quoi = type === 'soin' && s ? s.t : type === 'montant' ? (mt ? mt + ' euros, à valoir sur la carte' : 'Un montant, à valoir sur la carte') : 'Un soin au choix';
    var pour = fB.pour.value.trim(), de = fB.de.value.trim(), mot = fB.mot.value.trim();
    var occ = ($('input[name="occ"]:checked', fB) || {}).value || '', rec = ($('input[name="rec"]:checked', fB) || {}).value || '';
    var set = function (k, v) { $$('[data-bon="' + k + '"]').forEach(function (el) { if (el.closest('#bon-p') || !el.closest('.bon')) el.textContent = v; }); };
    set('quoi', quoi); set('pour', pour || 'vous'); set('de', de || 'quelqu’un qui vous aime'); set('mot', mot || 'Prenez ce temps pour vous. Vous le méritez.'); set('occ', occ);
    var t = 'Bonjour, je souhaite offrir un bon cadeau : ' + (type === 'soin' && s ? s.a : type === 'montant' ? (mt ? 'un montant de ' + mt + ' euros' : 'un montant') : 'un soin au choix de la personne') +
      (pour ? ', pour ' + pour : '') + (de ? ', de la part de ' + de : '') + ' (' + (/^(Noël|Saint)/.test(occ) ? occ : minus(occ)) + '). Réception : ' + minus(rec) + '.' + (mot ? ' Le mot à écrire au dos : « ' + mot + ' ».' : '') + ' Comment puis-je le régler ? (demande préparée sur votre site)';
    $('#bc-msg').textContent = t;
    $('#bc-bts').innerHTML = liensEnvoi(t, 'Bon cadeau');
    if (tourner != null && bonP) bonP.classList.toggle('dos', tourner);
  }
  if (fB) {
    fB.addEventListener('input', function (ev) { majBon(ev.target.name === 'mot' ? true : ['pour', 'de', 'montant'].indexOf(ev.target.name) >= 0 ? false : null); });
    fB.addEventListener('change', function (ev) { majBon(ev.target.name === 'mot' ? true : false); });
    fB.addEventListener('submit', function (ev) { ev.preventDefault(); });
    $('#bc-tourne').addEventListener('click', function () { bonP.classList.toggle('dos'); });
    if (bonP) bonP.addEventListener('click', function () { bonP.classList.toggle('dos'); });
    majBon(false);
  }
  majRdv();

  /* ---------------- l'état « ouvert en ce moment », recalculé chaque minute ---------------- */
  function majEtat() {
    var x = etat(); if (!x) return;
    $$('[data-etat]').forEach(function (p) { $('span', p).textContent = x.txt; p.classList.toggle('ouvert', x.ouvert); });
  }
  setInterval(majEtat, 60000);

  /* ---------------- l'ouverture (07/12, remplace le volet Bonjour) ----------------
     La couverture de la brochure se compose. Sur le papier (ou la couleur profonde du panneau, disposition b), un filet de
     laiton se trace, puis s'ouvre comme la fenêtre découpée d'une couverture : derrière, la photo de l'accueil. Au-dessus,
     le nom de la maison monte lettre à lettre, d'abord très espacé puis serré. Quand les polices et la photo sont prêtes
     (1,2 s au moins, 2,5 s au plus), la fenêtre devient la photo de l'accueil et se pose exactement à sa place, chaque mot
     glisse à la sienne dans le titre, et la page apparaît autour d'eux : rien ne saute. Si la photo est hors de l'écran
     (téléphone), la fenêtre se referme en montant.
     ?ouverture=x fige le chargement (0 à 1, pour les captures) ; window.OUVERTURE.debut marque le départ de la transition. */
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  function e3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function e4(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function sortie(t) { return 1 - Math.pow(1 - t, 3); }
  // les polices réellement utilisées par ces éléments (document.fonts.ready seul peut répondre avant qu'elles soient demandées)
  function polices(els) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(els.filter(Boolean).map(function (el) {
      var c = getComputedStyle(el);
      return document.fonts.load(c.fontStyle + ' ' + c.fontWeight + ' 40px ' + c.fontFamily, el.textContent || 'a').catch(function () {});
    })).then(function () { return document.fonts.ready; });
  }
  function attendre(imgs, max, els) {
    var l = [polices(els || [])];
    imgs.forEach(function (im) {
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function ouvrir() {
    var T_MIN = 1250, T_MAX = 2500, T_TR = 1100;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    if (lenis) lenis.stop();
    var heros = $('.page.active .heros'), h1 = $('.nom', heros);
    var cible = $('.ph', heros), cibleI = cible && $('.ph-i', cible), cibleImg = cible && $('img', cible);
    var ouv = document.createElement('div');
    ouv.className = 'ouv' + (heros.classList.contains('heros-b') ? ' prof' : ''); ouv.id = 'ouv'; ouv.setAttribute('aria-hidden', 'true');
    ouv.innerHTML = '<div class="ouv-fond"></div><div class="ouv-ph"><img alt=""></div><i class="ouv-fil"></i><p class="t ouv-nom"></p>';
    document.body.appendChild(ouv);
    var fond = $('.ouv-fond', ouv), fil = $('.ouv-fil', ouv), nomEl = $('.ouv-nom', ouv), vol = $('.ouv-ph', ouv), volImg = $('img', vol);
    if (cibleImg) { volImg.src = cibleImg.currentSrc || cibleImg.getAttribute('src'); volImg.style.objectPosition = getComputedStyle(cibleImg).objectPosition; }
    else vol.style.display = 'none';
    var lettres = [], boites = [], origines = [], lsCible = '0px', A = [], B = [], D = null, C = null, CI = null, posee = true;
    var pret = false, aff = 0, construit = false, nomH = 80;
    function construire() {
      if (construit) return; construit = true;
      var cs = getComputedStyle(h1);
      nomEl.style.fontSize = cs.fontSize; nomEl.style.lineHeight = cs.lineHeight; nomEl.style.fontWeight = cs.fontWeight;
      lsCible = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      var lignes = [], haut = null;
      $$('.m', h1).forEach(function (c) { var r = c.getBoundingClientRect(); if (haut === null || Math.abs(r.top - haut) > 4) { lignes.push([]); haut = r.top; } lignes[lignes.length - 1].push(c); });
      nomEl.innerHTML = lignes.map(function (l) {
        return '<span class="ln">' + l.map(function (c) {
          var sp = c.firstElementChild, em = !!sp.querySelector('em');
          var ls = Array.from(sp.textContent).map(function (ch) { return '<span class="lt">' + e(ch) + '</span>'; }).join('');
          return '<span class="m"><span>' + (em ? '<em>' + ls + '</em>' : ls) + '</span></span>';
        }).join(' ') + '</span>';
      }).join('');
      boites = $$('.m', nomEl); lettres = $$('.lt', nomEl); origines = $$('.m > span', h1).map(function (x) { return x.innerHTML; });
      placer();
    }
    // la composition du chargement : le nom, puis la fenêtre de la photo, centrés ensemble
    function placer() {
      var vw = innerWidth, vh = innerHeight;
      nomEl.style.width = vw + 'px';
      nomH = construit ? nomEl.offsetHeight : Math.min(110, vh * .12);
      var w = Math.round(Math.min(vw * (vw < 700 ? .78 : .4), 620)), h = Math.round(Math.min(w * .62, vh * .36));
      var g = Math.round(Math.max(22, vh * .04)), haut = Math.round((vh - (nomH + g + h)) / 2);
      nomEl.style.top = haut + 'px';
      D = { x: (vw - w) / 2, y: haut + nomH + g, w: w, h: h };
    }
    function boite(el, b) { el.style.left = b.x.toFixed(1) + 'px'; el.style.top = b.y.toFixed(1) + 'px'; el.style.width = b.w.toFixed(1) + 'px'; el.style.height = b.h.toFixed(1) + 'px'; }
    // une image du chargement (p de 0 à 1)
    function charge(p) {
      var c = pret ? p : Math.min(p, .86);
      aff = fige != null ? c : aff + (c - aff) * .14;
      var tr = e3(borne(aff / .34, 0, 1)), o = e3(borne((aff - .3) / .7, 0, 1));
      var cy = D.y + D.h / 2, w = D.w * tr;
      fil.style.transform = 'translate3d(' + (D.x + (D.w - w) / 2).toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) scaleX(' + w.toFixed(1) + ')';
      fil.style.opacity = (1 - borne((o - .55) / .3, 0, 1)).toFixed(3);
      boite(vol, D);
      var ins = (50 * (1 - o)).toFixed(2);
      vol.style.clipPath = 'inset(' + ins + '% 0 ' + ins + '% 0)';
      volImg.style.transform = 'scale(' + (1.16 - .1 * o).toFixed(4) + ')';
      if (!construit) return;
      nomEl.style.letterSpacing = 'calc(' + lsCible + ' + ' + (.22 * (1 - e3(borne(p, 0, 1)))).toFixed(4) + 'em)';
      var n = lettres.length;
      lettres.forEach(function (lt, j) {
        var u = sortie(borne((p - .08 - j / n * .5) / .42, 0, 1));
        lt.style.transform = 'translate3d(0,' + (105 * (1 - u)).toFixed(2) + '%,0)'; lt.style.opacity = (.15 + .85 * u).toFixed(3);
      });
    }
    function revelerAutour() {
      // le titre et la photo prennent tout de suite leur forme finale (cachés jusqu'à ce que le chargement s'y pose)
      $$('.m > span', h1).forEach(function (x) { x.style.transition = 'none'; }); h1.classList.add('vu');
      if (cible) { [cibleI, cibleImg].forEach(function (x) { x.style.transition = 'none'; }); cible.classList.add('vu'); cible.style.visibility = 'hidden'; }
      $$('.page.active .heros .rv, .page.active .heros .ph').forEach(function (el) { if (el !== h1) el.classList.add('vu'); });
    }
    function mesurerTransition() {
      nomEl.style.letterSpacing = lsCible;
      boites.forEach(function (b, i) { b.firstElementChild.innerHTML = origines[i]; }); // les vrais mots, crénage compris
      A = boites.map(function (b) { return b.getBoundingClientRect(); });
      B = $$('.m', h1).map(function (b) { return b.getBoundingClientRect(); });
      if (cible) {
        var r = cibleI.getBoundingClientRect(), ri = cibleImg.getBoundingClientRect();
        C = { x: r.left, y: r.top, w: r.width, h: r.height };
        CI = { x: ri.left - r.left, y: ri.top - r.top, w: ri.width, h: ri.height };
        posee = r.width > 0 && r.top < innerHeight - 90;
      }
    }
    function transition(k) {
      boites.forEach(function (b, i) {
        var u = e4(borne((k - i * .012) / .8, 0, 1));
        b.style.transform = 'translate3d(' + ((B[i].left - A[i].left) * u).toFixed(2) + 'px,' + ((B[i].top - A[i].top) * u).toFixed(2) + 'px,0)';
      });
      if (cible) {
        var u = e4(borne(k / .88, 0, 1));
        if (posee) {
          vol.style.clipPath = 'none';
          boite(vol, { x: D.x + (C.x - D.x) * u, y: D.y + (C.y - D.y) * u, w: D.w + (C.w - D.w) * u, h: D.h + (C.h - D.h) * u });
          // l'image intérieure : de « couvre la fenêtre » (zoom 1,06) à sa vraie place dans le cadre de l'accueil
          var s0 = Math.max(D.w / CI.w, D.h / CI.h) * 1.06, iw0 = CI.w * s0, ih0 = CI.h * s0;
          var I0 = { x: (D.w - iw0) / 2, y: (D.h - ih0) / 2, w: iw0, h: ih0 };
          volImg.style.transform = 'none';
          boite(volImg, { x: I0.x + (CI.x - I0.x) * u, y: I0.y + (CI.y - I0.y) * u, w: I0.w + (CI.w - I0.w) * u, h: I0.h + (CI.h - I0.h) * u });
        } else {
          // sa place est plus bas dans la page : la fenêtre y descend et sort de l'écran
          vol.style.transform = 'translate3d(0,' + ((innerHeight - D.y + 20) * u).toFixed(1) + 'px,0)';
        }
      }
      fond.style.opacity = (1 - e3(borne((k - .22) / .6, 0, 1))).toFixed(3);
    }
    function finir() {
      if (cible) { cible.style.visibility = ''; requestAnimationFrame(function () { [cibleI, cibleImg].forEach(function (x) { x.style.transition = ''; }); }); }
      H.classList.remove('ouverture'); ouv.parentNode.removeChild(ouv);
      requestAnimationFrame(function () { requestAnimationFrame(function () { $$('.m > span', h1).forEach(function (x) { x.style.transition = ''; }); }); });
      if (lenis) lenis.start();
      mesurer();
    }
    var ELS = [h1, $('em', h1)];
    polices(ELS).then(construire);
    setTimeout(construire, 900);
    placer(); charge(0);
    attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { pret = true; });
    if (fige != null) {
      attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { setTimeout(function () { construire(); placer(); pret = true; charge(fige); }, 150); });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        charge(borne(t / T_MIN, 0, 1));
        if ((pret && t >= T_MIN && construit && aff > .97) || t >= T_MAX) {
          construire(); revelerAutour(); mesurerTransition(); tOuv = now; window.OUVERTURE = { debut: tOuv };
        }
        requestAnimationFrame(image); return;
      }
      var k = borne((now - tOuv) / T_TR, 0, 1);
      transition(k);
      if (k < 1) requestAnimationFrame(image); else finir();
    })(t0);
    window.addEventListener('resize', function () { if (H.classList.contains('ouverture') && tOuv == null) placer(); });
  }

  var depart = (location.hash || '#accueil').slice(1);
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  activer(ids.indexOf(depart) >= 0 ? depart : 'accueil');
  if (H.classList.contains('ouverture') && !calme && actuelle === 'accueil' && $('.page.active .heros .nom')) ouvrir();
  else { H.classList.remove('ouverture'); lancerHeros(); }
})();

/* 10/12 (passe qualité) : espace fine insécable devant ? ! : ; » et après « (jamais de signe seul en début de ligne),
   et questions (details) qui s'ouvrent et se ferment en glissant au lieu de sauter. */
(function () {
  var re = / ([?!:;»])|« |\d (h|min)\b/;
  function insec() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, l = [];
    while ((n = tw.nextNode())) if (re.test(n.data) && !(n.parentElement && n.parentElement.closest('script,style,textarea,input'))) l.push(n);
    l.forEach(function (t) { t.data = t.data.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|min)\b/g, '$1 $2'); });
  }
  function glisse() {
    document.querySelectorAll('details:not([data-glisse])').forEach(function (d) {
      var s = d.querySelector('summary'); if (!s) return;
      d.setAttribute('data-glisse', '');
      s.addEventListener('click', function (ev) {
        if (!d.animate) return;
        ev.preventDefault();
        var ouvrir = d._anim ? !d._ouvre : !d.open;
        var h0 = d.getBoundingClientRect().height;
        if (d._anim) d._anim.cancel();
        d.style.overflow = 'hidden';
        d.open = true;
        var hs = s.getBoundingClientRect().height, cs = getComputedStyle(d);
        var ferme = hs + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        var ouvert = d.getBoundingClientRect().height;
        d._ouvre = ouvrir; d.classList.toggle('se-ferme', !ouvrir);
        var a = d.animate({ height: [h0 + 'px', (ouvrir ? ouvert : ferme) + 'px'] }, { duration: ouvrir ? 560 : 420, easing: 'cubic-bezier(.25,.8,.25,1)' });
        d._anim = a;
        Array.prototype.forEach.call(d.children, function (c) { if (c !== s) c.animate({ opacity: ouvrir ? [0, 1] : [1, 0], transform: ouvrir ? ['translateY(-6px)', 'none'] : ['none', 'translateY(-4px)'] }, { duration: ouvrir ? 560 : 300, easing: 'ease', fill: 'none' }); });
        a.onfinish = function () { d._anim = null; d.open = ouvrir; d.style.overflow = ''; d.classList.remove('se-ferme'); };
      });
    });
  }
  var attente = 0;
  function tout() { attente = 0; insec(); glisse(); }
  function bientot() { if (!attente) attente = requestAnimationFrame(tout); }
  function go() { tout(); new MutationObserver(bientot).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
