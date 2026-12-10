/* Famille « esthétique », DA « Le magazine » (Kazura, 09/12/2026).
   Le site d'une esthéticienne comme l'édition luxe d'un magazine beauté : une couverture par rubrique, une didone très
   haute et serrée en nom de titre, des légendes et des folios, noir profond, blanc et une couleur de saison.
   La page est entièrement écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique, sans module :
   la page s'ouvre aussi depuis le disque. Le réglage « réduire les animations » du système n'est jamais lu : ?calme=1 calme tout. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement, B = document.body;
  var QS = location.search;
  var calme = H.classList.contains('calme');
  var fixe = H.classList.contains('fixe');
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function sansAccent(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var nom = F.nom || 'Votre institut', ville = F.ville || '', metier = F.metier || 'Esthéticienne';
  var prenom = F.prenom || '', domicile = !!F.domicile, communes = F.communes || [];
  var estInstitut = /institut/i.test(metier);
  var tel = F.mobile || F.fixe || '', telBrut = tel.replace(/[^\d+]/g, '');
  var mail = F.mail || '';
  var adresse = F.adresse || '';
  var horaires = (F.horaires || []).filter(Boolean);
  var PH = F.ph || {}, VOS = F.vos || [];
  var disp = F.disp || (H.classList.contains('disp-b') ? 'b' : H.classList.contains('disp-c') ? 'c' : 'a');
  var metierBas = metier.charAt(0).toLowerCase() + metier.slice(1);
  var ouLigne = domicile ? (/domicile/i.test(metier) ? 'autour de ' : 'à domicile, autour de ') + ville : 'à ' + ville;
  var lieuMot = domicile ? 'À domicile' : estInstitut ? 'L’institut' : 'Le salon';
  var chezMot = domicile ? 'chez vous' : estInstitut ? 'à l’institut' : 'au salon';
  var elle = F.sexe === 'M' ? 'il' : 'elle';

  /* ================= la carte des soins ================= */
  var FAM = {
    visage: { t: 'Visage', titre: 'Le visage', court: 'nettoyer, nourrir, détendre', intro: 'Un nettoyage en profondeur, un gommage adapté, un masque, et un modelage qui détend les traits. Chaque soin commence par un regard sur votre peau.', l: [
      { k: 'v-eclat', t: 'Soin éclat', d: 'Pour une peau terne ou fatiguée : nettoyage, gommage doux, masque et modelage. Le teint paraît reposé en sortant.', du: 'environ 45 min', a: 'un soin éclat' },
      { k: 'v-hydra', t: 'Soin hydratant', d: 'Pour les peaux sèches qui tiraillent : des textures riches, un masque crème, un modelage lent. La peau redevient souple.', du: 'environ 1 h', a: 'un soin hydratant' },
      { k: 'v-purif', t: 'Soin purifiant', d: 'Pour les peaux mixtes à grasses : nettoyage profond, vapeur, extraction douce des points noirs, masque à l’argile.', du: 'environ 1 h', a: 'un soin purifiant' },
      { k: 'v-apais', t: 'Soin apaisant', d: 'Pour les peaux sensibles ou réactives : peu de produits, des textures douces, des gestes enveloppants.', du: 'environ 50 min', a: 'un soin apaisant' },
      { k: 'v-modelage', t: 'Modelage du visage', d: 'Des gestes lents sur le visage, la nuque et le cuir chevelu, pour relâcher les traits et souffler.', du: 'environ 30 min', a: 'un modelage du visage' }] },
    cils: { t: 'Regard', titre: 'Le regard', court: 'forme, couleur, courbe', intro: 'Le regard se travaille au millimètre : une forme qui vous ressemble, une couleur naturelle, une courbe qui tient.', l: [
      { k: 'c-sourcils', t: 'Restructuration des sourcils', d: 'On dessine ensemble la forme qui va à votre visage, puis on épile à la pince et à la cire.', du: 'environ 20 min', a: 'une restructuration des sourcils' },
      { k: 'c-teinture', t: 'Teinture des cils ou des sourcils', d: 'Une couleur qui densifie le regard, sans mascara.', du: 'environ 20 min', a: 'une teinture des cils ou des sourcils' },
      { k: 'c-rehauss', t: 'Rehaussement de cils', d: 'Vos cils naturels sont recourbés et teintés : le regard s’ouvre pour plusieurs semaines.', du: 'environ 1 h', a: 'un rehaussement de cils' },
      { k: 'c-ext', t: 'Extensions de cils', d: 'Une pose cil à cil, effet naturel ou plus intense, selon vos envies.', du: 'environ 2 h', a: 'une pose d’extensions de cils' },
      { k: 'c-rempl', t: 'Remplissage des extensions', d: 'Toutes les trois semaines environ, pour garder un regard fourni.', du: 'environ 1 h', a: 'un remplissage des extensions' }] },
    epilation: { t: 'Épilation', titre: 'La peau nette', court: 'à la cire tiède ou chaude', intro: 'À la cire, tiède ou chaude selon la zone et votre peau. Des gestes rapides et sûrs, et un soin apaisant pour finir.', l: [
      { k: 'e-visage', t: 'Sourcils, lèvre ou menton', d: 'Une zone du visage, nette et précise.', du: 'environ 10 min', a: 'une épilation du visage' },
      { k: 'e-aisselles', t: 'Aisselles', d: 'À la cire tiède ou chaude, selon votre peau.', du: 'environ 10 min', a: 'une épilation des aisselles' },
      { k: 'e-maillot', t: 'Maillot', d: 'Simple, échancré ou intégral : on en parle simplement, en toute discrétion.', du: '15 à 30 min', a: 'une épilation du maillot' },
      { k: 'e-demi', t: 'Demi-jambes', d: 'Jusqu’au genou, ou les cuisses seules.', du: 'environ 20 min', a: 'une épilation des demi-jambes' },
      { k: 'e-jambes', t: 'Jambes entières', d: 'Des chevilles au haut des cuisses.', du: 'environ 40 min', a: 'une épilation des jambes entières' },
      { k: 'e-bras', t: 'Bras', d: 'Les avant-bras ou les bras entiers.', du: 'environ 20 min', a: 'une épilation des bras' }] },
    maquillage: { t: 'Maquillage', titre: 'Le maquillage', court: 'jour, soirée, mariée', intro: 'Un maquillage qui vous ressemble, pour une soirée, une photo, un mariage, ou pour apprendre les bons gestes.', l: [
      { k: 'm-jour', t: 'Maquillage jour ou soirée', d: 'Un teint lumineux, un regard travaillé, une bouche nette, qui tient toute la soirée.', du: 'environ 45 min', a: 'un maquillage' },
      { k: 'm-mariee', t: 'Maquillage de mariée', d: 'Avec un essai avant le jour J, pour choisir ensemble et être sereine.', du: 'essai, puis le jour J', a: 'un maquillage de mariée' },
      { k: 'm-cours', t: 'Cours d’automaquillage', d: 'Les gestes et les produits qui vous vont, pour vous maquiller seule chez vous.', du: 'environ 1 h', a: 'un cours d’automaquillage' }] },
    corps: { t: 'Corps', titre: 'Le corps', court: 'gommer, envelopper, détendre', intro: 'Gommer, nourrir, détendre : des soins du corps qui laissent la peau douce et l’esprit léger.', l: [
      { k: 'k-gommage', t: 'Gommage du corps', d: 'Un grain fin retire les peaux mortes, puis une huile nourrit : la peau est lisse et douce.', du: 'environ 30 min', a: 'un gommage du corps' },
      { k: 'k-envel', t: 'Enveloppement', d: 'Un masque crème ou argile sur tout le corps, et un temps de pause au chaud.', du: 'environ 45 min', a: 'un enveloppement' },
      { k: 'k-dos', t: 'Soin du dos', d: 'Nettoyage, gommage et masque sur la zone qu’on ne soigne jamais soi-même.', du: 'environ 45 min', a: 'un soin du dos' },
      { k: 'k-modelage', t: 'Modelage relaxant', d: 'Des gestes lents et enveloppants à l’huile tiède, pour relâcher les tensions.', du: 'environ 1 h', a: 'un modelage relaxant' }] },
    mains: { t: 'Ongles', titre: 'Les mains', court: 'ongles nets, pieds doux', intro: 'Des ongles nets, des cuticules soignées, une peau adoucie. Le soin des pieds proposé ici est esthétique.', l: [
      { k: 'p-mains', t: 'Beauté des mains', d: 'Limage, cuticules, gommage, crème, et un vernis si vous le souhaitez.', du: 'environ 45 min', a: 'une beauté des mains' },
      { k: 'p-semi', t: 'Vernis semi-permanent', d: 'Un vernis qui sèche sous lampe et garde son brillant deux à trois semaines.', du: 'environ 45 min', a: 'un vernis semi-permanent' },
      { k: 'p-pieds', t: 'Beauté des pieds', d: 'Bain, limage, cuticules, râpe douce et crème : des pieds prêts pour les sandales.', du: 'environ 1 h', a: 'une beauté des pieds' }] }
  };
  var ORDRE_FAM = ['visage', 'cils', 'epilation', 'maquillage', 'corps', 'mains'];
  var fams = (F.prestations || []).filter(function (k) { return FAM[k]; });
  if (!fams.length) fams = domicile ? ['visage', 'epilation', 'cils', 'mains', 'maquillage'] : ['visage', 'epilation', 'cils', 'corps', 'mains'];
  var specCils = /cils|sourcils|regard/i.test(metier), specOngles = /ongl|manucur|prothésiste/i.test(metier);
  if (specCils && fams.indexOf('cils') < 0) fams.unshift('cils');
  if (specOngles && fams.indexOf('mains') < 0) fams.unshift('mains');
  fams = ORDRE_FAM.filter(function (k) { return fams.indexOf(k) >= 0; });
  if (specOngles) fams = ['mains'].concat(fams.filter(function (k) { return k !== 'mains'; }));
  if (specCils) fams = ['cils'].concat(fams.filter(function (k) { return k !== 'cils'; }));
  var SOIN = {}, nbSoins = 0;
  fams.forEach(function (f) { FAM[f].l.forEach(function (s) { s.fam = f; SOIN[s.k] = s; nbSoins++; }); });

  /* ================= la date, la saison, l'édition ================= */
  var NOW = new Date(), MOIS_I = NOW.getMonth();
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var saison = MOIS_I === 11 || MOIS_I < 2 ? 'hiver' : MOIS_I < 5 ? 'printemps' : MOIS_I < 8 ? 'été' : 'automne';
  var edition = 'Édition ' + (saison === 'printemps' ? 'de printemps' : 'd’' + saison) + ' ' + NOW.getFullYear();
  var moisAnnee = MOIS[MOIS_I] + ' ' + NOW.getFullYear();
  /* le soin du mois : celui que la saison appelle, parmi les soins de la carte */
  var MOIS_SOINS = { hiver: ['v-hydra', 'v-apais', 'k-envel', 'c-rehauss', 'p-mains', 'm-jour'], printemps: ['v-eclat', 'e-jambes', 'c-rehauss', 'k-gommage', 'p-semi', 'm-mariee'],
    'été': ['p-pieds', 'e-maillot', 'c-ext', 'k-gommage', 'p-semi', 'm-jour'], automne: ['v-eclat', 'v-purif', 'k-modelage', 'c-teinture', 'p-mains', 'm-cours'] };
  var DU_MOIS = { hiver: 'La peau tiraille au froid : on la nourrit, on la protège, et elle retrouve son confort.', printemps: 'Le printemps rallume le teint : on gomme l’hiver, on réveille l’éclat.',
    'été': 'Les beaux jours se préparent : une peau nette, des pieds doux, un regard qui tient au soleil.', automne: 'La rentrée de la peau : on efface l’été, on resserre les pores, on retrouve l’éclat.' };
  var soinMois = MOIS_SOINS[saison].map(function (k) { return SOIN[k]; }).filter(Boolean)[0] || SOIN[FAM[fams[0]].l[0].k];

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
    var jeu = AUX_VOS[slot] || opt.petit ? '' : ' srcset="../_commun/photos/' + PH[slot] + '-800.webp 800w, ../_commun/photos/' + PH[slot] + '.webp 1600w" sizes="' + (opt.sizes || '(max-width: 700px) 100vw, 50vw') + '"';
    return '<img src="' + s + '"' + jeu + ' alt="' + e(alt || '') + '"' + (opt.vite ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });
  function legende(slot, txt) { return '<figcaption class="leg">' + (AUX_VOS[slot] ? e(nom) + (ville ? '<i>, ' + e(ville) + '</i>' : '') : e(txt) + '<i>, photo d’illustration</i>') + '</figcaption>'; }

  /* ================= horaires : ouvert maintenant, calculé ================= */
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
  function etatTxt() {
    var x = etat(); if (x) return x;
    if (domicile) return { ouvert: false, txt: 'Sur rendez-vous, à ' + ville + (communes.length ? ' et alentour' : ' et autour') };
    return { ouvert: false, txt: 'Sur rendez-vous, à ' + ville };
  }

  /* ================= liens de contact ================= */
  function maj(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function sal(t) { return prenom ? prenom + ', ' + t : maj(t); }
  function lienSms(corps) { return telBrut ? 'sms:' + telBrut + '?body=' + encodeURIComponent(corps) : ''; }
  function lienMail(sujet, corps) { return mail ? 'mailto:' + mail + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps) : ''; }
  var telLien = telBrut ? 'href="tel:' + telBrut + '"' : 'href="#rdv" data-p="rdv"';
  var insta = F.instagram ? (/^https?:/.test(F.instagram) ? F.instagram : 'https://www.instagram.com/' + String(F.instagram).replace(/^@/, '') + '/') : '';
  var instaNom = F.instagram ? '@' + String(F.instagram).replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/\/$/, '') : '';

  /* ================= le nom de titre (didone très haute, tracée en SVG) ================= */
  function couper(t, n) {
    var w = t.split(/\s+/);
    if (t.length <= n || w.length < 2) return [t];
    function meilleur(k) {
      if (k === 2) {
        var best = null;
        for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (!best || m < best.m) best = { m: m, l: [a, b] }; }
        return best;
      }
      var b3 = null;
      for (var i3 = 1; i3 < w.length - 1; i3++) for (var j3 = i3 + 1; j3 < w.length; j3++) {
        var l = [w.slice(0, i3).join(' '), w.slice(i3, j3).join(' '), w.slice(j3).join(' ')], m3 = Math.max(l[0].length, l[1].length, l[2].length);
        if (!b3 || m3 < b3.m) b3 = { m: m3, l: l };
      }
      return b3;
    }
    var deux = meilleur(2);
    if (deux.m > n * 1.25 && w.length >= 3) return meilleur(3).l;
    return deux.l;
  }
  function mast(txt, cls, n) {
    txt = String(txt).replace(/'/g, '’');
    var lignes = couper(txt, n || 13);
    return '<div class="mast ' + (cls || '') + '" data-mast data-l="' + lignes.length + '"><span class="lisible">' + e(txt) + '</span>' + lignes.map(function (l) {
      return '<svg class="ml" aria-hidden="true" preserveAspectRatio="none" focusable="false"><text x="0" y="0">' + e(l) + '</text></svg>';
    }).join('') + '</div>';
  }
  /* cale chaque nom de titre sur sa largeur : même échelle pour toutes ses lignes, étiré en hauteur (--etire) */
  function caler(racine) {
    $$('[data-mast]', racine).forEach(function (m) {
      var cs = getComputedStyle(m);
      var K = parseFloat(cs.getPropertyValue('--etire')) || 1.3;
      var hmax = parseFloat(cs.getPropertyValue('--hmax')) || 0;
      var W = m.clientWidth; if (!W) return;
      var svgs = $$('svg', m), infos = [], maxW = 0;
      svgs.forEach(function (s) {
        var t = s.firstChild, w = 0;
        try { w = t.getComputedTextLength(); } catch (x) { w = 0; }
        var txt = t.textContent;
        var haut = /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]/.test(txt) ? 96 : /[A-Zbdfhklt'’ÿ]/.test(txt) ? 80 : 60;
        var bas = /[gjpqyç,;Ç]/.test(txt) ? 24 : 3;
        infos.push({ s: s, w: Math.max(w, 1), haut: haut, bas: bas }); if (w > maxW) maxW = w;
      });
      if (!maxW) return;
      var sc = W / maxW; /* px par unité, en largeur */
      var hLigne = function (i) { return (i.haut + i.bas) * sc * K; };
      var plusHaute = Math.max.apply(null, infos.map(hLigne));
      if (hmax && plusHaute > hmax) sc = sc * hmax / plusHaute;
      infos.forEach(function (i) {
        i.s.setAttribute('viewBox', '0 ' + (-i.haut) + ' ' + i.w.toFixed(1) + ' ' + (i.haut + i.bas));
        i.s.style.width = (i.w * sc).toFixed(1) + 'px';
        i.s.style.height = ((i.haut + i.bas) * sc * K).toFixed(1) + 'px';
      });
      m.classList.add('cale');
    });
  }

  /* ================= petits outils de mise en page ================= */
  function mots(html) { return html.split(' ').map(function (m, i) { return '<span class="m"><span style="--i:' + i + '">' + m + '</span></span>'; }).join(' '); }
  function bt(t, page, cls) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-p="' + page + '">' + t + '</a>'; }
  var fl = '<span class="fl" aria-hidden="true">&#8594;</span>';
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* les rubriques, avec leur folio de magazine */
  var PAGES = [
    { id: 'une', t: 'La une', f: 1, d: 'Le numéro en un regard' },
    { id: 'soins', t: 'Les soins', f: 12, d: nbSoins + ' soins, du ' + FAM[fams[0]].titre.replace(/^(Le|La|Les) /, '').toLowerCase() + (fams.length > 1 ? ' ' + (fams[fams.length - 1] === 'mains' ? 'aux mains' : fams[fams.length - 1] === 'epilation' ? 'à l’épilation' : 'au ' + FAM[fams[fams.length - 1]].t.toLowerCase()) : '') },
    { id: 'test', t: 'Le test', f: 24, d: 'Quelle une êtes-vous ? Trois questions' },
    { id: 'lieu', t: lieuMot, f: 38, d: domicile ? 'L’institut vient chez vous' : (adresse || 'L’adresse, les horaires') },
    { id: 'cadeau', t: 'Offrir', f: 46, d: 'Le bon cadeau en couverture' },
    { id: 'rdv', t: 'Rendez-vous', f: 52, d: 'Les soins, le jour, un message' }
  ];
  var PG = {}; PAGES.forEach(function (p) { PG[p.id] = p; });

  /* la une d'une rubrique : grande photo, titre qui la chevauche, folio */
  function bande(slot, id, titre, deck, alt) {
    var p = PG[id];
    return '<header class="bande">' +
      '<figure class="bande-ph">' + img(slot, alt || '', { vite: true, sizes: '100vw' }) + '</figure>' +
      '<div class="bande-folio"><span>' + e(nom) + '</span><span>' + e(edition) + '</span><span>p. ' + p.f + '</span></div>' +
      '<div class="bande-t"><p class="kick">' + e(p.t) + '</p><h1 class="titre-r rv">' + mots(titre) + '</h1>' + (deck ? '<p class="bande-deck rv" style="--d:.25s">' + deck + '</p>' : '') + '</div>' +
      (AUX_VOS[slot] ? '' : '<span class="bande-leg">Photo d’illustration</span>') + '</header>';
  }

  /* ================= LA UNE ================= */
  var etatX = etatTxt();
  var lignesUne = [
    { p: 'soins', k: 'La carte', t: nbSoins + ' soins', s: fams.map(function (f) { return FAM[f].t.toLowerCase(); }).join(', ') },
    { p: 'lieu', k: domicile ? 'À domicile' : 'L’adresse', t: domicile ? 'Chez vous' : (adresse ? adresse : ville), s: domicile ? ville + (communes.length ? ' et ' + communes.length + ' communes' : ' et autour') : etatX.txt },
    { p: 'cadeau', k: 'Offrir', t: 'Le bon cadeau', s: 'en couverture, à son prénom' }
  ];
  var accroche = F.accroche || (specCils ? 'Le regard, dessiné au millimètre.' : specOngles ? 'Des mains nettes, une couleur qui tient.' : domicile ? 'L’institut, chez vous.' : 'La peau, prise au sérieux.');
  var une = '<section class="une une-' + disp + '" id="une-cover">' +
    '<div class="une-cadre">' +
      '<figure class="une-ph">' + img('une', 'Portrait beauté en gros plan', { vite: true, sizes: disp === 'b' ? '100vw' : '(max-width: 700px) 100vw, 40vw' }) + '</figure>' +
      '<div class="une-voile" aria-hidden="true"></div>' +
      '<div class="une-folio"><span>' + e(edition) + '</span><span>' + e(ville) + '</span></div>' +
      '<div class="une-mast">' + (disp === 'a' ? mast(nom, 'mast-une', 12) : mast(nom, 'mast-une md', 20) + mast(nom, 'mast-une mm', 12)) + '</div>' +
      '<p class="une-metier">' + e(metier) + ' <em>' + e(ouLigne) + '</em></p>' +
      '<div class="une-lignes">' + lignesUne.map(function (l, i) {
        return '<a class="ligne" href="#' + l.p + '" data-p="' + l.p + '" style="--i:' + i + '"><small>' + e(l.k) + '</small><b>' + e(l.t) + '</b><span>' + e(l.s) + '</span></a>';
      }).join('') + '</div>' +
      '<a class="une-grosse" href="#test" data-p="test"><small>Le test du numéro</small><b>Quelle une<br>êtes-vous ?</b><span>Trois questions, votre soin ' + fl + '</span></a>' +
      (AUX_VOS.une ? '' : '<span class="une-leg">Photo d’illustration</span>') +
    '</div>' +
    '<div class="une-page">' +
      '<p class="kick">Dans ce numéro</p>' +
      '<p class="une-acc">' + e(accroche) + '</p>' +
      '<ol class="som">' + PAGES.slice(1).map(function (p) {
        return '<li><a href="#' + p.id + '" data-p="' + p.id + '"><span class="som-f">' + p.f + '</span><span class="som-t">' + e(p.t) + '</span><span class="som-d">' + e(p.d) + '</span></a></li>';
      }).join('') + '</ol>' +
      '<div class="bts">' + bt('Prendre rendez-vous ' + fl, 'rdv', 'plein') + (telBrut ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div>' +
      '<p class="etat' + (etatX.ouvert ? ' ouvert' : '') + '" data-etat>' + e(etatX.txt) + '</p>' +
    '</div>' +
    (disp === 'a' ? '<figure class="une-detail">' + img('mois', 'Détail beauté', { petit: true }) + '<figcaption><b>' + e(soinMois.t) + '</b>Le soin du mois</figcaption></figure>' : '') +
    '</section>';

  /* l'édito */
  var signe = prenom ? prenom : nom;
  var texteEdito = F.description ? F.description : (domicile
    ? 'Le linge, les produits, la table de soin : tout arrive avec moi. Vous n’avez qu’à ouvrir la porte, et l’heure qui suit vous appartient. Les soins de l’institut, sans le trajet, à ' + ville + ' et autour.'
    : specCils ? 'Un regard change tout un visage. Une forme de sourcil juste, des cils recourbés ou allongés cil à cil : on cherche ensemble ce qui vous ressemble, et on le dessine au millimètre.'
    : 'Chaque peau a son histoire. Avant le moindre geste, on la regarde, on en parle, puis on choisit le soin et les textures du jour. Le reste, c’est du temps pour vous, ' + chezMot + ', à ' + ville + '.');
  var edito = '<section class="edito">' +
    '<div class="edito-t"><p class="kick rv">L’édito</p><h2 class="titre-s rv">' + mots(F.description ? 'Le mot de ' + e(signe) : domicile ? 'Le soin, <em>sans le trajet</em>' : specCils ? 'Le regard, <em>d’abord</em>' : 'La peau, <em>d’abord</em>') + '</h2></div>' +
    '<div class="edito-txt rv" style="--d:.15s"><p class="lettrine">' + e(texteEdito) + '</p>' +
      (F.description ? '' : '<p>' + (domicile ? 'Sur rendez-vous, du visage aux mains, pour une heure à soi ou pour un grand jour.' : 'Des soins du visage au regard, des mains au corps : une carte courte et nette, des gestes précis, et le temps qu’il faut.') + '</p>') +
      '<p class="signe">' + e(signe) + (prenom ? ', ' + e(nom) : '') + '</p></div>' +
    '<figure class="edito-ph rv-ph">' + img('edito', 'Peau en lumière', { sizes: '(max-width: 700px) 100vw, 36vw' }) + legende('edito', 'La peau en pleine lumière') + '</figure>' +
    '</section>';

  /* le soin du mois */
  var mois = '<section class="mois">' +
    '<figure class="mois-ph rv-ph">' + img('mois', 'Gros plan beauté', { sizes: '(max-width: 700px) 100vw, 55vw' }) + '</figure>' +
    '<div class="mois-t"><p class="kick rv">Le soin du mois, ' + e(MOIS[MOIS_I]) + '</p>' +
      '<h2 class="titre-g rv"><span class="etiq">' + mots(e(soinMois.t)) + '</span></h2>' +
      '<p class="mois-chapo rv" style="--d:.15s">' + DU_MOIS[saison] + '</p>' +
      '<p class="mois-d rv" style="--d:.25s">' + e(soinMois.d) + '</p>' +
      '<p class="mois-m rv" style="--d:.3s"><span>' + e(soinMois.du) + '</span><span class="prix">votre tarif</span></p>' +
      '<div class="bts rv" style="--d:.35s"><button class="bt plein" type="button" data-ajout="' + soinMois.k + '" data-vers="rdv">Le demander ' + fl + '</button>' + bt('Toute la carte', 'soins') + '</div>' +
    '</div></section>';

  /* le test, en appel */
  var appelTest = '<section class="appel-test">' +
    '<div class="appel-couv" aria-hidden="true"><div class="mini-couv">' + img('b-test', '', { petit: true }) + '<span class="mc-f">' + e(edition) + '</span><span class="mc-m">Vous</span><span class="mc-l">Le soin<br>qui vous va</span></div></div>' +
    '<div class="appel-t"><p class="kick rv">Le test, p. 24</p><h2 class="titre-g rv">' + mots('Quelle une <em>êtes-vous ?</em>') + '</h2>' +
    '<p class="rv" style="--d:.15s">Trois questions sur votre peau et votre envie. La couverture se compose à votre prénom, avec le soin qui vous va, et votre demande de rendez-vous est prête.</p>' +
    '<div class="bts rv" style="--d:.25s">' + bt('Faire le test ' + fl, 'test', 'plein') + '</div></div></section>';

  /* portfolio : les photos du prospect quand il y en a assez */
  var portfolio = '';
  if (VOS.length >= 4) {
    portfolio = '<section class="portfolio"><div class="port-t"><p class="kick rv">Portfolio</p><h2 class="titre-s rv">' + mots('En <em>images</em>') + '</h2></div><div class="port-g n' + Math.min(VOS.length, 9) + '">' +
      VOS.slice(0, 9).map(function (v, i) { return '<figure class="rv-ph' + (v.h > v.l ? ' haut' : ' large') + '" style="--d:' + (i % 3) * 0.08 + 's"><img src="' + v.f + '" alt="Photo de ' + e(nom) + '" loading="lazy" decoding="async"></figure>'; }).join('') +
      '</div>' + (insta ? '<a class="lien-insta" href="' + e(insta) + '" target="_blank" rel="noopener">' + e(instaNom) + ' sur Instagram ' + fl + '</a>' : '') + '</section>';
  }

  /* le carnet : l'adresse en pied de la une */
  function carnet() {
    var x = etatTxt();
    return '<section class="carnet">' +
      '<div class="carnet-c"><p class="kick">' + (domicile ? 'Où je me déplace' : 'Le carnet d’adresses') + '</p><p class="carnet-a">' + (domicile ? e(ville) + (communes.length ? '<em> et ' + communes.slice(0, 4).map(e).join(', ') + '</em>' : '<em> et alentour</em>') : adresse ? e(adresse) + '<em>' + e((F.cp ? F.cp + ' ' : '') + ville) + '</em>' : '<span class="vide">Ici, votre adresse</span><em>' + e(ville) + '</em>') + '</p></div>' +
      '<div class="carnet-c"><p class="kick">Horaires</p>' + (HR ? '<p class="etat' + (x.ouvert ? ' ouvert' : '') + '" data-etat>' + e(x.txt) + '</p>' + bt('Tous les horaires ' + fl, 'lieu', 'lien') : '<p class="carnet-h">' + (domicile ? 'Sur rendez-vous, en semaine et le samedi' : '<span class="vide">Ici, vos horaires</span>') + '</p>') + '</div>' +
      '<div class="carnet-c"><p class="kick">Contact</p><p class="carnet-tel">' + (tel ? '<a ' + telLien + '>' + e(tel) + '</a>' : '<span class="vide">Ici, votre numéro</span>') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + (insta ? '<a href="' + e(insta) + '" target="_blank" rel="noopener">' + e(instaNom) + '</a>' : '') + '</p></div>' +
      '</section>';
  }

  var pageUne = une + edito + mois + appelTest + portfolio + carnet();

  /* ================= LES SOINS (le sommaire) ================= */
  var LBL = { tout: 'Tout' }; fams.forEach(function (f) { LBL[f] = FAM[f].t; });
  var pageSoins = bande('b-soins', 'soins', 'Le sommaire <em>des soins</em>', 'Les durées sont indiquées pour vous repérer. Les soins ajoutés sont cochés dans votre demande de rendez-vous.', 'Texture de soin') +
    '<div class="filtres" role="toolbar" aria-label="Filtrer les soins"><div class="filtres-in">' +
      ['tout'].concat(fams).map(function (f, i) { return '<button type="button" class="filtre' + (i ? '' : ' actif') + '" data-filtre="' + f + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + e(LBL[f]) + '</button>'; }).join('') +
      '<a class="ma-sel" href="#rdv" data-p="rdv" hidden><span class="ms-n">0</span> <span class="ms-t">soin choisi</span> ' + fl + '</a>' +
    '</div></div>' +
    '<div class="soins-g">' +
      '<div class="soins-ph" aria-hidden="true"><div class="soins-ph-in">' + fams.map(function (f, i) {
        return '<figure class="sp' + (i ? '' : ' on') + '" data-fam="' + f + '">' + img('f-' + f, FAM[f].titre, { sizes: '(max-width: 900px) 100vw, 38vw' }) + '<figcaption><b>' + e(FAM[f].titre) + '</b>' + (AUX_VOS['f-' + f] ? '' : 'Photo d’illustration') + '</figcaption></figure>';
      }).join('') + '</div></div>' +
      '<div class="soins-l">' + fams.map(function (f, fi) {
        return '<section class="fam" data-fam="' + f + '"><div class="fam-h"><figure class="fam-ph">' + img('f-' + f, FAM[f].titre, { petit: true }) + '</figure><span class="fam-f">p. ' + (12 + fi * 2) + '</span><h2 class="fam-t rv">' + e(FAM[f].titre) + '</h2><p class="fam-i rv" style="--d:.1s">' + e(FAM[f].intro) + '</p></div>' +
          '<ul class="liste">' + FAM[f].l.map(function (s) {
            return '<li class="soin" data-k="' + s.k + '" data-fam="' + f + '" tabindex="-1"><div class="soin-t"><h3>' + e(s.t) + '</h3><p>' + e(s.d) + '</p></div>' +
              '<div class="soin-m"><span class="du">' + e(s.du) + '</span><span class="prix">votre tarif</span>' +
              '<button type="button" class="ajout" data-ajout="' + s.k + '" aria-pressed="false"><span class="aj-on">Ajouté</span><span class="aj-off">Ajouter</span></button></div></li>';
          }).join('') + '</ul></section>';
      }).join('') +
      '<p class="note-prix">Les tarifs s’afficheront ici. Les durées sont indicatives et se précisent au premier rendez-vous.</p></div>' +
    '</div>';

  /* ================= LE TEST (le diagnostic de la une) ================= */
  var Q2 = {
    visage: { q: 'Votre peau, ces jours-ci ?', o: [['seche', 'Elle tiraille', 'sèche, en manque de confort', 'v-hydra', 'Peau sèche'], ['mixte', 'Elle brille au milieu', 'mixte, quelques pores visibles', 'v-purif', 'Peau mixte'], ['sensible', 'Elle rougit vite', 'sensible, réactive', 'v-apais', 'Peau sensible'], ['terne', 'Elle a l’air fatiguée', 'terne, un teint gris', 'v-eclat', 'Teint fatigué']] },
    cils: { q: 'Votre regard, plutôt ?', o: [['droits', 'Des cils droits', 'qui tombent un peu', 'c-rehauss', 'Cils droits'], ['clairs', 'Des cils clairs', 'qu’on ne voit pas', 'c-teinture', 'Cils clairs'], ['courts', 'Des cils courts', 'ou clairsemés', 'c-ext', 'Cils courts'], ['sourcils', 'Des sourcils sans forme', 'à redessiner', 'c-sourcils', 'Sourcils']] },
    epilation: { q: 'La zone qui vous occupe ?', o: [['visage', 'Le visage', 'sourcils, lèvre, menton', 'e-visage', 'Visage net'], ['maillot', 'Le maillot', 'simple ou plus échancré', 'e-maillot', 'Maillot'], ['jambes', 'Les jambes', 'entières ou demi', 'e-jambes', 'Jambes'], ['aisselles', 'Les aisselles', 'vite fait, bien fait', 'e-aisselles', 'Aisselles']] },
    maquillage: { q: 'L’occasion ?', o: [['mariage', 'Un mariage', 'le mien, ou celui d’une amie', 'm-mariee', 'Spécial mariée'], ['soiree', 'Une soirée', 'une photo, un dîner', 'm-jour', 'Spécial soirée'], ['apprendre', 'Apprendre', 'les bons gestes, chez moi', 'm-cours', 'Leçon de beauté']] },
    corps: { q: 'Votre envie ?', o: [['douce', 'Une peau douce', 'lisse comme neuve', 'k-gommage', 'Peau de soie'], ['cocon', 'Un cocon', 'au chaud, une pause', 'k-envel', 'Effet cocon'], ['dos', 'Le dos', 'la zone oubliée', 'k-dos', 'Le dos, enfin'], ['relacher', 'Tout relâcher', 'les épaules, la tête', 'k-modelage', 'Lâcher prise']] },
    mains: { q: 'Vos mains, vous les voulez ?', o: [['nettes', 'Nettes et naturelles', 'un soin, sans couleur', 'p-mains', 'Mains nettes'], ['couleur', 'En couleur', 'un brillant qui dure', 'p-semi', 'Couleur qui dure'], ['pieds', 'Et les pieds', 'prêts pour les sandales', 'p-pieds', 'Pieds nus']] }
  };
  var Q1 = { visage: ['Mon visage', 'le teint, la peau'], cils: ['Mon regard', 'cils et sourcils'], epilation: ['Une peau nette', 'l’épilation'], maquillage: ['Un grand jour', 'le maquillage'], corps: ['Mon corps', 'gommer, détendre'], mains: ['Mes mains', 'ongles, mains, pieds'] };
  var QUAND = [['semaine', 'Cette semaine'], ['mois', 'Ce mois-ci'], ['date', 'Pour une date précise']];
  var pageTest = bande('b-test', 'test', 'Quelle une <em>êtes-vous ?</em>', 'Le test du numéro, en trois questions. Votre couverture se compose à votre prénom, avec le soin qui vous va.', 'Portrait beauté') +
    '<section class="jeu-test">' +
      '<div class="quiz" aria-live="polite"><div class="quiz-in" id="quiz"></div></div>' +
      '<div class="couv-zone"><div class="couv" id="couv-test">' +
        '<figure class="couv-ph"><img src="' + src('b-test', true) + '" alt="" data-ph></figure><div class="couv-voile" aria-hidden="true"></div>' +
        '<span class="couv-f">' + e(edition) + '<i>' + e(nom) + '</i></span>' +
        '<div class="couv-mast">' + mast('Vous', 'mast-couv', 9) + '</div>' +
        '<div class="couv-l"><span class="cl-k" data-cl="k">Spécial vous</span><span class="cl-t" data-cl="t">Le soin qui vous va</span><span class="cl-s" data-cl="s">Trois questions, et la une est à vous</span></div>' +
        '<span class="couv-gros" data-cl="g">' + e(nom) + '</span>' +
      '</div><p class="couv-leg">Votre couverture, composée en direct</p></div>' +
    '</section>';

  /* ================= LE LIEU ================= */
  function tableHoraires() {
    if (!HR) return '<p class="vide-bloc"><span class="vide">Ici, vos horaires</span>, jour par jour, avec le jour même en couleur et « ouvert maintenant » calculé à la minute.</p>';
    var auj = new Date().getDay();
    return '<ul class="horaires">' + horaires.map(function (l) {
      var k = l.indexOf(':'), j = k > 0 ? l.slice(0, k) : l, h = k > 0 ? l.slice(k + 1) : '';
      var t = lireHoraires([l]), est = t && t.connus[auj];
      return '<li' + (est ? ' class="auj"' : '') + '><span>' + e(j.trim()) + '</span><b>' + e(h.trim()) + '</b></li>';
    }).join('') + '</ul>';
  }
  var itin = adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse + ', ' + (F.cp ? F.cp + ' ' : '') + ville) : '';
  var lieuHaut = domicile
    ? '<section class="lieu-g">' +
        '<div class="lieu-a"><p class="kick rv">Le périmètre</p><h2 class="titre-g rv">' + mots(e(ville)) + '</h2>' +
        '<p class="communes rv" style="--d:.1s">' + (communes.length ? communes.map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') : '<span>' + e(ville) + '</span><span class="vide">ici, les communes où vous vous déplacez</span>') + '</p>' +
        '<p class="etat rv" style="--d:.2s">' + e(etatTxt().txt) + '</p>' +
        '<div class="bts rv" style="--d:.25s">' + bt('Demander un passage ' + fl, 'rdv', 'plein') + (tel ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div></div>' +
        '<div class="lieu-col rv" style="--d:.15s"><h3>Ce que j’apporte</h3><p>La table de soin, le linge propre, les produits et les instruments, désinfectés entre chaque cliente. Tout repart avec moi.</p>' +
        '<h3>Ce que vous préparez</h3><p>Une pièce calme et tempérée, un peu de place autour de la table, une prise électrique à proximité. C’est tout.</p></div>' +
        '<figure class="lieu-ph rv-ph">' + img('lieu1', 'Le soin à la maison', { sizes: '(max-width: 700px) 100vw, 30vw' }) + legende('lieu1', 'Le soin à la maison') + '</figure>' +
      '</section>'
    : '<section class="lieu-g">' +
        '<div class="lieu-a"><p class="kick rv">L’adresse</p><h2 class="titre-g rv">' + (adresse ? mots(e(adresse)) : '<span class="vide">' + mots('Ici, votre adresse') + '</span>') + '</h2>' +
        '<p class="lieu-v rv" style="--d:.1s">' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' +
        '<p class="etat' + (etatTxt().ouvert ? ' ouvert' : '') + ' rv" style="--d:.15s" data-etat>' + e(etatTxt().txt) + '</p>' +
        '<div class="bts rv" style="--d:.2s">' + (itin ? '<a class="bt plein" href="' + e(itin) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire ' + fl + '</a>' : bt('Prendre rendez-vous ' + fl, 'rdv', 'plein')) + (tel ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div></div>' +
        '<div class="lieu-col rv" style="--d:.15s"><h3>Les horaires</h3>' + tableHoraires() + '</div>' +
        '<figure class="lieu-ph rv-ph">' + img('lieu1', 'La cabine de soin', { sizes: '(max-width: 700px) 100vw, 30vw' }) + legende('lieu1', domicile ? 'Le soin à la maison' : 'La cabine') + '</figure>' +
      '</section>';
  var reportage = '<section class="reportage">' +
    '<div class="rep-t"><p class="kick rv">Reportage</p><h2 class="titre-g rv">' + mots('Une heure <em>' + (domicile ? 'à la maison' : 'en cabine') + '</em>') + '</h2><p class="rep-chapo rv" style="--d:.1s">Ce qui se passe vraiment pendant un soin, du premier mot au dernier geste.</p></div>' +
    '<div class="rep-cols rv" style="--d:.15s">' +
      '<p><b class="inter">L’arrivée.</b> On s’assoit, on parle cinq minutes : votre peau en ce moment, ce que vous aimez, ce que vous voulez éviter. ' + (domicile ? 'Pendant ce temps, la table s’installe.' : 'La cabine est déjà prête, le linge est chaud.') + '</p>' +
      '<p><b class="inter">Le regard.</b> Sous une bonne lumière, on observe la peau, la zone à épiler ou le regard. C’est là que le soin se décide vraiment, et qu’il peut changer en route.</p>' +
      '<blockquote class="exergue">« Le soin se décide en regardant, pas en lisant la carte. »</blockquote>' +
      '<p><b class="inter">Le soin.</b> Des gestes précis, des textures choisies pour le jour, et des pauses : on vous explique ce qu’on fait, ou on vous laisse en paix, selon votre envie.</p>' +
      '<p><b class="inter">Après.</b> Quelques conseils simples pour les jours qui suivent, et le prochain rendez-vous si vous le souhaitez. Rien à acheter, rien d’obligatoire.</p>' +
    '</div>' +
    '<figure class="rep-ph1 rv-ph">' + img('rep1', 'Un soin en cours', { sizes: '(max-width: 700px) 100vw, 34vw' }) + legende('rep1', 'Le soin, geste après geste') + '</figure>' +
    '<figure class="rep-ph2 rv-ph">' + img('rep2', 'Une texture de soin', { sizes: '(max-width: 700px) 60vw, 20vw' }) + legende('rep2', 'Les textures du jour') + '</figure>' +
    '</section>';
  var FAQ = [
    ['Faut-il venir démaquillée ?', 'Non, le démaquillage fait partie du soin. Pour un maquillage, venez au contraire la peau nue et propre.'],
    fams.indexOf('epilation') >= 0 ? ['Quelle longueur de poils pour une épilation ?', 'Trois à cinq millimètres environ, soit deux à trois semaines de repousse. Évitez le soleil et le gommage la veille.'] : null,
    fams.indexOf('cils') >= 0 ? ['Les extensions abîment-elles les cils ?', 'Posées cil à cil, avec une longueur adaptée et un remplissage régulier, elles respectent vos cils naturels. On en parle avant la pose.'] : null,
    fams.indexOf('maquillage') >= 0 ? ['Quand faire l’essai maquillage avant un mariage ?', 'Un à deux mois avant le jour J, idéalement avec la coiffure, pour avoir le temps d’ajuster.'] : null,
    ['Je dois annuler, comment faire ?', 'Prévenez dès que possible, par SMS ou par téléphone : on trouve une autre date ensemble.'],
    ['Peut-on offrir un soin ?', 'Oui : le bon cadeau se compose en couverture, à son prénom, dans la rubrique Offrir.']
  ].filter(Boolean);
  var courrier = '<section class="courrier"><div class="cour-t"><p class="kick rv">Le courrier</p><h2 class="titre-g rv">' + mots('Vos <em>questions</em>') + '</h2></div><div class="cour-l">' +
    FAQ.map(function (q, i) { return '<details class="q rv" style="--d:' + (i * 0.05) + 's"' + (i === 0 ? ' open' : '') + '><summary>' + e(q[0]) + '</summary><p>' + e(q[1]) + '</p></details>'; }).join('') + '</div></section>';
  var pageLieu = bande(domicile ? 'b-dom' : 'b-lieu', 'lieu', domicile ? 'L’institut <em>chez vous</em>' : 'Derrière <em>la porte</em>', domicile ? 'Sur rendez-vous, à ' + e(ville) + ' et autour : les soins de l’institut, sans le trajet.' : 'L’adresse, les horaires, et une heure en cabine.', domicile ? 'Les soins à domicile' : 'La cabine') + lieuHaut + reportage + courrier;

  /* ================= OFFRIR (le bon cadeau en couverture) ================= */
  var cadeauxSoins = fams.map(function (f) { return FAM[f].l[0]; }).concat([soinMois]).filter(function (s, i, a) { return a.indexOf(s) === i; }).slice(0, 5);
  var pageCadeau = bande('b-cadeau', 'cadeau', 'Le bon cadeau <em>en couverture</em>', 'Un soin ou un montant, à son prénom, en une de magazine. ' + e(prenom || nom) + ' vous répond pour le régler et le remettre.', 'Un cadeau') +
    '<section class="jeu-cadeau">' +
      '<form class="cad-form" id="cad-form" autocomplete="off" onsubmit="return false">' +
        '<label class="champ"><span>Pour</span><input name="pour" maxlength="22" placeholder="Son prénom"></label>' +
        '<label class="champ"><span>De la part de</span><input name="de" maxlength="40" placeholder="Votre prénom"></label>' +
        '<fieldset class="choix"><legend>Le cadeau</legend><div class="puces">' + cadeauxSoins.map(function (s, i) { return '<button type="button" class="puce' + (i ? '' : ' actif') + '" data-cad="' + s.k + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + e(s.t) + '</button>'; }).join('') + '<button type="button" class="puce" data-cad="montant" aria-pressed="false">Un montant</button></div>' +
          '<label class="champ montant" hidden><span>Le montant, en euros</span><input name="montant" inputmode="numeric" maxlength="4" placeholder="50"></label></fieldset>' +
        '<fieldset class="choix"><legend>La couverture</legend><div class="vignettes">' + ['cad1', 'cad2', 'cad3'].map(function (s, i) { return '<button type="button" class="vig' + (i ? '' : ' actif') + '" data-vig="' + s + '" aria-pressed="' + (i ? 'false' : 'true') + '" aria-label="Couverture ' + (i + 1) + '"><img src="' + src(s, true) + '" alt="" loading="lazy"></button>'; }).join('') + '</div></fieldset>' +
        '<label class="champ"><span>Un mot sur la couverture</span><input name="mot" maxlength="60" placeholder="Pour toi, une heure rien qu’à toi"></label>' +
        '<div class="envoi">' + (telBrut ? '<a class="bt plein" id="cad-sms" href="#">Demander par SMS ' + fl + '</a>' : '') + (mail ? '<a class="bt' + (telBrut ? '' : ' plein') + '" id="cad-mail" href="#">Par e-mail</a>' : '') + (!telBrut && !mail ? '<span class="vide">Ici, votre numéro ou votre e-mail</span>' : '') + '</div>' +
        '<p class="petit">Le règlement se fait avec ' + e(prenom || nom) + '.</p>' +
      '</form>' +
      '<div class="couv-zone"><div class="couv couv-cadeau" id="couv-cad">' +
        '<figure class="couv-ph"><img src="' + src('cad1', true) + '" alt="" data-ph></figure><div class="couv-voile" aria-hidden="true"></div>' +
        '<span class="couv-f">Bon cadeau<i>' + e(nom) + '</i></span>' +
        '<div class="couv-mast">' + mast('Pour toi', 'mast-couv', 9) + '</div>' +
        '<div class="couv-l"><span class="cl-k" data-cl="k">Offert</span><span class="cl-t" data-cl="t">' + e(cadeauxSoins[0].t) + '</span><span class="cl-s" data-cl="s">' + e(nom) + ', ' + e(ville) + '</span></div>' +
        '<span class="couv-mot" data-cl="m"></span>' +
        '<span class="couv-reflet" aria-hidden="true"></span>' +
      '</div><p class="couv-leg">Le bon, tel qu’il sera remis</p></div>' +
    '</section>';

  /* ================= RENDEZ-VOUS ================= */
  function joursOuverts() {
    var l = [], d = new Date(); d.setHours(12, 0, 0, 0);
    for (var i = 0; i < 21 && l.length < 8; i++) {
      var x = new Date(d.getTime() + i * 864e5), wd = x.getDay();
      var ok = HR ? HR.sem[wd].length > 0 : wd !== 0;
      if (ok) l.push(x);
    }
    return l;
  }
  var JOURS_RDV = joursOuverts();
  var pageRdv = bande('b-rdv', 'rdv', 'Votre <em>demande</em>', 'Choisissez vos soins et le moment, puis envoyez la demande. ' + e(prenom || nom) + ' vous répond pour confirmer.', 'Gros plan beauté') +
    '<section class="jeu-rdv">' +
      '<form class="rdv-form" id="rdv-form" autocomplete="off" onsubmit="return false">' +
        '<fieldset class="choix"><legend>Les soins</legend>' + fams.map(function (f) {
          return '<div class="rdv-fam"><span class="rf-t">' + e(FAM[f].titre) + '</span><div class="puces">' + FAM[f].l.map(function (s) { return '<button type="button" class="puce" data-sel="' + s.k + '" aria-pressed="false">' + e(s.t) + '</button>'; }).join('') + '</div></div>';
        }).join('') + '</fieldset>' +
        '<fieldset class="choix"><legend>Le jour</legend><div class="puces jours">' + JOURS_RDV.map(function (d, i) { return '<button type="button" class="puce jour" data-jour="' + i + '" aria-pressed="false"><small>' + JC[d.getDay()] + '</small>' + d.getDate() + ' ' + MC[d.getMonth()] + '</button>'; }).join('') + '<button type="button" class="puce" data-jour="-1" aria-pressed="false">Peu importe</button></div></fieldset>' +
        '<fieldset class="choix"><legend>Le moment</legend><div class="puces">' + ['Le matin', 'À midi', 'L’après-midi', 'En fin de journée'].map(function (m, i) { return '<button type="button" class="puce" data-moment="' + i + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div></fieldset>' +
        (domicile ? '<label class="champ"><span>Votre commune</span><input name="commune" maxlength="40" placeholder="' + e(ville) + '"></label>' : '') +
        '<label class="champ"><span>Votre prénom</span><input name="prenom" maxlength="30" placeholder="Camille"></label>' +
        '<label class="champ"><span>Un mot</span><textarea name="mot" rows="2" maxlength="300" placeholder="Une question, une envie, une date à respecter"></textarea></label>' +
      '</form>' +
      '<div class="lettre-zone"><div class="lettre" id="lettre"><p class="lt-k">Votre message</p><div class="lt-txt" id="lt-txt"></div>' +
        '<div class="envoi">' + (telBrut ? '<a class="bt plein" id="rdv-sms" href="#">Envoyer par SMS ' + fl + '</a>' : '') + (mail ? '<a class="bt" id="rdv-mail" href="#">Par e-mail</a>' : '') + (telBrut ? '<a class="bt lien" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + (!telBrut && !mail ? '<span class="vide">Ici, votre numéro ou votre e-mail</span>' : '') + '</div>' +
        '</div></div>' +
    '</section>';

  /* ================= en-tête, menu, pied ================= */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '"' + (p.id === 'rdv' ? ' class="nav-rdv"' : '') + '><span class="nf">' + p.f + '</span>' + e(p.t) + '</a>'; }).join('');
  var autres = ['Spécial mariée', 'Les marques', 'La carte fidélité', 'Avant, après votre soin', 'Le journal beauté', domicile ? 'Les tournées de la semaine' : 'Visiter l’institut'];
  var pied = '<footer class="pied">' +
    '<div class="pied-haut">' +
      '<div class="ours"><p class="kick">L’ours</p>' +
        '<dl><dt>Rédaction</dt><dd>' + e(nom) + (prenom ? ', ' + e(prenom) : '') + '</dd><dt>Rubrique</dt><dd>' + e(metier) + ', ' + e(ville) + '</dd>' +
        '<dt>' + (domicile ? 'Secteur' : 'Adresse') + '</dt><dd>' + (domicile ? e(ville) + ' et autour' : adresse ? e(adresse) + ', ' + e(ville) : '<span class="vide">Ici, votre adresse</span>') + '</dd>' +
        '<dt>Contact</dt><dd>' + (tel ? '<a ' + telLien + '>' + e(tel) + '</a>' : '<span class="vide">Ici, votre numéro</span>') + (mail ? '<br><a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</dd>' +
        (F.credits && F.credits.length ? '<dt>Photographies</dt><dd class="credits">' + F.credits.map(e).join(', ') + ' (Pexels)</dd>' : '') + '</dl></div>' +
      '<div class="pied-som"><p class="kick">Ce numéro</p><nav aria-label="Pages">' + nav + '</nav></div>' +
      '<div class="pied-plus"><p class="kick">Les prochains numéros</p><p>Votre site peut avoir autant de pages que vous voulez. Par exemple :</p><ul>' + autres.map(function (a) { return '<li>' + e(a) + '</li>'; }).join('') + '</ul></div>' +
    '</div>' +
    '<div class="pied-mast">' + mast(nom, 'mast-pied', 16) + '</div>' +
    '<div class="pied-bas">' + (illu ? '<span>Photos d’illustration, à remplacer par les vôtres.</span>' : '<span>' + e(edition) + '</span>') +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<p class="pour-bas">Cette maquette vous plaît ? Répondez simplement au message.</p>' +
    '</footer>';

  var html = '<a class="evite" href="#contenu">Aller au contenu</a>' +
    '<div class="pour"><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete" id="tete"><a class="logo" href="#une" data-p="une"><span class="logo-n">' + e(nom) + '</span><span class="logo-m">' + e(metier) + (domicile ? '<span class="logo-ou"> ' + e(ouLigne) + '</span>' : ' ' + e(ouLigne)) + '</span></a>' +
      '<nav class="nav" aria-label="Rubriques">' + nav + '</nav>' +
      '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-in"><p class="kick">Sommaire, ' + e(edition) + '</p><nav aria-label="Menu">' +
      PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-p="' + p.id + '" style="--i:' + i + '"><span class="nf">p. ' + p.f + '</span><span class="mt">' + e(p.t) + '</span><span class="md">' + e(p.d) + '</span></a>'; }).join('') +
      '</nav><div class="menu-bas">' + (tel ? '<a class="bt plein" ' + telLien + '>' + e(tel) + '</a>' : '') + '<button class="bt" id="menu-fermer" type="button">Fermer</button></div></div></div>' +
    '<main id="contenu">' +
      [['une', pageUne], ['soins', pageSoins], ['test', pageTest], ['lieu', pageLieu], ['cadeau', pageCadeau], ['rdv', pageRdv]].map(function (p) {
        return '<div class="page" data-page="' + p[0] + '" id="pg-' + p[0] + '">' + p[1] + '</div>';
      }).join('') +
    '</main>' + pied +
    '<div class="tourne" aria-hidden="true"><div class="feuille"><span class="tf-f"></span><span class="tf-t"></span><span class="tf-ombre"></span></div></div>';
  B.insertAdjacentHTML('afterbegin', html);

  /* ================= défilement doux ================= */
  var lenis = null;
  if (window.Lenis && !calme) {
    lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 0.95, smoothWheel: true });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= apparitions au défilement ================= */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }) : null;
  function observer(r) { $$('.rv, .rv-ph, .soin, .fam-h', r).forEach(function (x) { if (io && !fixe && !calme) io.observe(x); else x.classList.add('vu'); }); }

  /* la photo de la une de rubrique glisse doucement sous le titre (une seule écriture de transform par image) */
  var bandeActive = null, hBande = 600;
  function majBande() { var p = $('.page.active'); bandeActive = p ? $('.bande-ph img, .une-ph img', p) : null; hBande = window.innerHeight; }
  var dernier = -1;
  function auDefilement(y) {
    if (calme || !bandeActive) return;
    if (y > hBande * 1.2) { if (dernier !== -2) { dernier = -2; } return; }
    var v = Math.round(y * 0.18);
    if (v === dernier) return; dernier = v;
    bandeActive.style.transform = 'translate3d(0,' + v + 'px,0) scale(1.06)';
  }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); });
  else window.addEventListener('scroll', function () { auDefilement(window.scrollY); }, { passive: true });
  var tete = $('#tete');
  function ombreTete(y) { tete.classList.toggle('pose', y > 40); }
  if (lenis) lenis.on('scroll', function (l) { ombreTete(l.scroll); }); else window.addEventListener('scroll', function () { ombreTete(window.scrollY); }, { passive: true });

  /* ================= pages et tourne-page ================= */
  var ids = PAGES.map(function (p) { return p.id; });
  var courante = null, enCours = false;
  var tourne = $('.tourne'), feuille = $('.feuille');
  function activer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-p]').forEach(function (a) { if (a.closest('.nav, .menu, .pied-som')) { if (a.getAttribute('data-p') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    courante = id; H.setAttribute('data-courante', id);
    enHaut(); majBande(); dernier = -1;
    var pg = $('.page.active'); observer(pg);
    requestAnimationFrame(function () { caler(pg); if (lenis) lenis.resize(); });
    document.title = (id === 'une' ? '' : PG[id].t + ', ') + nom + ', ' + metierBas + ' ' + ouLigne;
  }
  function aller(id, pousser) {
    if (ids.indexOf(id) < 0) id = 'une';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 0.9 }); else window.scrollTo(0, 0); return; }
    if (pousser !== false) { try { history.pushState(null, '', '#' + id); } catch (x) {} }
    if (calme || enCours || !courante) { activer(id); return; }
    enCours = true;
    var p = PG[id], avant = ids.indexOf(id) < ids.indexOf(courante);
    $('.tf-f', feuille).textContent = 'Page';
    $('.tf-t', feuille).textContent = p.f;
    tourne.classList.remove('sort', 'arriere'); if (avant) tourne.classList.add('arriere');
    void tourne.offsetWidth;
    tourne.classList.add('entre');
    setTimeout(function () {
      activer(id);
      tourne.classList.add('sort');
      setTimeout(function () { tourne.classList.remove('entre', 'sort', 'arriere'); enCours = false; }, 620);
    }, 560);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-p]');
    if (!a) return;
    var id = a.getAttribute('data-p');
    if (a.tagName === 'A' && /^tel:|^sms:|^mailto:|^https?:/.test(a.getAttribute('href') || '')) return;
    ev.preventDefault(); aller(id);
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#une').slice(1), false); });

  /* ================= menu du téléphone ================= */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function ouvrirMenu() { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); if (lenis) lenis.stop(); var a = $('a', menu); if (a) a.focus({ preventScroll: true }); }
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () { if (menu.classList.contains('ouvert')) fermerMenu(); else ouvrirMenu(); });
  $('#menu-fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= sélection de soins (partagée entre la carte et le rendez-vous) ================= */
  var SEL = [];
  function majSel() {
    $$('[data-ajout]').forEach(function (b) { if (b.classList.contains('ajout')) b.setAttribute('aria-pressed', SEL.indexOf(b.getAttribute('data-ajout')) >= 0 ? 'true' : 'false'); });
    $$('.soin').forEach(function (li) { li.classList.toggle('choisi', SEL.indexOf(li.getAttribute('data-k')) >= 0); });
    $$('[data-sel]').forEach(function (b) { b.setAttribute('aria-pressed', SEL.indexOf(b.getAttribute('data-sel')) >= 0 ? 'true' : 'false'); });
    var ms = $('.ma-sel'); if (ms) { ms.hidden = !SEL.length; $('.ms-n', ms).textContent = SEL.length; $('.ms-t', ms).textContent = SEL.length > 1 ? 'soins choisis' : 'soin choisi'; ms.classList.remove('pop'); void ms.offsetWidth; ms.classList.add('pop'); }
    lettre();
  }
  function basculer(k, force) { var i = SEL.indexOf(k); if (i >= 0 && force !== true) SEL.splice(i, 1); else if (i < 0) SEL.push(k); majSel(); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ajout]');
    if (b) { var k = b.getAttribute('data-ajout'); if (b.getAttribute('data-vers')) { basculer(k, true); aller(b.getAttribute('data-vers')); } else basculer(k); return; }
    var s = ev.target.closest('[data-sel]'); if (s) basculer(s.getAttribute('data-sel'));
  });

  /* ================= la carte : filtres et photo qui suit le soin ================= */
  var filtres = $$('.filtre');
  filtres.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filtre');
      filtres.forEach(function (x) { x.classList.toggle('actif', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var l = $('.soins-l');
      l.classList.add('change');
      setTimeout(function () {
        $$('.fam', l).forEach(function (s) { s.hidden = f !== 'tout' && s.getAttribute('data-fam') !== f; });
        if (f !== 'tout') photoFam(f);
        l.classList.remove('change');
        $$('.fam:not([hidden]) .soin, .fam:not([hidden]) .fam-h', l).forEach(function (x) { x.classList.add('vu'); });
        if (lenis) { lenis.resize(); var g = $('.soins-g'); if (g) lenis.scrollTo(g, { offset: -130, duration: 0.8 }); }
      }, calme ? 0 : 260);
    });
  });
  var famVue = fams[0];
  function photoFam(f) { if (f === famVue) return; famVue = f; $$('.sp').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-fam') === f); }); }
  $$('.soin').forEach(function (li) {
    li.addEventListener('mouseenter', function () { photoFam(li.getAttribute('data-fam')); });
    li.addEventListener('focusin', function () { photoFam(li.getAttribute('data-fam')); });
  });
  /* au défilement de la carte, la photo prend la famille du titre le plus proche du haut */
  if (io) {
    var ioFam = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) photoFam(x.target.getAttribute('data-fam')); }); }, { rootMargin: '-35% 0px -55% 0px' });
    $$('.fam').forEach(function (s) { ioFam.observe(s); });
  }

  /* ================= LE TEST ================= */
  var T = { f: null, o: null, prenom: '', quand: null, n: 0 };
  var quiz = $('#quiz'), couvT = $('#couv-test');
  var LETTRES = ['A', 'B', 'C', 'D', 'E', 'F'];
  function couvPhoto(couv, url) {
    var im = $('[data-ph]', couv); if (!im || im.getAttribute('src') === url) return;
    var n = im.cloneNode(); n.src = url; n.classList.add('arrive');
    im.parentNode.appendChild(n);
    var fin = function () { if (im.parentNode) im.parentNode.removeChild(im); n.classList.remove('arrive'); };
    if (calme) fin(); else { requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add('la'); }); }); setTimeout(fin, 700); }
  }
  function couvMast(couv, txt) {
    var m = $('.couv-mast', couv); m.innerHTML = mast(txt, 'mast-couv', 9); caler(m);
    if (!calme) { m.classList.remove('frappe'); void m.offsetWidth; m.classList.add('frappe'); }
  }
  function couvLigne(couv, k, txt) { var x = $('[data-cl="' + k + '"]', couv); if (!x || x.textContent === txt) return; x.textContent = txt; if (!calme) { x.classList.remove('neuf'); void x.offsetWidth; x.classList.add('neuf'); } }
  function etape() {
    var h = '';
    if (T.n === 0) {
      h = '<p class="qz-n">Question 1 sur 3</p><h2 class="qz-q">Ce que vous voulez soigner ?</h2><div class="qz-o">' + fams.map(function (f, i) {
        return '<button type="button" class="opt" data-f="' + f + '"><span class="ol">' + LETTRES[i] + '</span><span class="ot">' + e(Q1[f][0]) + '</span><span class="os">' + e(Q1[f][1]) + '</span></button>';
      }).join('') + '</div>';
    } else if (T.n === 1) {
      var q = Q2[T.f];
      h = '<p class="qz-n">Question 2 sur 3</p><h2 class="qz-q">' + e(q.q) + '</h2><div class="qz-o">' + q.o.map(function (o, i) {
        return '<button type="button" class="opt" data-o="' + i + '"><span class="ol">' + LETTRES[i] + '</span><span class="ot">' + e(o[1]) + '</span><span class="os">' + e(o[2]) + '</span></button>';
      }).join('') + '</div><button type="button" class="qz-retour" data-retour="0">Revenir</button>';
    } else if (T.n === 2) {
      h = '<p class="qz-n">Question 3 sur 3</p><h2 class="qz-q">Votre prénom, pour la une ?</h2>' +
        '<label class="champ grand"><span>Votre prénom</span><input id="qz-prenom" maxlength="16" placeholder="Camille" value="' + e(T.prenom) + '"></label>' +
        '<p class="qz-sous">Et quand ?</p><div class="puces">' + QUAND.map(function (x, i) { return '<button type="button" class="puce" data-quand="' + i + '" aria-pressed="' + (T.quand === i ? 'true' : 'false') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="bts"><button type="button" class="bt plein" id="qz-fin">Voir ma une ' + fl + '</button><button type="button" class="qz-retour" data-retour="1">Revenir</button></div>';
    } else {
      var o = Q2[T.f].o[T.o], s = SOIN[o[3]];
      var msg = messageTest();
      h = '<p class="qz-n">Votre résultat</p><h2 class="qz-q res">' + e(s.t) + '</h2><p class="qz-d">' + e(s.d) + '</p><p class="mois-m"><span>' + e(s.du) + '</span><span class="prix">votre tarif</span></p>' +
        '<div class="bts">' + (telBrut ? '<a class="bt plein" href="' + e(lienSms(msg)) + '">Le demander par SMS ' + fl + '</a>' : '') + (mail ? '<a class="bt" href="' + e(lienMail('Demande de rendez-vous', msg)) + '">Par e-mail</a>' : '') +
        '<button type="button" class="bt" data-ajout="' + s.k + '" data-vers="rdv">Composer mon rendez-vous</button></div>' +
        '<button type="button" class="qz-retour" data-retour="9">Refaire le test</button>';
    }
    quiz.classList.remove('entre'); void quiz.offsetWidth;
    quiz.innerHTML = h; quiz.classList.add('entre');
    var ip = $('#qz-prenom', quiz);
    if (ip) ip.addEventListener('input', function () { T.prenom = ip.value.trim(); couvMast(couvT, T.prenom || 'Vous'); });
  }
  function messageTest() {
    var o = Q2[T.f].o[T.o], s = SOIN[o[3]];
    return sal((T.prenom ? 'je suis ' + T.prenom + ', ' : '') + 'j’ai fait le test de votre site et j’aimerais prendre rendez-vous pour ' + s.a + ' (' + o[4].toLowerCase() + ')' + (T.quand !== null ? ', ' + QUAND[T.quand][1].toLowerCase() : '') + '. Quelles sont vos disponibilités ? Merci !');
  }
  quiz.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-f')) {
      T.f = b.getAttribute('data-f'); T.n = 1;
      couvPhoto(couvT, src('f-' + T.f, true)); couvLigne(couvT, 'k', 'Spécial ' + FAM[T.f].t.toLowerCase()); couvLigne(couvT, 't', FAM[T.f].titre); couvLigne(couvT, 's', FAM[T.f].court);
      etape();
    } else if (b.hasAttribute('data-o')) {
      T.o = +b.getAttribute('data-o'); T.n = 2;
      var o = Q2[T.f].o[T.o], s = SOIN[o[3]];
      couvPhoto(couvT, src('q-' + T.f, true)); couvLigne(couvT, 'k', o[4]); couvLigne(couvT, 't', s.t); couvLigne(couvT, 's', s.du + ' ' + chezMot);
      etape(); var ip = $('#qz-prenom'); if (ip && !('ontouchstart' in window)) ip.focus({ preventScroll: true });
    } else if (b.hasAttribute('data-quand')) {
      T.quand = +b.getAttribute('data-quand');
      $$('[data-quand]', quiz).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      couvLigne(couvT, 'g', QUAND[T.quand][1]);
    } else if (b.id === 'qz-fin') {
      T.n = 3; couvMast(couvT, T.prenom || 'Vous'); couvT.classList.add('finie'); etape();
      if (window.innerWidth < 900 && lenis) lenis.scrollTo($('.jeu-test'), { offset: -80, duration: 0.9 });
    } else if (b.hasAttribute('data-retour')) {
      var r = +b.getAttribute('data-retour');
      if (r === 9) { T = { f: null, o: null, prenom: '', quand: null, n: 0 }; couvT.classList.remove('finie'); couvPhoto(couvT, src('b-test', true)); couvMast(couvT, 'Vous'); couvLigne(couvT, 'k', 'Spécial vous'); couvLigne(couvT, 't', 'Le soin qui vous va'); couvLigne(couvT, 's', 'Trois questions, et la une est à vous'); couvLigne(couvT, 'g', nom); }
      else T.n = r;
      etape();
    }
  });
  etape();

  /* ================= OFFRIR ================= */
  var cad = { soin: cadeauxSoins[0].k, montant: '', vig: 'cad1', pour: '', de: '', mot: '' };
  var couvC = $('#couv-cad'), fC = $('#cad-form');
  function majCadeau() {
    var quoi = cad.soin === 'montant' ? (cad.montant ? 'Un bon de ' + cad.montant + ' €' : 'Un bon du montant de votre choix') : SOIN[cad.soin].t;
    couvLigne(couvC, 't', quoi);
    couvLigne(couvC, 'k', cad.de ? 'Offert par ' + cad.de : 'Offert');
    couvLigne(couvC, 'm', cad.mot ? '« ' + cad.mot + ' »' : '');
    var corps = sal('je voudrais offrir un bon cadeau' + (cad.pour ? ' à ' + cad.pour : '') + ' : ' + (cad.soin === 'montant' ? (cad.montant ? 'un bon de ' + cad.montant + ' €' : 'un bon d’un montant à définir') : SOIN[cad.soin].a) + '.' + (cad.mot ? ' Le mot sur le bon : « ' + cad.mot + ' ».' : '') + (cad.de ? ' De la part de ' + cad.de + '.' : '') + ' Comment le régler et le récupérer ? Merci !');
    var s = $('#cad-sms'), m = $('#cad-mail');
    if (s) s.href = lienSms(corps); if (m) m.href = lienMail('Bon cadeau', corps);
    if (!calme) { couvC.classList.remove('brille'); void couvC.offsetWidth; couvC.classList.add('brille'); }
  }
  var tMast = null;
  fC.addEventListener('input', function (ev) {
    var n = ev.target.name; if (!n) return;
    cad[n] = ev.target.value.trim();
    if (n === 'montant') { cad.montant = cad.montant.replace(/[^\d]/g, ''); }
    if (n === 'pour') { clearTimeout(tMast); tMast = setTimeout(function () { couvMast(couvC, cad.pour || 'Pour toi'); }, 120); }
    majCadeau();
  });
  fC.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-cad]');
    if (b) { cad.soin = b.getAttribute('data-cad'); $$('[data-cad]', fC).forEach(function (x) { x.classList.toggle('actif', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); $('.montant', fC).hidden = cad.soin !== 'montant'; majCadeau(); return; }
    var v = ev.target.closest('[data-vig]');
    if (v) { cad.vig = v.getAttribute('data-vig'); $$('[data-vig]', fC).forEach(function (x) { x.classList.toggle('actif', x === v); x.setAttribute('aria-pressed', x === v ? 'true' : 'false'); }); couvPhoto(couvC, src(cad.vig, true)); majCadeau(); }
  });
  majCadeau();

  /* ================= RENDEZ-VOUS ================= */
  var R = { j: null, m: null }, fR = $('#rdv-form');
  var MOMENTS = ['le matin', 'à midi', 'l’après-midi', 'en fin de journée'];
  function lettre() {
    var lt = $('#lt-txt'); if (!lt) return;
    var v = function (n) { var x = fR.elements[n]; return x ? x.value.trim() : ''; };
    var soins = SEL.map(function (k) { return SOIN[k] ? SOIN[k].a : ''; }).filter(Boolean);
    var liste = soins.length ? (soins.length === 1 ? soins[0] : soins.slice(0, -1).join(', ') + ' et ' + soins[soins.length - 1]) : '';
    var jour = R.j === null ? '' : R.j < 0 ? 'le jour m’importe peu' : 'plutôt le ' + JOURS[JOURS_RDV[R.j].getDay()] + ' ' + JOURS_RDV[R.j].getDate() + ' ' + MOIS[JOURS_RDV[R.j].getMonth()];
    var corps = (prenom ? prenom + ',\n' : '') + maj((v('prenom') ? 'je suis ' + v('prenom') + ' et ' : '') + 'j’aimerais prendre rendez-vous' + (liste ? ' pour ' + liste : '') + (domicile && v('commune') ? ', chez moi à ' + v('commune') : '') + '.') +
      (jour || R.m !== null ? '\nDe préférence : ' + [jour, R.m !== null ? MOMENTS[R.m] : ''].filter(Boolean).join(', ') + '.' : '') + (v('mot') ? '\n' + v('mot') : '') + '\nMerci !';
    var html = corps.split('\n').map(function (l) { return '<p>' + e(l) + '</p>'; }).join('');
    if (!liste) html = html.replace(/(j|J)’aimerais prendre rendez-vous/, '$1’aimerais prendre rendez-vous <span class="trou">pour quel soin ?</span>');
    lt.innerHTML = html;
    var s = $('#rdv-sms'), m = $('#rdv-mail');
    if (s) s.href = lienSms(corps); if (m) m.href = lienMail('Demande de rendez-vous', corps);
  }
  fR.addEventListener('input', lettre);
  fR.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-jour]');
    if (b) { R.j = +b.getAttribute('data-jour'); $$('[data-jour]', fR).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); lettre(); return; }
    var m = ev.target.closest('[data-moment]');
    if (m) { R.m = +m.getAttribute('data-moment'); $$('[data-moment]', fR).forEach(function (x) { x.setAttribute('aria-pressed', x === m ? 'true' : 'false'); }); lettre(); }
  });
  lettre();

  /* ouvert maintenant, recalculé chaque minute */
  setInterval(function () { var x = etatTxt(); $$('[data-etat]').forEach(function (p) { p.textContent = x.txt; p.classList.toggle('ouvert', x.ouvert); }); }, 60000);

  /* ================= première page, calage des noms de titre ================= */
  var depart = (location.hash || '#une').slice(1);
  activer(ids.indexOf(depart) >= 0 ? depart : 'une');
  var calerTout = function () { caler(document); if (lenis) lenis.resize(); };
  var tR = null;
  window.addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(function () { calerTout(); majBande(); }, 120); });
  var polices = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  caler(document);
  polices.then(calerTout);
  if (document.fonts) document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', calerTout);

  /* ================= l'ouverture : la une sort des presses ================= */
  /* Les trois encres (cyan, magenta, jaune) de la photo de la une arrivent décalées puis se calent l'une sur l'autre,
     le nom se tire de gauche à droite comme sous le rouleau, la barre de contrôle d'impression se remplit,
     puis le noir s'ouvre comme un magazine et la une est là, à sa place exacte. */
  var ouv = H.classList.contains('ouverture') && courante === 'une';
  if (!ouv) { H.classList.remove('ouverture'); H.classList.add('ouvert'); return; }
  var mParam = /[?&]ouverture=([\d.]+)/.exec(QS), fige = mParam ? parseFloat(mParam[1]) : null;
  var cadre = $('.une-cadre'), phUne = $('.une-ph img'), mastUne = $('.une-mast');
  B.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="encre-c" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>' +
    '<filter id="encre-m" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 1 0 0 0  0 0 0 0 1  0 0 0 1 0"/></filter>' +
    '<filter id="encre-j" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 1 0 0  0 0 0 1 0"/></filter></svg>' +
    '<div class="presse" aria-hidden="true"><div class="pr-g"></div><div class="pr-d"></div><div class="pr-cadre"><div class="pr-papier"></div><img class="pr-c" alt=""><img class="pr-m" alt=""><img class="pr-j" alt=""></div><div class="pr-mast"></div>' +
    '<div class="pr-barre"><i></i><i></i><i></i><i></i><i></i></div></div>');
  var presse = $('.presse'), prCadre = $('.pr-cadre', presse), prMast = $('.pr-mast', presse);
  var plaques = $$('.pr-cadre img', presse), cases = $$('.pr-barre i', presse);
  var url = phUne ? (phUne.currentSrc || phUne.src) : '';
  plaques.forEach(function (p) { p.src = url; });
  function placer() {
    var r = cadre.getBoundingClientRect(), r2 = phUne ? phUne.parentNode.getBoundingClientRect() : r;
    prCadre.style.cssText = 'left:' + r2.left + 'px;top:' + r2.top + 'px;width:' + r2.width + 'px;height:' + r2.height + 'px';
    var rm = mastUne.getBoundingClientRect();
    prMast.innerHTML = mastUne.innerHTML; prMast.style.cssText = 'left:' + rm.left + 'px;top:' + rm.top + 'px;width:' + rm.width + 'px;height:' + rm.height + 'px';
    var rb = $('.pr-barre', presse); rb.style.left = r2.left + 'px'; rb.style.width = Math.min(r2.width, 260) + 'px'; rb.style.top = Math.min(r2.bottom + 10, window.innerHeight - 24) + 'px';
    if (r2.bottom + 30 > window.innerHeight) rb.style.top = (r2.bottom - 26) + 'px';
  }
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var douce = function (x) { return 1 - Math.pow(1 - x, 3); };
  var D = Math.min(window.innerWidth, 900) * 0.05;
  function rendre(p, q) {
    var a = douce(cl(p / 0.8));
    var d = (1 - a) * D;
    plaques[0].style.transform = 'translate3d(' + (-d) + 'px,' + (-d * 0.5) + 'px,0)'; plaques[0].style.opacity = cl(p / 0.2);
    plaques[1].style.transform = 'translate3d(' + d + 'px,' + (d * 0.3) + 'px,0)'; plaques[1].style.opacity = cl((p - 0.1) / 0.2);
    plaques[2].style.transform = 'translate3d(' + (d * 0.2) + 'px,' + d + 'px,0)'; plaques[2].style.opacity = cl((p - 0.2) / 0.2);
    var t = douce(cl((p - 0.3) / 0.6));
    prMast.style.clipPath = 'inset(-10% ' + ((1 - t) * 100).toFixed(1) + '% -10% 0)';
    cases.forEach(function (c, i) { c.classList.toggle('plein', p >= (i + 1) / 5 - 0.001); });
    var o = douce(cl(q));
    $('.pr-g', presse).style.transform = 'translate3d(' + (-o * 101) + '%,0,0)';
    $('.pr-d', presse).style.transform = 'translate3d(' + (o * 101) + '%,0,0)';
    $('.pr-barre', presse).style.opacity = 1 - cl(q * 3);
    prCadre.style.opacity = prMast.style.opacity = q > 0.85 ? 1 - (q - 0.85) / 0.15 : 1;
  }
  polices.then(function () { caler(document); placer(); });
  placer(); rendre(0, 0);
  if (fige !== null) {
    polices.then(function () { setTimeout(function () { caler(document); placer(); if (fige <= 1) rendre(fige, 0); else { rendre(1, fige - 1); if (fige - 1 > 0.25) H.classList.add('ouvert'); } }, 60); });
    return;
  }
  var pret = false, t0 = performance.now();
  var attendre = [polices];
  if (phUne && phUne.decode) attendre.push(phUne.decode().catch(function () {}));
  Promise.all(attendre).then(function () { pret = true; });
  setTimeout(function () { pret = true; }, 2300);
  var tq = 0;
  function tic(t) {
    var p = (t - t0) / 1150;
    if (!pret || t - t0 < 800) p = Math.min(p, 0.94);
    p = Math.min(p, 1);
    if (p >= 1) {
      if (!tq) { tq = t; placer(); H.classList.add('ouvert'); }
      var q = (t - tq) / 700;
      rendre(1, Math.min(q, 1));
      if (q >= 1) { presse.parentNode.removeChild(presse); H.classList.remove('ouverture'); return; }
    } else rendre(p, 0);
    requestAnimationFrame(tic);
  }
  requestAnimationFrame(tic);
})();

