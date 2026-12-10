/* Famille « esthétique », DA « La peau » (Kazura, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py et LISEZ-MOI.md).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « réduire les animations » du système n'est jamais lu : seul ?calme=1 calme la page. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, '').replace(/^33/, '0'); }
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }
  function minus(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function liste(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
  function sansAccent(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  /* Un titre découpé en mots (chaque mot insécable, il ne se coupe jamais en deux), qui se dévoile mot à mot. */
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

  /* Le sceau Kazura (repris de la famille artisans). */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre institut';
  var ville = F.ville || '';
  var metier = F.metier || 'Institut de beauté';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var metierCourt = metier.replace(/\s*à domicile\s*/i, ' ').replace(/\s+/g, ' ').trim();
  var metierLigne = metierCourt + (domicile ? ' à domicile' : '');
  var ouLigne = domicile ? 'autour de ' + ville : 'à ' + ville;
  var estInstitut = /institut|spa/i.test(metierCourt);
  var leLieu = estInstitut ? 'l’institut' : 'le salon', aLieu = estInstitut ? 'à l’institut' : 'au salon', deLieu = estInstitut ? 'de l’institut' : 'du salon';
  var prenom = F.prenom || '';
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe);
  var tel = mobile || fixe;
  var mail = F.mail || '';
  var insta = String(F.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, '').replace(/^@/, '');
  var instaUrl = insta ? 'https://www.instagram.com/' + encodeURIComponent(insta) + '/' : '';
  var communes = (F.communes || []).filter(Boolean);
  var horaires = (F.horaires || []).filter(Boolean);
  var adresse = F.adresse || '';
  var PH = F.ph || {};
  var VOS = F.vos || [];

  /* ================= la carte des soins ================= */
  var FAM = {
    visage: { t: 'Visage', long: 'Soins du visage', court: 'nettoyer, nourrir, détendre', intro: 'Un nettoyage en profondeur, un gommage adapté, un masque, et un modelage qui détend les traits. Chaque soin commence par un regard sur votre peau.', l: [
      { k: 'v-eclat', t: 'Soin éclat', d: 'Pour une peau terne ou fatiguée : nettoyage, gommage doux, masque et modelage. Le teint paraît reposé en sortant.', du: 'environ 45 min', a: 'un soin éclat' },
      { k: 'v-hydra', t: 'Soin hydratant', d: 'Pour les peaux sèches qui tiraillent : des textures riches, un masque crème, un modelage lent. La peau redevient souple et confortable.', du: 'environ 1 h', a: 'un soin hydratant' },
      { k: 'v-purif', t: 'Soin purifiant', d: 'Pour les peaux mixtes à grasses : nettoyage profond, vapeur, extraction douce des points noirs, masque à l’argile.', du: 'environ 1 h', a: 'un soin purifiant' },
      { k: 'v-apais', t: 'Soin apaisant', d: 'Pour les peaux sensibles ou réactives : peu de produits, des textures douces, des gestes enveloppants.', du: 'environ 50 min', a: 'un soin apaisant' },
      { k: 'v-modelage', t: 'Modelage du visage', d: 'Des gestes lents sur le visage, la nuque et le cuir chevelu, pour relâcher les traits et souffler.', du: 'environ 30 min', a: 'un modelage du visage' }] },
    epilation: { t: 'Épilation', long: 'Épilation', court: 'à la cire tiède ou chaude', intro: 'À la cire, tiède ou chaude selon la zone et votre peau. Des gestes rapides et sûrs, et un soin apaisant pour finir.', l: [
      { k: 'e-visage', t: 'Sourcils, lèvre ou menton', d: 'Une zone du visage, nette et précise.', du: 'environ 10 min', a: 'une épilation du visage' },
      { k: 'e-aisselles', t: 'Aisselles', d: 'À la cire tiède ou chaude, selon votre peau.', du: 'environ 10 min', a: 'une épilation des aisselles' },
      { k: 'e-maillot', t: 'Maillot', d: 'Simple, échancré ou intégral : on en parle simplement, en toute discrétion.', du: '15 à 30 min', a: 'une épilation du maillot' },
      { k: 'e-demi', t: 'Demi-jambes', d: 'Jusqu’au genou, ou les cuisses seules.', du: 'environ 20 min', a: 'une épilation des demi-jambes' },
      { k: 'e-jambes', t: 'Jambes entières', d: 'Des chevilles au haut des cuisses.', du: 'environ 40 min', a: 'une épilation des jambes entières' },
      { k: 'e-bras', t: 'Bras', d: 'Les avant-bras ou les bras entiers.', du: 'environ 20 min', a: 'une épilation des bras' }] },
    cils: { t: 'Cils et sourcils', long: 'Cils et sourcils', court: 'forme, couleur, courbe', intro: 'Le regard se travaille au millimètre : une forme qui vous ressemble, une couleur naturelle, une courbe qui tient.', l: [
      { k: 'c-sourcils', t: 'Restructuration des sourcils', d: 'On dessine ensemble la forme qui va à votre visage, puis on épile à la pince et à la cire.', du: 'environ 20 min', a: 'une restructuration des sourcils' },
      { k: 'c-teinture', t: 'Teinture des cils ou des sourcils', d: 'Une couleur qui densifie le regard, sans mascara.', du: 'environ 20 min', a: 'une teinture des cils ou des sourcils' },
      { k: 'c-rehauss', t: 'Rehaussement de cils', d: 'Vos cils naturels sont recourbés et teintés : le regard s’ouvre pour plusieurs semaines.', du: 'environ 1 h', a: 'un rehaussement de cils' },
      { k: 'c-ext', t: 'Extensions de cils', d: 'Une pose cil à cil, effet naturel ou plus intense, selon vos envies.', du: 'environ 2 h', a: 'une pose d’extensions de cils' },
      { k: 'c-rempl', t: 'Remplissage des extensions', d: 'Toutes les trois semaines environ, pour garder un regard fourni.', du: 'environ 1 h', a: 'un remplissage des extensions' }] },
    maquillage: { t: 'Maquillage', long: 'Maquillage', court: 'jour, soirée, mariée', intro: 'Un maquillage qui vous ressemble, pour une soirée, une photo, un mariage, ou pour apprendre les bons gestes.', l: [
      { k: 'm-jour', t: 'Maquillage jour ou soirée', d: 'Un teint lumineux, un regard travaillé, une bouche nette, qui tient toute la soirée.', du: 'environ 45 min', a: 'un maquillage' },
      { k: 'm-mariee', t: 'Maquillage de mariée', d: 'Avec un essai avant le jour J, pour choisir ensemble et être sereine.', du: 'essai, puis le jour J', a: 'un maquillage de mariée' },
      { k: 'm-cours', t: 'Cours d’automaquillage', d: 'Les gestes et les produits qui vous vont, pour vous maquiller seule chez vous.', du: 'environ 1 h', a: 'un cours d’automaquillage' }] },
    corps: { t: 'Corps', long: 'Soins du corps', court: 'gommer, envelopper, détendre', intro: 'Gommer, nourrir, détendre : des soins du corps qui laissent la peau douce et l’esprit léger.', l: [
      { k: 'k-gommage', t: 'Gommage du corps', d: 'Un grain fin retire les peaux mortes, puis une huile nourrit : la peau est lisse et douce.', du: 'environ 30 min', a: 'un gommage du corps' },
      { k: 'k-envel', t: 'Enveloppement', d: 'Un masque crème ou argile sur tout le corps, et un temps de pause au chaud.', du: 'environ 45 min', a: 'un enveloppement' },
      { k: 'k-dos', t: 'Soin du dos', d: 'Nettoyage, gommage et masque sur la zone qu’on ne soigne jamais soi-même.', du: 'environ 45 min', a: 'un soin du dos' },
      { k: 'k-modelage', t: 'Modelage relaxant', d: 'Des gestes lents et enveloppants à l’huile tiède, pour relâcher les tensions.', du: 'environ 1 h', a: 'un modelage relaxant' }] },
    mains: { t: 'Mains et pieds', long: 'Mains et pieds', court: 'mains nettes, pieds doux', intro: 'Des ongles nets, des cuticules soignées, une peau adoucie. Le soin des pieds proposé ici est esthétique.', l: [
      { k: 'p-mains', t: 'Beauté des mains', d: 'Limage, cuticules, gommage, crème, et un vernis si vous le souhaitez.', du: 'environ 45 min', a: 'une beauté des mains' },
      { k: 'p-pieds', t: 'Beauté des pieds', d: 'Bain, limage, cuticules, râpe douce et crème : des pieds prêts pour les sandales.', du: 'environ 1 h', a: 'une beauté des pieds' },
      { k: 'p-semi', t: 'Vernis semi-permanent', d: 'Un vernis qui sèche sous lampe et garde son brillant deux à trois semaines.', du: 'environ 45 min', a: 'un vernis semi-permanent' }] }
  };
  var ORDRE_FAM = ['visage', 'epilation', 'cils', 'maquillage', 'corps', 'mains'];
  var fams = (F.prestations || []).filter(function (k) { return FAM[k]; });
  if (!fams.length) fams = domicile ? ['visage', 'epilation', 'cils', 'mains', 'maquillage'] : ['visage', 'epilation', 'cils', 'corps', 'mains'];
  var specCils = /cils|sourcils|regard/i.test(metier);
  if (specCils && fams.indexOf('cils') < 0) fams.unshift('cils');
  fams = ORDRE_FAM.filter(function (k) { return fams.indexOf(k) >= 0; });
  if (specCils) fams = ['cils'].concat(fams.filter(function (k) { return k !== 'cils'; }));
  var SOIN = {};
  fams.forEach(function (f) { FAM[f].l.forEach(function (s) { s.fam = f; SOIN[s.k] = s; }); });
  var regard = fams.indexOf('visage') < 0 && fams.indexOf('cils') >= 0;
  var NOMBRES = ['Zéro', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'];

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
    var jeu = AUX_VOS[slot] || opt.petit ? '' : ' srcset="../_commun/photos/' + PH[slot] + '-800.webp 800w, ../_commun/photos/' + PH[slot] + '.webp 1600w" sizes="' + (opt.sizes || '(max-width: 700px) 92vw, 50vw') + '"';
    var pos = opt.pos ? ' style="object-position:' + opt.pos + '"' : '';
    return '<img src="' + s + '"' + jeu + pos + ' alt="' + e(alt || '') + '"' + (opt.vite ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function cadre(slot, cls, alt, opt) {
    var i = img(slot, alt, opt); if (!i) return '';
    return '<figure class="ph ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '">' + i + '<span class="lum" aria-hidden="true"></span></figure>';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });

  /* ================= horaires : ouvert maintenant, calculé ================= */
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
    for (var i = 0; i < auj.length; i++) if (mn >= auj[i][0] && mn < auj[i][1]) return { ouvert: true, txt: 'Ouvert maintenant, jusqu’à ' + hFr(auj[i][1]) };
    for (var k = 0; k < 8; k++) {
      var dd = (d + k) % 7, ivs = HR.sem[dd];
      for (var j = 0; j < ivs.length; j++) if (k > 0 || ivs[j][0] > mn) return { ouvert: false, txt: 'Fermé pour le moment, ouvre ' + (k === 0 ? 'à ' : k === 1 ? 'demain à ' : JOURS[dd] + ' à ') + hFr(ivs[j][0]) };
    }
    return { ouvert: false, txt: 'Fermé pour le moment' };
  }
  function etatHtml(cls) {
    var x = etat();
    if (x) return '<p class="etat ' + (x.ouvert ? 'ouvert ' : '') + (cls || '') + '" data-etat>' + x.txt + '</p>';
    if (domicile) return '<p class="etat ' + (cls || '') + '">Sur rendez-vous, à ' + e(ville) + (communes.length > 1 ? ' et dans ' + (communes.length <= 6 ? NOMBRES[communes.length].toLowerCase() : communes.length) + ' communes autour' : communes.length ? ' et à ' + e(communes[0]) : ' et autour') + '</p>';
    return '';
  }

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil'], ['carte', 'La carte'], ['diagnostic', regard ? 'Votre regard' : 'Votre peau'],
    ['lieu', domicile ? 'À domicile' : (estInstitut ? 'L’institut' : 'Le salon')], ['cadeau', 'Bons cadeaux'], ['rdv', 'Rendez-vous']];
  var ids = PAGES.map(function (p) { return p[0]; });
  function bt(t, page, cls, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-page-lien="' + page + '"' + (extra || '') + '>' + t + '</a>'; }
  var CONTENUS = {};
  var fl = ' <span class="fl" aria-hidden="true">&#8594;</span>';

  /* ---------- accueil ---------- */
  var label = '<p class="lab rv">' + e(metierLigne) + ' ' + e(ouLigne) + '</p>';
  var nomH = '<h1 class="t mots rv nom">' + mots(e(nom)) + '</h1>';
  var ACC_DEF = specCils ? 'Des cils et des sourcils dessinés au millimètre, pour un regard qui vous ressemble.'
    : domicile ? 'Les soins de l’institut, chez vous : le linge, les produits et la table de soin arrivent avec moi.'
    : 'Des soins du visage et du corps, des gestes précis, et le temps qu’il faut.';
  var acc = F.accroche ? '<p class="acc rv" style="--d:.3s">' + e(F.accroche) + '</p>'
    : F.description ? '<p class="acc cite rv" style="--d:.3s">« ' + e(F.description) + ' »' + (prenom ? '<small>' + e(prenom) + '</small>' : '') + '</p>'
    : '<p class="acc rv" style="--d:.3s">' + ACC_DEF + '</p>';
  var btsH = '<div class="bts rv" style="--d:.45s">' + bt('Voir la carte des soins' + fl, 'carte', 'plein') + bt('Prendre rendez-vous', 'rdv', 'doux') + '</div>';
  var etatH = etatHtml('rv');
  var disp = H.classList.contains('disp-b') ? 'b' : H.classList.contains('disp-c') ? 'c' : 'a';
  /* une photo du prospect en hauteur ne tient pas dans la bande large : on passe alors au flacon */
  if (disp === 'b' && AUX_VOS.h1 && AUX_VOS.h1.h > AUX_VOS.h1.l * 0.9) { disp = 'a'; H.classList.remove('disp-b'); H.classList.add('disp-a'); }
  var heros;
  if (disp === 'b') {
    heros = '<section class="heros h-b large"><div class="h-bande">' + cadre('h1', 'h-ph1', 'Texture de soin, en gros plan', { vite: true, sizes: '100vw' }) + cadre('h2', 'h-ph2 rond', 'Texture de crème', { petit: true }) + '</div>' +
      '<div class="h-bas"><div class="h-g">' + label + nomH + '</div><div class="h-d">' + acc + btsH + etatH + '</div></div></section>';
  } else if (disp === 'c') {
    heros = '<section class="heros h-c large"><div class="h-c-g">' + label + nomH + '</div><div class="h-c-m">' + cadre('h1', 'h-ph1 rond', 'Peau et texture de soin, en gros plan', { vite: true, sizes: '(max-width: 700px) 82vw, 34vw' }) + '</div>' +
      '<div class="h-c-d">' + acc + btsH + etatH + cadre('h2', 'h-ph2', 'Texture de crème', { petit: true }) + '</div></section>';
  } else {
    heros = '<section class="heros h-a large"><div class="h-txt">' + label + nomH + acc + btsH + etatH + '</div>' +
      '<div class="h-vis">' + cadre('h1', 'h-ph1', 'Peau et texture de soin, en gros plan', { vite: true, sizes: '(max-width: 980px) 92vw, 42vw' }) + cadre('h2', 'h-ph2 rond', 'Texture de crème', { petit: true }) + '</div></section>';
  }
  var PHRASE = specCils ? 'Un regard se dessine <em>au millimètre,</em> avec patience, et sans rien forcer.'
    : domicile ? 'Le soin vient à vous : pas de route, pas d’attente, <em>et le temps</em> de se poser chez soi.'
    : 'Une belle peau ne se force pas. Elle se nettoie, se nourrit, se repose, <em>et on lui laisse le temps.</em>';
  var SOUS = domicile ? 'Une esthéticienne qui se déplace, c’est un soin complet dans votre salon ou votre chambre : rien à préparer, sinon un peu de calme.'
    : 'Des produits choisis, des gestes appris et répétés, une cabine au calme : un soin réussi, c’est d’abord une heure où l’on ne pense plus à rien.';
  var esprit = '<section class="esprit large sec"><div><p class="lab rv">L’esprit</p>' + titre('p', PHRASE, 'phrase', 0.1) + '<p class="sous rv" style="--d:.3s">' + SOUS + '</p></div>' +
    '<div class="es-ph">' + cadre('esprit1', '', 'Linge plié, prêt pour le soin') + cadre('esprit2', 'arche', 'Flacon de soin dans la lumière', { petit: true }) + '</div></section>';
  var nbSoins = function (f) { return FAM[f].l.length + ' soins'; };
  var index = '<section class="index large sec"><div class="ix-tete"><div><p class="lab rv">La carte en un regard</p>' + titre('h2', NOMBRES[fams.length] + (fams.length > 1 ? ' familles' : ' famille') + ' <em>de soins</em>', '', 0.1) + '</div>' +
    '<p class="rv" style="--d:.2s">' + bt('Toute la carte' + fl, 'carte', 'doux') + '</p></div>' +
    '<div class="ix"><ol class="ix-l">' + fams.map(function (f, i) {
      return '<li class="rv" style="--d:' + (i * 0.08) + 's"><a class="ix-a' + (i === 0 ? ' on' : '') + '" href="#carte" data-page-lien="carte" data-fam="' + f + '"><span class="ix-n t">' + FAM[f].long + '</span><span class="ix-c">' + nbSoins(f) + ', ' + FAM[f].court + '</span>' + cadre('f-' + f, 'ix-mini rond', '', { petit: true }) + '</a></li>';
    }).join('') + '</ol><div class="ix-vis rv" aria-hidden="true">' + fams.map(function (f, i) { return cadre('f-' + f, 'ix-f' + (i === 0 ? ' on' : ''), FAM[f].long, { sizes: '(max-width: 980px) 1px, 44vw' }).replace('class="ph ', 'data-fam="' + f + '" class="ph '); }).join('') +
    '<span class="ix-leg" id="ix-leg">' + FAM[fams[0]].long + '</span></div></div></section>';
  var TYPES = regard ? [['droits', 'Droits', 'des cils qui tombent'], ['clairs', 'Clairs', 'des cils peu visibles'], ['courts', 'Courts', 'ou clairsemés'], ['sourcils', 'Sourcils', 'sans forme nette']]
    : [['seche', 'Sèche', 'elle tiraille'], ['mixte', 'Mixte', 'brille au milieu'], ['grasse', 'Grasse', 'brille partout'], ['sensible', 'Sensible', 'rougit vite']];
  var slotType = function (t) { return (regard ? 'r-' : 'diag-') + t; };
  var dteaser = '<section class="large sec"><div class="dteaser plaque"><div><p class="lab rv">' + (regard ? 'Votre regard' : 'Votre peau') + '</p>' +
    titre('h2', regard ? 'Cils droits, clairs <em>ou courts ?</em>' : 'Sèche, mixte, grasse <em>ou sensible ?</em>', '', 0.1) +
    '<p class="sous rv" style="--d:.2s">Deux questions, et le soin de la carte qui vous irait.</p></div>' +
    '<ul class="dt-l">' + TYPES.map(function (t, i) { return '<li class="rv" style="--d:' + (0.1 + i * 0.1) + 's"><a href="#diagnostic" data-page-lien="diagnostic" data-type="' + t[0] + '">' + cadre(slotType(t[0]), 'rond', '', { petit: true }) + '<b>' + t[1] + '</b><small>' + t[2] + '</small></a></li>'; }).join('') + '</ul></div></section>';
  var infos = domicile
    ? '<dl><dt>Où</dt><dd>' + e(ville) + (communes.length ? ' et ' + e(liste(communes.slice(0, 4))) + (communes.length > 4 ? ', entre autres' : '') : ' et alentour') + '</dd>' +
      '<dt>Quand</dt><dd>' + (HR ? 'selon les horaires de la page ' + PAGES[3][1] : 'sur rendez-vous') + '</dd>' + (tel ? '<dt>Téléphone</dt><dd><a class="lien" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></dd>' : '') + '</dl>'
    : '<dl><dt>Adresse</dt><dd>' + (adresse ? e(adresse) + ', ' + e((F.cp ? F.cp + ' ' : '') + ville) : ici('Ici, votre adresse') + ' ' + e(ville)) + '</dd>' +
      '<dt>Horaires</dt><dd>' + (HR ? '<span data-etat-court></span>' : ici('Ici, vos horaires')) + '</dd>' + (tel ? '<dt>Téléphone</dt><dd><a class="lien" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></dd>' : '') + '</dl>';
  var duo = '<section class="large sec duo">' +
    '<div class="plaque du-cad rv"><div><p class="lab">Bons cadeaux</p><h3 class="t">Offrir <em>une heure pour soi</em></h3><p>Un soin de la carte ou un montant libre, avec un mot de votre main. Le bon se compose ici en un instant.</p><div class="bts">' + bt('Composer un bon' + fl, 'cadeau', 'plein petit') + '</div></div>' + cadre('cadeau', '', 'Paquet cadeau noué d’un ruban', { petit: true }) + '</div>' +
    '<div class="plaque du-info rv" style="--d:.15s"><p class="lab">' + (domicile ? 'À domicile' : 'Venir ' + aLieu) + '</p><h3 class="t">' + (domicile ? 'Je viens <em>chez vous</em>' : 'Au calme, <em>à ' + e(ville) + '</em>') + '</h3>' + infos + '<div class="bts">' + bt(PAGES[3][1] + fl, 'lieu', 'doux petit') + '</div></div>' +
    '</section>' +
    (instaUrl ? '<section class="large"><a class="insta-l rv" href="' + instaUrl + '" target="_blank" rel="noopener">' + cadre('insta', 'rond', '', { petit: true }) + '<span>Suivre ' + (domicile ? 'mon travail' : leLieu) + ' sur Instagram<small>@' + e(insta) + '</small></span></a></section>' : '');
  var galerie = VOS.length >= 4 ? '<section class="large sec"><div class="gal-tete"><div><p class="lab rv">En images</p>' + titre('h2', domicile ? 'Mes soins, <em>en photos</em>' : (estInstitut ? 'L’institut' : 'Le salon') + ' <em>en photos</em>', '', 0.1) + '</div></div>' +
    '<div class="galerie" style="--col:' + Math.min(4, Math.ceil(VOS.length / 2)) + '">' + VOS.map(function (v, i) { return '<figure class="ph vos" style="flex-grow:' + Math.round(v.l / v.h * 100) + ';--fb:' + Math.round(v.l / v.h * 240) + 'px;--d:' + (i % 4 * 0.12).toFixed(2) + 's;aspect-ratio:' + v.l + ' / ' + v.h + '"><img src="' + v.f + '" alt="" loading="lazy" decoding="async"><span class="lum" aria-hidden="true"></span></figure>'; }).join('') + '</div></section>' : '';
  CONTENUS.accueil = heros + esprit + index + dteaser + galerie + duo;

  /* ---------- la carte ---------- */
  var TIT_CARTE = specCils ? 'Le regard, <em>au millimètre</em>' : fams.indexOf('visage') >= 0 && (fams.indexOf('mains') >= 0 || fams.indexOf('corps') >= 0) ? 'Du visage <em>au bout des doigts</em>' : 'Tous les soins, <em>un par un</em>';
  CONTENUS.carte = '<section class="tete-p large"><p class="lab rv">' + e(metierLigne) + ' ' + e(ouLigne) + '</p>' + titre('h1', TIT_CARTE) + '<p class="chapo rv" style="--d:.2s">Choisissez une famille de soins. Les durées sont indicatives : chaque soin s’ajuste à votre peau le jour même.</p></section>' +
    '<section class="carte large"><div class="ct-g"><div class="ct-tabs" role="tablist" aria-label="Familles de soins">' + fams.map(function (f, i) {
      return '<button class="ct-tab" type="button" role="tab" id="t-' + f + '" aria-controls="p-' + f + '" aria-selected="' + (i === 0) + '" data-fam="' + f + '">' + FAM[f].t + '<small>' + FAM[f].l.length + '</small></button>';
    }).join('') + '</div><div class="ct-ph" aria-hidden="true">' + fams.map(function (f, i) { return cadre('f-' + f, 'ct-f' + (i === 0 ? ' on' : ''), FAM[f].long, { sizes: '(max-width: 980px) 92vw, 36vw' }).replace('class="ph ', 'data-fam="' + f + '" class="ph '); }).join('') + '</div></div>' +
    '<div class="ct-d">' + fams.map(function (f, i) {
      return '<div class="ct-p' + (i === 0 ? ' on' : '') + '" role="tabpanel" id="p-' + f + '" aria-labelledby="t-' + f + '"><p class="ct-intro">' + FAM[f].intro + '</p><ul>' + FAM[f].l.map(function (s) {
        return '<li class="so" id="s-' + s.k + '"><h3 class="t">' + s.t + '</h3><div class="so-meta"><span class="so-du">' + s.du + '</span>' + ici('votre tarif') + '</div><p>' + s.d + '</p>' +
          '<a class="so-a lien" href="#rdv" data-page-lien="rdv" data-soin="' + s.k + '">Demander ce soin</a></li>';
      }).join('') + '</ul></div>';
    }).join('') + '<p class="ct-note">Les tarifs, les marques utilisées et les forfaits s’affichent ici, comme vous le souhaitez. Les soins proposés sont des soins de beauté et de bien-être.</p></div></section>';

  /* ---------- le diagnostic ---------- */
  var ENVIES = regard ? [['naturel', 'Naturel', 'juste mieux'], ['intense', 'Intense', 'un vrai regard'], ['libre', 'Sans mascara', 'le matin, plus rien à faire']]
    : [['eclat', 'De l’éclat', 'un teint reposé'], ['apaisement', 'De l’apaisement', 'une peau calme'], ['detente', 'De la détente', 'une heure pour soi']];
  var LEG = regard ? { droits: 'Des cils qui tombent', clairs: 'Des cils clairs', courts: 'Des cils courts', sourcils: 'Des sourcils à redessiner' }
    : { seche: 'Une crème riche', mixte: 'Un gel léger', grasse: 'Un masque à l’argile', sensible: 'Une huile douce' };
  var TXT_T = regard ? { droits: 'Des cils droits ne demandent qu’à être recourbés : ils existent, il faut seulement les montrer.', clairs: 'Des cils clairs gagnent tout de suite à être teintés : le regard se dessine sans maquillage.', courts: 'Des cils courts ou clairsemés peuvent être allongés, cil à cil, de façon naturelle ou plus marquée.', sourcils: 'Des sourcils sans forme nette se redessinent : une ligne qui suit votre visage change tout le regard.' }
    : { seche: 'Une peau sèche manque de confort : elle a besoin de textures riches, et de temps.', mixte: 'Une peau mixte demande de l’équilibre : nettoyer le milieu du visage, hydrater le reste.', grasse: 'Une peau grasse aime être nettoyée en profondeur, sans jamais être agressée.', sensible: 'Une peau sensible veut peu de produits et beaucoup de douceur.' };
  var TXT_E = regard ? { naturel: 'Pour un effet naturel, on reste au plus près de vos cils.', intense: 'Pour un regard intense, on densifie et on allonge.', libre: 'Pour ne plus rien faire le matin, on choisit ce qui tient des semaines.' }
    : { eclat: 'Pour l’éclat : gommer en douceur, puis nourrir.', apaisement: 'Pour apaiser : des gestes lents et des textures fraîches.', detente: 'Pour la détente : on prend le temps, les mains travaillent.' };
  /* Le soin conseillé : une liste par ordre de préférence, on garde le premier qui est à la carte. */
  function conseil(t, v) {
    var c;
    if (regard) {
      c = { droits: ['c-rehauss', 'c-teinture'], clairs: v === 'intense' ? ['c-rehauss', 'c-teinture'] : ['c-teinture', 'c-rehauss'], courts: v === 'naturel' ? ['c-rehauss', 'c-ext'] : ['c-ext', 'c-rehauss'], sourcils: v === 'intense' ? ['c-sourcils', 'c-teinture'] : ['c-sourcils'] }[t];
    } else {
      var V = { seche: { eclat: 'v-eclat', apaisement: 'v-hydra', detente: 'v-modelage' }, mixte: { eclat: 'v-eclat', apaisement: 'v-hydra', detente: 'v-modelage' }, grasse: { eclat: 'v-purif', apaisement: 'v-purif', detente: 'v-modelage' }, sensible: { eclat: 'v-apais', apaisement: 'v-apais', detente: 'v-modelage' } }[t][v];
      c = [V, v === 'detente' ? 'k-modelage' : v === 'eclat' ? 'k-gommage' : 'k-envel', 'v-hydra', 'p-mains'];
    }
    c = c.concat(Object.keys(SOIN));
    for (var i = 0; i < c.length; i++) if (SOIN[c[i]]) return SOIN[c[i]];
    return null;
  }
  CONTENUS.diagnostic = '<section class="tete-p large"><p class="lab rv">' + 'Le soin qui vous va' + '</p>' + titre('h1', 'Deux questions, <em>un soin</em>') +
    '<p class="chapo rv" style="--d:.2s">' + (regard ? 'Dites ce qui vous gêne, puis l’effet que vous aimeriez.' : 'Choisissez ce qui ressemble à votre peau, puis ce dont vous avez envie.') + ' Le soin de la carte qui vous irait s’affiche.</p></section>' +
    '<section class="diag large"><div class="dg-vis rv"><div class="dg-rond">' + cadre('h2', 'dg-f on', 'Texture de soin', { petit: true }).replace('class="ph ', 'data-type="" class="ph ') +
    TYPES.map(function (t) { return cadre(slotType(t[0]), 'dg-f', LEG[t[0]], { sizes: '(max-width: 980px) 78vw, 36vw' }).replace('class="ph ', 'data-type="' + t[0] + '" class="ph '); }).join('') + '</div><p class="dg-leg" id="dg-leg">' + (regard ? 'Votre regard, aujourd’hui' : 'Votre peau, aujourd’hui') + '</p></div>' +
    '<div class="dg-q"><fieldset class="q rv"><legend>' + (regard ? 'Ce qui vous gêne' : 'Votre peau, le plus souvent') + '</legend><div class="dg-ty">' + TYPES.map(function (t) {
      return '<button type="button" class="ch-b dg-t" data-t="' + t[0] + '" aria-pressed="false"><b>' + t[1] + '</b><small>' + t[2] + '</small></button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="q rv" style="--d:.1s"><legend>Ce dont vous avez envie</legend><div class="q-l">' + ENVIES.map(function (v) {
      return '<button type="button" class="ch-b dg-e" data-v="' + v[0] + '" aria-pressed="false">' + v[1] + ' <small>' + v[2] + '</small></button>';
    }).join('') + '</div></fieldset>' +
    '<div class="dg-res plaque rv" style="--d:.2s" id="dg-res" aria-live="polite"><p class="vide">Choisissez une réponse à chaque question : le soin qui vous irait apparaît ici.</p></div>' +
    '<p class="discret">Ce petit questionnaire oriente, il ne remplace pas le regard de l’esthéticienne : le soin est toujours ajusté le jour même.</p></div></section>';

  /* ---------- le lieu, ou à domicile ---------- */
  var TEMPS = [
    ['temps1', 'On commence <em>par parler</em>', 'De votre peau, de ce qui la gêne, de ce que vous aimeriez. Un soin se choisit à deux, jamais au hasard.', 'Mains et crème'],
    ['temps2', 'La peau <em>se prépare</em>', 'Démaquillage, nettoyage, gommage doux : la peau est prête à recevoir le soin.', 'Un sérum déposé du bout des doigts'],
    ['temps3', 'Les mains <em>travaillent</em>', 'Masque, modelage, textures choisies pour vous. Vous n’avez rien à faire, sinon respirer.', 'Un modelage lent'],
    ['temps4', 'Vous repartez <em>sans vous presser</em>', 'Un verre d’eau, deux ou trois conseils pour la maison, et une peau qui garde la douceur du soin.', 'Une peau reposée']];
  var temps = '<section class="temps large sec"><div class="tp-tete"><p class="lab rv">Le temps d’un soin</p>' + titre('h2', 'Une heure, <em>rien que pour vous</em>', '', 0.1) + '</div><div class="tp-l">' +
    TEMPS.map(function (t) { return '<article class="tp">' + cadre(t[0], '', t[3]) + '<div>' + titre('h3', t[1]) + '<p class="rv" style="--d:.2s">' + t[2] + '</p></div></article>'; }).join('') + '</div></section>';
  var horHtml = horaires.length ? '<dl class="hor">' + horaires.map(function (l) {
    var k = l.indexOf(':'), j = k > 0 ? l.slice(0, k) : l, h = k > 0 ? l.slice(k + 1) : '';
    var auj = sansAccent(j).indexOf(JOURS[new Date().getDay()]) >= 0 || (HR && (function () { var t = lireHoraires([l]); return t && t.connus[new Date().getDay()]; })());
    return '<dt' + (auj ? ' class="auj"' : '') + '>' + e(j.trim()) + '</dt><dd' + (auj ? ' class="auj"' : '') + '>' + e(h.trim()) + '</dd>';
  }).join('') + '</dl>' : '<p>' + ici('Ici, vos horaires, jour par jour') + '</p>';
  var cartes = adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse + ', ' + (F.cp || '') + ' ' + ville) : '';
  if (domicile) {
    var cm = communes.length ? [ville].concat(communes.filter(function (c) { return c !== ville; })) : [];
    CONTENUS.lieu = '<section class="tete-p large"><p class="lab rv">' + e(metierLigne) + ' ' + e(ouLigne) + '</p>' + titre('h1', 'Je viens <em>chez vous</em>') +
      '<p class="chapo rv" style="--d:.2s">Autour de ' + e(ville) + ', avec la table de soin, le linge et les produits. Vous n’avez qu’à ouvrir la porte.</p></section>' +
      '<section class="communes large"><p class="lab rv">Les communes</p>' + (cm.length ? '<p class="cm-l rv">' + cm.map(function (c, i) { return '<span class="' + (i === 0 ? 'c1' : '') + '">' + e(c) + '</span>'; }).join(', ') + '.</p>'
        : '<p class="cm-l rv"><span class="c1">' + e(ville) + '</span> <span>et ses environs.</span></p><p class="rv" style="margin-top:18px">' + ici('Ici, la liste des communes où vous vous déplacez') + '</p>') +
      '<div class="rv" style="margin-top:26px">' + etatHtml('') + '</div>' + (HR ? '<div class="rv" style="margin-top:22px;max-width:520px">' + horHtml + '</div>' : '') + '</section>' +
      '<section class="valise large sec"><div class="va-b plaque rv">' + cadre('dom1', '', 'Linge propre plié') + '<h2 class="t">Ce que <em>j’apporte</em></h2><ul>' +
      '<li><b>La table de soin</b>pliante, avec son drap propre</li><li><b>Le linge</b>serviettes et draps, lavés à chaque rendez-vous</li><li><b>Les produits et la cire</b>les mêmes qu’en institut</li><li><b>La lampe</b>pour les sourcils et les cils</li></ul></div>' +
      '<div class="va-b plaque rv" style="--d:.15s">' + cadre('dom2', '', 'Crème et flacon de soin') + '<h2 class="t">Ce que <em>vous préparez</em></h2><ul>' +
      '<li><b>Un coin calme</b>un salon, une chambre : deux mètres autour de la table suffisent</li><li><b>Une prise électrique</b>pour chauffer la cire</li><li><b>C’est tout</b>le reste, je m’en occupe, et je repars en laissant tout propre</li></ul></div></section>' + temps;
  } else {
    CONTENUS.lieu = '<section class="tete-p large"><p class="lab rv">Nous trouver</p>' + titre('h1', adresse ? e(adresse) + ', <em>' + e(ville) + '</em>' : 'Au calme, <em>à ' + e(ville) + '</em>') +
      '<p class="chapo rv" style="--d:.2s">Une cabine au calme, des serviettes chaudes, une lumière douce : le soin commence dès la porte passée.</p></section>' +
      '<section class="lieu large"><div class="li-ph">' + cadre('lieu1', '', 'Cabine de soin à la lumière du jour') + cadre('lieu2', '', 'Table de soin et linge plié', { petit: true }) + cadre('lieu3', '', 'Flacons et pierres', { petit: true }) + '</div>' +
      '<div class="li-info plaque rv">' + (etatHtml('') || '') + '<h2 class="t">Les horaires</h2>' + horHtml +
      '<h2 class="t">L’adresse</h2>' + (adresse ? '<p class="adr">' + e(adresse) + '<br>' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p><p><a class="lien" href="' + cartes + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a></p>' : '<p>' + ici('Ici, votre adresse') + ' ' + e(ville) + '</p>') +
      (tel ? '<h2 class="t">Le téléphone</h2><p class="adr"><a class="lien" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></p>' : '') + '</div></section>' + temps;
  }

  /* ---------- bons cadeaux ---------- */
  var optSoins = '<option value="">Le soin de son choix</option>' + fams.map(function (f) { return '<optgroup label="' + FAM[f].long + '">' + FAM[f].l.map(function (s) { return '<option value="' + s.k + '">' + s.t + '</option>'; }).join('') + '</optgroup>'; }).join('');
  var REMISE = domicile ? [['main', 'Remis en main propre'], ['mail', 'Envoyé par e-mail']] : [['passe', 'Je passe le chercher'], ['mail', 'Envoyé par e-mail']];
  CONTENUS.cadeau = '<section class="tete-p large"><p class="lab rv">' + e(nom) + '</p>' + titre('h1', 'Offrir <em>un moment</em>') +
    '<p class="chapo rv" style="--d:.2s">Un soin ou un montant, un mot de votre main : ' + (domicile ? 'je prépare' : 'on prépare') + ' le bon pour vous.</p></section>' +
    '<section class="bc large"><div class="bc-vis rv"><div class="bc-carte" id="bc-carte"><span class="lum" aria-hidden="true"></span><span class="bc-pied" aria-hidden="true"></span>' +
    '<p class="bc-lab">Bon cadeau</p><p class="bc-nom t">' + e(nom) + '</p><p class="bc-pour">Pour <b id="bc-pour">la personne de votre choix</b></p><p class="bc-quoi t" id="bc-quoi">Le soin de son choix</p>' +
    '<p class="bc-mot" id="bc-mot"></p><p class="bc-de">De la part de <b id="bc-de">vous</b></p>' + cadre('pied', 'bc-tex', '', { petit: true }) + '</div><p class="leg">Le bon est imprimé ou envoyé par e-mail, au nom de ' + e(nom) + '.</p></div>' +
    '<form class="bc-f" id="bc-f" novalidate><div class="ligne"><div class="q"><label for="bc-i-pour">Pour qui ?</label><input id="bc-i-pour" type="text" maxlength="40" autocomplete="off" placeholder="Son prénom"></div>' +
    '<div class="q"><label for="bc-i-de">De la part de</label><input id="bc-i-de" type="text" maxlength="40" autocomplete="given-name" placeholder="Votre prénom"></div></div>' +
    '<div class="q"><label for="bc-i-soin">Ce que vous offrez</label><select id="bc-i-soin">' + optSoins + '</select></div>' +
    '<div class="q"><label for="bc-i-mt">Ou un montant <small>facultatif, à la place du soin</small></label><div class="montant"><input id="bc-i-mt" type="number" min="10" max="1000" step="5" inputmode="numeric" placeholder="50"><span>euros</span></div></div>' +
    '<div class="q"><label for="bc-i-mot">Un mot sur la carte <small>facultatif</small></label><textarea id="bc-i-mot" maxlength="140" rows="2" placeholder="Pour souffler un peu, avec toute mon affection"></textarea></div>' +
    '<fieldset class="q"><legend>Le bon</legend><div class="q-l">' + REMISE.map(function (r, i) { return '<button type="button" class="ch-b bc-r" data-r="' + r[0] + '" aria-pressed="' + (i === 0) + '">' + r[1] + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="env plaque"><p class="lab">Votre demande</p><p class="env-msg" id="bc-msg"></p><div class="bts" id="bc-bts"></div><p class="env-pt">Le message s’ouvre sur votre téléphone, prêt à être envoyé. Le règlement se voit ensuite avec ' + (domicile ? 'moi' : leLieu) + '.</p></div></form></section>';

  /* ---------- rendez-vous ---------- */
  var MOMENTS = ['Le matin', 'Le midi', 'L’après-midi', 'En fin de journée'];
  var jours = [];
  (function () {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    for (var n = 1; n < 21 && jours.length < 8; n++) {
      var x = new Date(d.getTime() + n * 864e5), j = x.getDay();
      if (HR && HR.connus[j] && !HR.sem[j].length) continue;
      if (!HR && j === 0) continue;
      jours.push(x);
    }
  })();
  var FAQ = [['Comment se passe un premier rendez-vous ?', 'On prend quelques minutes pour parler de votre peau, de vos habitudes et de ce que vous attendez. Le soin est ajusté à partir de là, et vous repartez avec des conseils simples pour la maison.']];
  if (fams.indexOf('epilation') >= 0) FAQ.push(['Comment préparer une épilation ?', 'Les poils doivent mesurer quelques millimètres. Évitez le soleil, le gommage et la piscine juste avant et dans les heures qui suivent.']);
  if (fams.indexOf('cils') >= 0 || fams.indexOf('visage') >= 0) FAQ.push(['Faut-il venir démaquillée ?', 'Pour un soin du visage ou des cils, venez plutôt sans maquillage des yeux. Sinon, pas d’inquiétude : tout est retiré en douceur au début du soin.']);
  FAQ.push(['Je suis enceinte, puis-je venir ?', 'Dites-le au moment de prendre rendez-vous : certains soins sont adaptés, d’autres attendront un peu.']);
  FAQ.push(['Et si je dois annuler ?', 'Prévenez dès que possible, par SMS ou par téléphone : la place pourra être proposée à quelqu’un d’autre.']);
  if (domicile) FAQ.push(['Jusqu’où vous déplacez-vous ?', 'À ' + e(ville) + (communes.length ? ', ' + e(liste(communes.slice(0, 6))) : ' et dans les communes voisines') + '. Pour une adresse plus loin, demandez simplement.']);
  var envoi = '<div class="env plaque"><p class="lab">Votre demande</p><p class="env-msg" id="rv-msg"></p><div class="bts" id="rv-bts"></div><p class="env-pt">Le message s’ouvre sur votre téléphone, prêt à être envoyé.</p></div>';
  CONTENUS.rdv = '<section class="tete-p large"><p class="lab rv">' + e(nom) + '</p>' + titre('h1', 'Un soin, <em>un jour</em>') +
    '<p class="chapo rv" style="--d:.2s">Le soin, le jour, le moment de la journée : ' + (domicile ? 'je vous réponds' : 'on vous répond') + ' pour fixer l’heure.</p></section>' +
    '<section class="rdv large"><form class="rv-f" id="rv-f" novalidate><fieldset class="q rv"><legend>Le soin <small>un ou plusieurs</small></legend><div class="rv-so">' + fams.map(function (f) {
      return '<div class="grp"><span>' + FAM[f].long + '</span><div class="q-l">' + FAM[f].l.map(function (s) { return '<button type="button" class="ch-b rv-s" data-s="' + s.k + '" aria-pressed="false">' + s.t + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="q rv"><legend>Le jour</legend><div class="q-l">' + jours.map(function (d, i) { return '<button type="button" class="ch-b rv-j" data-j="' + i + '" aria-pressed="false">' + JC[d.getDay()] + ' ' + d.getDate() + ' ' + MC[d.getMonth()] + '</button>'; }).join('') +
    '<button type="button" class="ch-b rv-j" data-j="-1" aria-pressed="false">Peu importe</button></div></fieldset>' +
    '<fieldset class="q rv"><legend>Le moment</legend><div class="q-l">' + MOMENTS.map(function (m, i) { return '<button type="button" class="ch-b rv-m" data-m="' + i + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="ligne rv">' + (domicile ? '<div class="q"><label for="rv-com">Votre commune</label><input id="rv-com" type="text" maxlength="50" autocomplete="address-level2"></div>' : '') +
    '<div class="q"><label for="rv-pn">Votre prénom</label><input id="rv-pn" type="text" maxlength="40" autocomplete="given-name"></div></div>' +
    '<div class="q rv"><label for="rv-mot">Un mot <small>facultatif : une première visite, une question, une peau qui réagit vite</small></label><textarea id="rv-mot" rows="2" maxlength="300"></textarea></div>' + envoi + '</form>' +
    '<aside class="rv-a rv">' + cadre('rdv', '', 'Flacon de soin sur une pierre', { petit: true }) + '<div class="contact plaque"><p class="lab">' + e(nom) + '</p>' +
    (tel ? '<a class="tel" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '<p>' + ici('Ici, votre numéro') + '</p>') +
    (mail ? '<p><a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    (domicile ? '<p>À domicile, ' + e(ouLigne) + '</p>' : '<p>' + (adresse ? e(adresse) + ', ' : '') + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>') +
    (instaUrl ? '<p><a class="lien" href="' + instaUrl + '" target="_blank" rel="noopener">Instagram @' + e(insta) + '</a></p>' : '') + (etatHtml('') || '') + '</div></aside></section>' +
    '<section class="faq large"><p class="lab rv">Questions fréquentes</p>' + titre('h2', 'Avant <em>de venir</em>') + '<div class="faq-l">' + FAQ.map(function (q) { return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>';

  /* ================= la page entière ================= */
  var PLUS = ['Le soin du mois', 'Les marques utilisées', 'Préparer son épilation', 'La beauté des mariées', 'La carte de fidélité', 'Le journal ' + (domicile ? 'de mes soins' : deLieu)];
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var credits = (F.credits || []).join(', ');
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="apercu"><a href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil" data-page-lien="accueil"><b>' + e(nom) + '</b><small>' + e(metierLigne) + ' ' + e(ouLigne) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' + bt('Rendez-vous', 'rdv', 'plein petit') +
    '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-l">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '" style="--i:' + i + '">' + p[1] + '</a>'; }).join('') + '</div>' +
    '<div class="menu-b">' + (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '') + '<button class="bt doux" type="button" id="menu-f">Fermer</button></div></nav>' +
    '<main id="contenu" tabindex="-1">' + ids.map(function (id) { return '<div class="page" data-page="' + id + '">' + CONTENUS[id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied large"><div class="pied-haut"><p class="pied-nom t mots rv">' + mots(e(nom)) + '</p>' + cadre('pied', '', 'Texture de soin', { petit: true }) + '</div>' +
    '<div class="pied-g"><div class="pied-n"><p>' + e(metierLigne) + ' ' + e(ouLigne) + '</p>' + (adresse && !domicile ? '<p>' + e(adresse) + ', ' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' : '') +
    (tel ? '<p><a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></p>' : '') + (mail ? '<p><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    (instaUrl ? '<p><a href="' + instaUrl + '" target="_blank" rel="noopener">Instagram @' + e(insta) + '</a></p>' : '') + '</div>' +
    '<div class="pied-p"><p class="lab">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-plus"><p class="lab">Votre site peut avoir autant de pages que vous voulez</p><ul>' + PLUS.map(function (t) { return '<li>+ ' + e(t) + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="pied-bas"><p class="cred">' + (credits ? 'Photos : ' + e(credits) + ' (Pexels).' : '') + (illu ? ' Photos d’illustration, à remplacer par les vôtres.' : '') + ' Soins de beauté et de bien-être, sans visée médicale.</p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a>' +
    '<p class="mot-k">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>' +
    '<div class="voile" id="voile" aria-hidden="true"><span class="vg"></span><p class="vt t"></p></div>' );

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function versY(y, vite) { if (lenis) lenis.scrollTo(y, { immediate: !!vite, force: true, duration: 1.3 }); else window.scrollTo(0, y); }
  var tete = $('#tete');

  /* Apparitions au défilement : une seule vigie, et l'élément est oublié une fois vu. */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }) : null;
  function observer() {
    $$('.page.active .rv:not(.vu), .page.active .ph:not(.vu), .pied .rv:not(.vu), .pied .ph:not(.vu)').forEach(function (el) {
      if (el.closest('.heros')) return;
      if (vigie && !calme) vigie.observe(el); else el.classList.add('vu');
    });
  }
  function lancerHeros() {
    if (H.classList.contains('ouverture')) return;
    $$('.page.active .heros .rv, .page.active .heros .ph, .page.active .tete-p .rv').forEach(function (el) { el.classList.add('vu'); });
  }

  /* La lumière qui glisse sur la peau : chaque photo visible reçoit un reflet qui avance avec le défilement.
     Les positions sont mesurées une fois (à l'ouverture d'une page et au redimensionnement), jamais pendant le défilement. */
  var lums = [], vh = window.innerHeight, sy0 = 0;
  function mesurer() {
    vh = window.innerHeight;
    var sy = lenis ? lenis.scroll : window.scrollY;
    lums = $$('.page.active .lum, .pied .lum').map(function (l) {
      var r = l.parentNode.getBoundingClientRect();
      return { el: l, top: r.top + sy, h: r.height, fixe: !!l.closest('.ct-g, .dg-vis, .bc-vis, .rv-a') };
    }).filter(function (o) { return o.h > 0; });
    balayer(sy);
  }
  function balayer(sy) {
    sy0 = sy;
    for (var i = 0; i < lums.length; i++) {
      var o = lums[i], p;
      if (o.fixe) p = Math.abs(((sy / 1500) % 2) - 1);
      else {
        if (o.top > sy + vh + 50 || o.top + o.h < sy - 50) continue;
        p = (sy + vh - o.top) / (vh + o.h);
      }
      o.el.style.transform = 'translate3d(' + ((p * 2 - 1) * 46).toFixed(2) + '%,0,0)';
    }
  }

  /* Défilement : la tête se pose sur un fond dès qu'on descend (une seule écriture, quand l'état change). */
  var colle = false;
  function surDefile(sy) { var c = sy > 30; if (c !== colle) { colle = c; tete.classList.toggle('colle', c); } balayer(sy); }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else {
    var attendu = false;
    window.addEventListener('scroll', function () { if (attendu) return; attendu = true; requestAnimationFrame(function () { attendu = false; surDefile(window.scrollY); }); }, { passive: true });
  }

  /* ---------------- les pages, et la goutte qui s'étale d'une page à l'autre ---------------- */
  var volet = $('#voile'), vg = $('.vg', volet), enCours = false, actuelle = null;
  var apres = null;
  function activer(id, cible) {
    actuelle = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-page-lien]').forEach(function (a) { var on = a.dataset.pageLien === id && !!a.closest('.nav, .menu-l'); a.classList.toggle('ici-page', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = (id === 'accueil' ? '' : PAGES[ids.indexOf(id)][1] + ', ') + nom + ', ' + minus(metierLigne) + ', ' + ville;
    versY(0, true);
    if (lenis) lenis.resize();
    lancerHeros(); observer();
    if (apres) { var f = apres; apres = null; f(); }
    else if (cible) { var el = document.getElementById(cible); if (el) setTimeout(function () { versY(el.getBoundingClientRect().top + (lenis ? lenis.scroll : window.scrollY) - 110); }, 80); }
    setTimeout(mesurer, 60);
  }
  function aller(id, cible, x, y) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    if (id === actuelle) { if (apres) { var f = apres; apres = null; f(); } else versY(0); return; }
    if (calme || enCours) { activer(id, cible); return; }
    enCours = true;
    var w = window.innerWidth, h = window.innerHeight;
    if (x == null) { x = w / 2; y = h / 2; }
    var rayon = Math.sqrt(Math.max(x, w - x) * Math.max(x, w - x) + Math.max(y, h - y) * Math.max(y, h - y));
    vg.style.left = x + 'px'; vg.style.top = y + 'px';
    vg.style.setProperty('--s', (rayon / 50 * 1.08).toFixed(2));
    $('.vt', volet).textContent = PAGES[ids.indexOf(id)][1];
    volet.classList.remove('sort'); void vg.offsetWidth; volet.classList.add('entre');
    setTimeout(function () {
      activer(id, cible);
      var p = $('.page.active'); p.classList.remove('arrive'); void p.offsetWidth; p.classList.add('arrive');
      volet.classList.add('sort'); volet.classList.remove('entre');
      setTimeout(function () { volet.classList.remove('sort'); p.classList.remove('arrive'); enCours = false; }, 1100);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-page-lien]');
    if (!a) return;
    ev.preventDefault();
    fermerMenu();
    var id = a.dataset.pageLien;
    if (a.dataset.fam && id === 'carte') { var fa = a.dataset.fam; apres = function () { ongletCarte(fa); }; }
    if (a.dataset.soin && id === 'rdv') { var so = a.dataset.soin; apres = function () { choisirSoins([so], ''); }; }
    if (a.dataset.type && id === 'diagnostic') { var ty = a.dataset.type; apres = function () { choisirType(ty); }; }
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id, null, ev.clientX || null, ev.clientY || null);
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });
  var tRedim = null;
  window.addEventListener('resize', function () { clearTimeout(tRedim); tRedim = setTimeout(mesurer, 160); });
  window.addEventListener('load', function () { setTimeout(mesurer, 100); });

  /* ---------------- le menu du téléphone ---------------- */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 700); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (!menu.hidden) { fermerMenu(); return; }
    menu.hidden = false; btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    var a = $('a', menu); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 80);
  });
  $('#menu-f').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- l'index de la carte (accueil) ---------------- */
  function montrerIx(f) {
    $$('.ix-a').forEach(function (a) { a.classList.toggle('on', a.dataset.fam === f); });
    $$('.ix-f').forEach(function (x) { x.classList.toggle('on', x.dataset.fam === f); });
    var l = $('#ix-leg'); if (l) l.textContent = FAM[f].long;
  }
  $$('.ix-a').forEach(function (a) { a.addEventListener('mouseenter', function () { montrerIx(a.dataset.fam); }); a.addEventListener('focus', function () { montrerIx(a.dataset.fam); }); });

  /* ---------------- la carte : onglets, la photo se dévoile ---------------- */
  function ongletCarte(f, focus) {
    $$('.ct-tab').forEach(function (b) { var on = b.dataset.fam === f; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    $$('.ct-p').forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + f); });
    $$('.ct-f').forEach(function (x) { x.classList.toggle('on', x.dataset.fam === f); });
    observer(); setTimeout(mesurer, 50);
  }
  $$('.ct-tab').forEach(function (b, i, tous) {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', function () { ongletCarte(b.dataset.fam); });
    b.addEventListener('keydown', function (ev) {
      var k = ev.key, n = tous.length, j = tous.indexOf(b);
      if (k === 'ArrowDown' || k === 'ArrowRight') { ev.preventDefault(); ongletCarte(tous[(j + 1) % n].dataset.fam, true); }
      if (k === 'ArrowUp' || k === 'ArrowLeft') { ev.preventDefault(); ongletCarte(tous[(j - 1 + n) % n].dataset.fam, true); }
    });
  });

  /* ---------------- envoi : SMS ou e-mail préremplis, depuis le téléphone du visiteur ---------------- */
  function boutons(cible, msg, sujet) {
    var h = '';
    if (mobile) h += '<a class="bt plein" href="sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>';
    if (mail) h += '<a class="bt ' + (mobile ? 'doux' : 'plein') + '" href="mailto:' + e(mail) + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(msg) + '">Envoyer par e-mail</a>';
    if (!mobile && !mail) h += fixe ? '<a class="bt plein" href="tel:' + telUrl(fixe) + '">Appeler le ' + telFr(fixe) + '</a>' : ici('Ici, votre numéro ou votre e-mail');
    else if (!mobile && fixe) h += '<a class="bt doux" href="tel:' + telUrl(fixe) + '">Appeler le ' + telFr(fixe) + '</a>';
    cible.innerHTML = h;
  }

  /* ---------------- le diagnostic, qui devient la demande ---------------- */
  var D = { t: null, v: null };
  function choisirType(t) { D.t = t; majDiag(); }
  function majDiag() {
    $$('.dg-t').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === D.t)); });
    $$('.dg-e').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === D.v)); });
    $$('.dg-f').forEach(function (x) { x.classList.toggle('on', x.dataset.type === (D.t || '')); });
    var leg = $('#dg-leg'); if (leg) leg.textContent = D.t ? LEG[D.t] : (regard ? 'Votre regard, aujourd’hui' : 'Votre peau, aujourd’hui');
    var res = $('#dg-res'); if (!res) return;
    if (!D.t || !D.v) {
      res.innerHTML = '<p class="vide">' + (D.t ? 'Et maintenant, ce dont vous avez envie.' : 'Choisissez une réponse à chaque question : le soin qui vous irait apparaît ici.') + '</p>';
      return;
    }
    var s = conseil(D.t, D.v);
    var tN = TYPES.filter(function (x) { return x[0] === D.t; })[0][1].toLowerCase(), vN = ENVIES.filter(function (x) { return x[0] === D.v; })[0][1].toLowerCase();
    var note = regard ? 'cils ' + (D.t === 'sourcils' ? 'et sourcils à redessiner' : tN) + ', envie d’un effet ' + vN : 'peau plutôt ' + tN + ', envie ' + vN.replace(/^de l’/, 'd’').replace(/^de la /, 'de ');
    var msg = 'Bonjour, j’aimerais prendre rendez-vous pour ' + s.a + ' (' + note + '). Quand auriez-vous une place ? (demande préparée sur votre site)';
    res.innerHTML = '<p class="lab">Le soin qui vous irait</p><h2 class="t">' + s.t + '</h2><p>' + TXT_T[D.t] + ' ' + TXT_E[D.v] + '</p>' +
      '<div class="so-meta"><span class="so-du">' + s.du + '</span>' + ici('votre tarif') + '</div><div class="bts" id="dg-bts"></div>' +
      '<p class="env-pt"><a class="lien" href="#rdv" data-page-lien="rdv" id="dg-rdv">Choisir aussi le jour et le moment</a></p>';
    boutons($('#dg-bts'), msg, 'Demande de rendez-vous, ' + s.t);
    $('#dg-rdv').addEventListener('click', function () { apres = function () { choisirSoins([s.k], note); }; }, true);
    res.classList.remove('change'); void res.offsetWidth; res.classList.add('change');
    setTimeout(mesurer, 60);
  }
  $$('.dg-t').forEach(function (b) { b.addEventListener('click', function () { D.t = b.dataset.t; majDiag(); }); });
  $$('.dg-e').forEach(function (b) { b.addEventListener('click', function () { D.v = b.dataset.v; majDiag(); }); });

  /* ---------------- le rendez-vous ---------------- */
  var R = { s: [], j: null, m: null, note: '' };
  function choisirSoins(liste, note) { R.s = liste.slice(); R.note = note || ''; majRdv(); }
  function majRdv() {
    $$('.rv-s').forEach(function (b) { b.setAttribute('aria-pressed', String(R.s.indexOf(b.dataset.s) >= 0)); });
    $$('.rv-j').forEach(function (b) { b.setAttribute('aria-pressed', String(R.j !== null && +b.dataset.j === R.j)); });
    $$('.rv-m').forEach(function (b) { b.setAttribute('aria-pressed', String(R.m !== null && +b.dataset.m === R.m)); });
    var quoi = R.s.length ? liste(R.s.map(function (k) { return SOIN[k].a; })) : 'un soin';
    var jour = R.j === null ? '' : R.j < 0 ? 'Le jour m’importe peu' : 'Plutôt le ' + JOURS[jours[R.j].getDay()] + ' ' + jours[R.j].getDate() + ' ' + MOIS[jours[R.j].getMonth()];
    var mom = R.m === null ? '' : (jour ? ', ' + minus(MOMENTS[R.m]) : MOMENTS[R.m] + ' de préférence');
    var com = $('#rv-com') ? $('#rv-com').value.trim() : '', pn = $('#rv-pn').value.trim(), mot = $('#rv-mot').value.trim();
    var msg = 'Bonjour, je souhaite prendre rendez-vous pour ' + quoi + (R.note ? ' (' + R.note + ')' : '') + '.' + (jour || mom ? ' ' + jour + mom + '.' : '') +
      (com ? ' Je suis à ' + com + '.' : '') + (mot ? ' ' + mot : '') + (pn ? ' ' + pn : '') + ' (demande préparée sur votre site)';
    $('#rv-msg').textContent = msg;
    boutons($('#rv-bts'), msg, 'Demande de rendez-vous' + (pn ? ', ' + pn : ''));
  }
  $$('.rv-s').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.s, i = R.s.indexOf(k); if (i >= 0) R.s.splice(i, 1); else R.s.push(k); majRdv(); }); });
  $$('.rv-j').forEach(function (b) { b.addEventListener('click', function () { R.j = +b.dataset.j; majRdv(); }); });
  $$('.rv-m').forEach(function (b) { b.addEventListener('click', function () { R.m = +b.dataset.m; majRdv(); }); });
  $$('#rv-com, #rv-pn, #rv-mot').forEach(function (x) { x.addEventListener('input', majRdv); });
  $('#rv-f').addEventListener('submit', function (ev) { ev.preventDefault(); });
  majRdv();

  /* ---------------- le bon cadeau ---------------- */
  var B = { r: REMISE[0][0] };
  var bcT = null;
  function majBon(champ) {
    var pour = $('#bc-i-pour').value.trim(), de = $('#bc-i-de').value.trim(), k = $('#bc-i-soin').value, mt = parseInt($('#bc-i-mt').value, 10), mot = $('#bc-i-mot').value.trim();
    var quoi = mt > 0 ? 'Un bon de ' + mt + ' euros' : k && SOIN[k] ? SOIN[k].t : 'Le soin de son choix';
    var M = { 'bc-pour': pour || 'la personne de votre choix', 'bc-de': de || 'vous', 'bc-quoi': quoi, 'bc-mot': mot ? '« ' + mot + ' »' : '' };
    Object.keys(M).forEach(function (id) {
      var el = $('#' + id); if (el.textContent === M[id]) return;
      el.textContent = M[id];
      if (!calme) { el.classList.remove('maj'); void el.offsetWidth; el.classList.add('maj'); }
    });
    $$('.bc-r').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === B.r)); });
    var offre = mt > 0 ? 'un bon cadeau de ' + mt + ' euros' : k && SOIN[k] ? 'un bon cadeau pour ' + SOIN[k].a : 'un bon cadeau, pour le soin de son choix';
    var remise = { passe: 'Je passe le chercher ' + aLieu + '.', main: 'Pouvez-vous me le remettre en main propre ?', mail: 'Pouvez-vous me l’envoyer par e-mail ?' }[B.r];
    var msg = 'Bonjour, je voudrais offrir ' + offre + (pour ? ' à ' + pour : '') + '.' + (mot ? ' Le mot sur la carte : « ' + mot + ' ».' : '') + ' ' + remise +
      ' Comment se passe le règlement ?' + (de ? ' ' + de : '') + ' (demande préparée sur votre site)';
    $('#bc-msg').textContent = msg;
    boutons($('#bc-bts'), msg, 'Bon cadeau' + (pour ? ' pour ' + pour : ''));
    if (champ && !calme) { var c = $('#bc-carte .lum'); clearTimeout(bcT); c.style.transition = 'transform 1.6s cubic-bezier(.3,.6,.2,1)'; c.style.transform = 'translate3d(46%,0,0)'; bcT = setTimeout(function () { c.style.transition = 'none'; c.style.transform = 'translate3d(-46%,0,0)'; }, 1700); }
  }
  $$('#bc-i-pour, #bc-i-de, #bc-i-mot, #bc-i-mt').forEach(function (x) { x.addEventListener('input', function () { majBon(true); }); });
  $('#bc-i-soin').addEventListener('change', function () { if (this.value) $('#bc-i-mt').value = ''; majBon(true); });
  $('#bc-i-mt').addEventListener('input', function () { if (this.value) $('#bc-i-soin').value = ''; });
  $$('.bc-r').forEach(function (b) { b.addEventListener('click', function () { B.r = b.dataset.r; majBon(false); }); });
  $('#bc-f').addEventListener('submit', function (ev) { ev.preventDefault(); });
  majBon(false);

  /* ---------------- l'état « ouvert maintenant », recalculé chaque minute ---------------- */
  function majEtat() {
    var x = etat(); if (!x) return;
    $$('[data-etat]').forEach(function (p) { p.textContent = x.txt; p.classList.toggle('ouvert', x.ouvert); });
    $$('[data-etat-court]').forEach(function (p) { p.textContent = x.txt; });
  }
  majEtat(); setInterval(majEtat, 60000);

  /* ---------------- l'ouverture (07/12, remplace le volet Bonjour) : la goutte de sérum ----------------
     Le chargement : une goutte se forme au milieu de la page, grossit, son bord respire comme un liquide ; dedans, la photo
     de l'accueil, d'abord laiteuse et floue, s'éclaircit à mesure que la page se prépare (la crème qui pénètre, le geste de
     toutes les photos du site). Le nom apparaît dessous, mot à mot, net après un flou. Quand les polices et la photo sont
     prêtes (1,2 s au moins, 2,5 s au plus), la goutte s'étale jusqu'au cadre exact de la photo de l'accueil (rond, bande ou
     grande photo selon la disposition), chaque mot glisse à sa place dans le titre et la page apparaît autour : rien ne
     saute. Si la photo est hors de l'écran (téléphone), la goutte y descend.
     ?ouverture=x fige le chargement (0 à 1, pour les captures) ; window.OUVERTURE.debut marque le départ de la transition. */
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  function e3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function e4(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function sortie(t) { return 1 - Math.pow(1 - t, 3); }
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
    var T_MIN = 1250, T_MAX = 2500, T_TR = 1150;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    if (lenis) lenis.stop();
    var heros = $('.page.active .heros'), h1 = $('.nom', heros);
    var cible = $('.h-ph1', heros), cibleImg = cible && $('img', cible);
    var ouv = document.createElement('div');
    ouv.className = 'ouv'; ouv.id = 'ouv'; ouv.setAttribute('aria-hidden', 'true');
    ouv.innerHTML = '<div class="ouv-fond"></div><div class="ouv-ph"><img alt=""><span class="ouv-lait"></span><span class="ouv-lustre"></span></div><p class="t ouv-nom"></p>';
    document.body.appendChild(ouv);
    var fond = $('.ouv-fond', ouv), nomEl = $('.ouv-nom', ouv), vol = $('.ouv-ph', ouv), volImg = $('img', vol), lait = $('.ouv-lait', vol), lustre = $('.ouv-lustre', vol);
    if (cibleImg) { volImg.src = cibleImg.currentSrc || cibleImg.getAttribute('src'); volImg.style.objectPosition = getComputedStyle(cibleImg).objectPosition; }
    else vol.style.display = 'none';
    var mots = [], boites = [], A = [], B = [], D = null, C = null, CI = null, CR = 0, posee = true;
    var pret = false, aff = 0, construit = false, nomH = 80, t0 = performance.now(), dessus = false, cote = '';
    function construire() {
      if (construit) return; construit = true;
      var cs = getComputedStyle(h1);
      nomEl.style.fontSize = cs.fontSize; nomEl.style.lineHeight = cs.lineHeight; nomEl.style.letterSpacing = cs.letterSpacing;
      var lignes = [], haut = null;
      $$('.m', h1).forEach(function (c) { var r = c.getBoundingClientRect(); if (haut === null || Math.abs(r.top - haut) > 4) { lignes.push([]); haut = r.top; } lignes[lignes.length - 1].push(c); });
      nomEl.innerHTML = lignes.map(function (l) { return '<span class="ln">' + l.map(function (c) { return '<span class="m"><span>' + c.firstElementChild.innerHTML + '</span></span>'; }).join(' ') + '</span>'; }).join('');
      boites = $$('.m', nomEl); mots = $$('.m > span', nomEl);
      // le nom au-dessus de la goutte si, dans l'accueil, le titre est au-dessus de la photo (les deux ne se croisent pas)
      var rb = h1.getBoundingClientRect(), rc = cible && cible.getBoundingClientRect();
      dessus = !!rc && rb.top + rb.height / 2 < rc.top + rc.height / 2;
      // côte à côte (ordinateur) : le nom à gauche ou à droite de la goutte, comme dans l'accueil
      cote = !!rc && innerWidth > 900 && (rb.right <= rc.left + 30 || rb.left >= rc.right - 30) ? (rb.left < rc.left ? 'g' : 'd') : '';
      placer();
    }
    function placer() {
      var vw = innerWidth, vh = innerHeight;
      nomEl.style.width = vw + 'px';
      nomH = construit ? nomEl.offsetHeight : Math.min(100, vh * .12);
      var d = Math.round(Math.min(vw * .62, vh * .42, 440)), g = Math.round(Math.max(24, vh * .045));
      if (cote) {
        nomEl.style.width = 'auto'; nomEl.style.textAlign = 'left';
        $$('.ln', nomEl).forEach(function (l) { l.style.textAlign = 'left'; });
        var nw = nomEl.offsetWidth, gx = Math.round(Math.max(40, vw * .04)), x0 = Math.round((vw - (nw + gx + d)) / 2);
        D = { x: cote === 'g' ? x0 + nw + gx : x0, y: Math.round((vh - d) / 2), w: d, h: d };
        nomEl.style.left = (cote === 'g' ? x0 : x0 + d + gx) + 'px'; nomEl.style.top = Math.round((vh - nomH) / 2) + 'px';
        return;
      }
      var haut = Math.round((vh - (d + g + nomH)) / 2);
      D = { x: (vw - d) / 2, y: dessus ? haut + nomH + g : haut, w: d, h: d };
      nomEl.style.top = (dessus ? haut : haut + d + g) + 'px';
    }
    function boite(el, b) { el.style.left = b.x.toFixed(1) + 'px'; el.style.top = b.y.toFixed(1) + 'px'; el.style.width = b.w.toFixed(1) + 'px'; el.style.height = b.h.toFixed(1) + 'px'; }
    // le bord de la goutte qui respire (amplitude a en %, de 0 à 4)
    function bord(t, a) {
      var s = function (f, ph) { return (50 + a * Math.sin(t / 1000 * f + ph)).toFixed(2) + '%'; };
      return s(2.1, 0) + ' ' + s(1.7, 1.3) + ' ' + s(2.4, 2.1) + ' ' + s(1.9, 4) + ' / ' + s(1.8, .7) + ' ' + s(2.3, 2.6) + ' ' + s(1.6, 3.4) + ' ' + s(2.2, 5.1);
    }
    // une image du chargement (p de 0 à 1, t en ms pour le bord)
    function charge(p, t) {
      var c = pret ? p : Math.min(p, .86);
      aff = fige != null ? c : aff + (c - aff) * .14;
      var g = e3(borne(aff, 0, 1)), s = .14 + .86 * sortie(borne(aff / .75, 0, 1));
      var w = D.w * s; boite(vol, { x: D.x + (D.w - w) / 2, y: D.y + (D.h - w) / 2, w: w, h: w });
      vol.style.borderRadius = bord(t, 3.2 * (1 - .85 * sortie(borne(aff, 0, 1))));
      volImg.style.filter = 'blur(' + (18 * (1 - g)).toFixed(2) + 'px) saturate(' + (.7 + .3 * g).toFixed(3) + ')';
      volImg.style.transform = 'scale(' + (1.22 - .14 * g).toFixed(4) + ')';
      lait.style.opacity = (.6 * (1 - g)).toFixed(3);
      if (!construit) return;
      var n = mots.length;
      mots.forEach(function (sp, i) {
        var u = sortie(borne((p - .2 - i / Math.max(1, n) * .35) / .45, 0, 1));
        sp.style.opacity = u.toFixed(3); sp.style.filter = 'blur(' + (10 * (1 - u)).toFixed(2) + 'px)'; sp.style.transform = 'translate3d(0,' + (.28 * (1 - u)).toFixed(3) + 'em,0)';
      });
    }
    function revelerAutour() {
      $$('.m > span', h1).forEach(function (x) { x.style.transition = 'none'; }); h1.classList.add('vu');
      if (cible) { [cible, cibleImg].forEach(function (x) { x.style.transition = 'none'; }); cible.classList.add('vu', 'ouv-net'); cible.style.visibility = 'hidden'; }
      $$('.page.active .heros .rv, .page.active .heros .ph').forEach(function (el) { if (el !== h1) el.classList.add('vu'); });
    }
    var R0 = 0, tR = 0;
    function mesurerTransition(t) {
      mots.forEach(function (sp) { sp.style.opacity = 1; sp.style.filter = 'none'; sp.style.transform = 'none'; });
      A = boites.map(function (b) { return b.getBoundingClientRect(); });
      B = $$('.m', h1).map(function (b) { return b.getBoundingClientRect(); });
      tR = t; R0 = D.w / 2;
      if (cible) {
        var r = cible.getBoundingClientRect(), ri = cibleImg.getBoundingClientRect(), br = getComputedStyle(cible).borderTopLeftRadius;
        C = { x: r.left, y: r.top, w: r.width, h: r.height };
        CI = { x: ri.left - r.left, y: ri.top - r.top, w: ri.width, h: ri.height };
        CR = /%/.test(br) ? parseFloat(br) / 100 * Math.min(r.width, r.height) : parseFloat(br) || 0;
        CR = Math.min(CR, Math.min(r.width, r.height) / 2);
        posee = r.width > 0 && r.top < innerHeight - 90;
      }
    }
    function transition(k) {
      boites.forEach(function (b, i) {
        var u = e4(borne((k - .06 - i * .015) / .8, 0, 1));
        b.style.transform = 'translate3d(' + ((B[i].left - A[i].left) * u).toFixed(2) + 'px,' + ((B[i].top - A[i].top) * u).toFixed(2) + 'px,0)';
      });
      if (cible) {
        var u = e4(borne(k / .9, 0, 1));
        lustre.style.opacity = (1 - sortie(borne(k / .5, 0, 1))).toFixed(3);
        if (posee) {
          var b = { x: D.x + (C.x - D.x) * u, y: D.y + (C.y - D.y) * u, w: D.w + (C.w - D.w) * u, h: D.h + (C.h - D.h) * u };
          boite(vol, b);
          vol.style.borderRadius = (R0 + (CR - R0) * u).toFixed(1) + 'px';
          var s0 = Math.max(D.w / CI.w, D.h / CI.h) * 1.08, I0 = { x: (D.w - CI.w * s0) / 2, y: (D.h - CI.h * s0) / 2, w: CI.w * s0, h: CI.h * s0 };
          volImg.style.transform = 'none'; volImg.style.filter = 'none';
          boite(volImg, { x: I0.x + (CI.x - I0.x) * u, y: I0.y + (CI.y - I0.y) * u, w: I0.w + (CI.w - I0.w) * u, h: I0.h + (CI.h - I0.h) * u });
          vol.style.boxShadow = '0 40px 80px -40px rgba(var(--ombre),' + (.45 * (1 - u)).toFixed(3) + ')';
        } else {
          vol.style.borderRadius = '50%';
          vol.style.transform = 'translate3d(0,' + ((innerHeight - D.y + 30) * u).toFixed(1) + 'px,0)';
        }
      }
      fond.style.opacity = (1 - e3(borne((k - .25) / .6, 0, 1))).toFixed(3);
    }
    function finir() {
      if (cible) { cible.style.visibility = ''; requestAnimationFrame(function () { requestAnimationFrame(function () { [cible, cibleImg].forEach(function (x) { x.style.transition = ''; }); cible.classList.remove('ouv-net'); }); }); }
      H.classList.remove('ouverture'); ouv.parentNode.removeChild(ouv);
      requestAnimationFrame(function () { requestAnimationFrame(function () { $$('.m > span', h1).forEach(function (x) { x.style.transition = ''; }); }); });
      if (lenis) lenis.start();
      mesurer();
    }
    var ELS = [h1, $('em', h1)];
    polices(ELS).then(construire);
    setTimeout(construire, 900);
    placer(); charge(0, 0);
    attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { pret = true; });
    if (fige != null) {
      attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { setTimeout(function () { construire(); placer(); pret = true; charge(fige, fige * T_MIN); }, 150); });
      return;
    }
    var tOuv = null;
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        charge(borne(t / T_MIN, 0, 1), t);
        if ((pret && t >= T_MIN && construit && aff > .97) || t >= T_MAX) {
          construire(); revelerAutour(); mesurerTransition(t); tOuv = now; window.OUVERTURE = { debut: tOuv };
          vol.style.borderRadius = (D.w / 2) + 'px';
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
  activer(ids.indexOf(depart) >= 0 ? depart : 'accueil', null);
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