/* 10/12, passe qualité : FAQ qui s'ouvrent et se ferment en glissant (plus d'ouverture brutale),
   et espaces insécables devant : ; ? ! » (plus de ponctuation seule en début de ligne au téléphone). */
(function () {
  var SEL = '.q summary';
  function insecables() {
    if (!document.body) return;
    var tw = document.createTreeWalker(document.body, 4), n, l = [];
    while ((n = tw.nextNode())) l.push(n);
    l.forEach(function (t) {
      if (!t.parentNode || /SCRIPT|STYLE|TEXTAREA/.test(t.parentNode.nodeName)) return;
      var v = t.nodeValue, w = v.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
      if (w !== v) t.nodeValue = w;
    });
  }
  if (document.readyState === 'complete') insecables(); else window.addEventListener('load', insecables);
  setTimeout(insecables, 1600);
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest(SEL);
    if (!s || !s.parentNode || s.parentNode.tagName !== 'DETAILS') return;
    ev.preventDefault();
    var d = s.parentNode;
    if (d._glisse) return;
    var r = d.querySelector(':scope > .acc-r');
    if (!r) { r = document.createElement('div'); r.className = 'acc-r'; r.style.display = 'flow-root'; while (s.nextSibling) r.appendChild(s.nextSibling); d.appendChild(r); }
    d._glisse = true;
    r.style.overflow = 'hidden';
    var fin = function () { r.style.height = ''; r.style.overflow = ''; r.style.transition = ''; r.style.opacity = ''; d.classList.remove('acc-ferme'); d._glisse = false; };
    if (!d.open) {
      d.open = true;
      var h = r.scrollHeight;
      r.style.height = '0px'; r.style.opacity = '0'; r.offsetHeight;
      r.style.transition = 'height .55s cubic-bezier(.25,.8,.25,1), opacity .5s ease .08s';
      r.style.height = h + 'px'; r.style.opacity = '1';
      setTimeout(fin, 580);
    } else {
      d.classList.add('acc-ferme');
      r.style.height = r.scrollHeight + 'px'; r.offsetHeight;
      r.style.transition = 'height .45s cubic-bezier(.4,0,.2,1), opacity .3s ease';
      r.style.height = '0px'; r.style.opacity = '0';
      setTimeout(function () { d.open = false; fin(); }, 470);
    }
  });
})();
