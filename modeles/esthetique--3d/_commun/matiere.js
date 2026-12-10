// Famille « esthétique », DA « La matière » (archétype 3D, Kazura, 05/12/2026).
// Script classique (sans module) : il écrit toute la page à partir de window.FICHE, puis charge la scène 3D
// (matiere3d.js, module ES) si WebGL est là et que la page est servie en http. Sans WebGL, ou ouverte depuis le disque
// (file://, où les modules ne se chargent pas), la page reste complète : de vraies photos prennent la place de la scène.
// Toujours animé : le réglage « réduire les animations » du système n'est jamais lu ; ?calme=1 coupe le mouvement,
// ?sansbonjour saute l'ouverture, ?sans3d force la page sans scène.
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, '').replace(/^33/, '0'); }
  function minus(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function liste(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
  function sansAccent(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  // un titre découpé en mots qui montent un à un (un mot ne se coupe jamais)
  function mots(html) {
    var out = [], i = 0;
    String(html).replace(/ ([?!:;»])/g, "\u202f$1").split(/[ \t\n\r]+/).forEach(function (w) {
      if (!w) return;
      out.push('<span class="m"><span style="--i:' + (i++) + '">' + w + '</span></span>');
    });
    return out.join(' ');
  }
  function titre(tag, html, cls) { return '<' + tag + ' class="t mots ' + (cls || '') + '">' + mots(html) + '</' + tag + '>'; }
  function lab(t, cls) { return '<p class="lab rv ' + (cls || '') + '">' + t + '</p>'; }

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre institut', ville = F.ville || '', metier = F.metier || 'Esthéticienne';
  var prenom = F.prenom || '';
  var mt = sansAccent(metier);
  var domicile = !!F.domicile || /domicile/.test(mt);
  var estInstitut = /institut/.test(mt);
  var specCils = /cil|sourcil|regard/.test(mt);
  var communes = F.communes || [];
  var horaires = F.horaires || [];
  var tel = chiffres(F.mobile || F.fixe);
  var telTxt = F.mobile || F.fixe || '';
  var mail = F.mail || '';
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var VSLOTS = F.vosSlots || [];
  var pierre = H.getAttribute('data-pierre') || 'basalte';
  var dispo = /disp-b/.test(H.className) ? 'b' : 'a';
  var aLieu = estInstitut ? 'à l’institut' : 'au salon';
  var auj = new Date();

  /* ================= les soins, famille par famille, et leur matière ================= */
  function dur(m) { if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); }
  var FAM = {
    visage: { t: 'Soins du visage', c: 'Visage', st: 'visage', mot: 'Crème', matiere: 'Sérum et crème', essai: 'la crème s’étale', titre: 'Le visage, à la crème et au <em>geste lent</em>.',
      intro: 'Chaque soin commence par un regard sur votre peau et quelques questions. Viennent ensuite le nettoyage, le gommage, le masque, et un modelage qui détend les traits. Les textures changent avec votre peau du jour : un sérum fluide, une crème riche, un masque frais.', l: [
      { k: 'v-decouverte', t: 'Soin découverte', d: 'Un premier soin pour faire connaissance avec votre peau : nettoyage, gommage doux, masque adapté et modelage.', m: 45, a: 'un soin découverte' },
      { k: 'v-hydra', t: 'Soin hydratant', d: 'Pour les peaux qui tiraillent : des textures riches, un masque crème et un modelage lent.', m: 60, a: 'un soin hydratant' },
      { k: 'v-purif', t: 'Soin purifiant', d: 'Pour les peaux mixtes à grasses : nettoyage en profondeur, vapeur, extraction douce, masque à l’argile.', m: 60, a: 'un soin purifiant' },
      { k: 'v-eclat', t: 'Soin éclat', d: 'Pour un teint fatigué, avant une fête ou au changement de saison.', m: 50, a: 'un soin éclat' },
      { k: 'v-modelage', t: 'Modelage du visage et de la nuque', d: 'Des gestes lents sur le visage, la nuque et les épaules, pour relâcher les traits.', m: 30, a: 'un modelage du visage' }] },
    cils: { t: 'Cils et sourcils', c: 'Regard', st: 'regard', mot: 'Teinte', matiere: 'Pigments et teintes', essai: 'la teinte se pose', titre: 'Le regard se dessine <em>au millimètre</em>.',
      intro: 'Une forme de sourcil qui va à votre visage, une couleur naturelle, une courbe qui tient. On regarde ensemble, on dessine, puis on pose la teinte, nuance après nuance.', l: [
      { k: 'c-restruct', t: 'Restructuration des sourcils', d: 'On dessine ensemble la forme qui vous va, puis on épile à la pince et à la cire.', m: 20, a: 'une restructuration des sourcils' },
      { k: 'c-teinture', t: 'Teinture des cils ou des sourcils', d: 'Une couleur qui densifie le regard, sans mascara.', m: 20, a: 'une teinture des cils ou des sourcils' },
      { k: 'c-rehauss', t: 'Rehaussement de cils', d: 'Vos cils naturels sont recourbés et teintés : le regard s’ouvre pour plusieurs semaines.', m: 60, a: 'un rehaussement de cils' },
      { k: 'c-ext', t: 'Extensions de cils, pose complète', d: 'Une pose cil à cil, effet naturel ou plus intense, selon vos envies.', m: 120, a: 'une pose d’extensions de cils' },
      { k: 'c-rempl', t: 'Remplissage des extensions', d: 'Toutes les trois semaines environ, pour garder un regard fourni.', m: 60, a: 'un remplissage des extensions' }] },
    mariee: { t: 'Maquillage et mariée', c: 'Maquillage', st: 'regard', mot: 'Poudre', matiere: 'Poudres et nuances', essai: 'la poudre s’étire en nuance', titre: 'Le teint juste, pour les jours <em>qui comptent</em>.',
      intro: 'On cherche la nuance sur votre peau, à la lumière du jour, avant de poser quoi que ce soit. Pour un mariage, on fait un essai quelques semaines avant, photos de la robe et de la coiffure à l’appui.', l: [
      { k: 'm-jour', t: 'Maquillage jour ou soirée', d: 'Un teint lumineux, un regard travaillé, pour une fête, une photo ou un rendez-vous.', m: 45, a: 'un maquillage' },
      { k: 'm-essai', t: 'Essai maquillage de mariée', d: 'Le teint, le regard, la bouche : on cherche ensemble, et l’on note tout pour le jour J.', m: 60, a: 'un essai maquillage de mariée' },
      { k: 'm-mariee', t: 'Maquillage de la mariée, le jour J', d: 'Le maquillage choisi à l’essai, posé pour tenir du matin à la soirée.', m: 60, a: 'le maquillage de mariée du jour J' },
      { k: 'm-proches', t: 'Maquillage des proches', d: 'Mère, témoins, demoiselles d’honneur : chacune à son tour, le même jour.', m: 40, a: 'un maquillage pour des proches' },
      { k: 'm-cours', t: 'Cours d’automaquillage', d: 'Les gestes et les produits qui vous vont, pour vous maquiller seule chez vous.', m: 60, a: 'un cours d’automaquillage' }] },
    epilation: { t: 'Épilations', c: 'Épilation', st: 'cire', mot: 'Cire', matiere: 'Cire tiède', essai: 'la cire coule', tableau: true, titre: 'La cire coule, tiède, puis <em>tout est net</em>.',
      intro: 'À la cire, tiède ou chaude selon la zone et votre peau. On vérifie la température sur le poignet, on pose dans le sens du poil, on retire d’un geste, et l’on finit toujours par un soin apaisant.', l: [
      { k: 'e-sourcils', t: 'Sourcils', m: 15, a: 'une épilation des sourcils' },
      { k: 'e-levre', t: 'Lèvre ou menton', m: 10, a: 'une épilation de la lèvre ou du menton' },
      { k: 'e-aisselles', t: 'Aisselles', m: 10, a: 'une épilation des aisselles' },
      { k: 'e-bras', t: 'Bras', m: 20, a: 'une épilation des bras' },
      { k: 'e-maillot', t: 'Maillot simple', m: 15, a: 'une épilation du maillot simple' },
      { k: 'e-echancre', t: 'Maillot échancré', m: 20, a: 'une épilation du maillot échancré' },
      { k: 'e-integral', t: 'Maillot intégral', m: 30, a: 'une épilation du maillot intégral' },
      { k: 'e-demi', t: 'Demi-jambes', m: 20, a: 'une épilation des demi-jambes' },
      { k: 'e-jambes', t: 'Jambes entières', m: 40, a: 'une épilation des jambes entières' }] },
    corps: { t: 'Soins du corps', c: 'Corps', st: 'huile', mot: 'Huile', matiere: 'Huile, sucre et pierres', essai: 'l’huile glisse', titre: 'Le corps, à l’huile tiède et au <em>rythme lent</em>.',
      intro: 'Un grain de sucre pour gommer, une huile tiède pour nourrir, des gestes amples pour relâcher. La cabine est chauffée, le linge est chaud, et rien ne presse.', l: [
      { k: 'k-gommage', t: 'Gommage du corps', d: 'Un grain fin retire les peaux mortes, puis une huile nourrit : la peau est lisse et douce.', m: 30, a: 'un gommage du corps' },
      { k: 'k-modelage', t: 'Modelage relaxant', d: 'Des gestes lents et enveloppants à l’huile tiède, du dos aux pieds.', m: 60, a: 'un modelage relaxant' },
      { k: 'k-envel', t: 'Enveloppement', d: 'Un masque crème ou argile sur tout le corps, et un temps de pause au chaud.', m: 45, a: 'un enveloppement' },
      { k: 'k-dos', t: 'Soin du dos', d: 'Nettoyage, gommage et masque sur la zone qu’on ne soigne jamais soi-même.', m: 45, a: 'un soin du dos' },
      { k: 'k-jambes', t: 'Jambes légères', d: 'Un modelage qui remonte des chevilles aux cuisses, et une crème fraîche.', m: 30, a: 'un soin jambes légères' }] },
    mains: { t: 'Mains et pieds', c: 'Mains et pieds', st: 'baume', mot: 'Baume', matiere: 'Baume et paraffine', essai: 'le baume fond', titre: 'Des mains et des pieds soignés, <em>sans hâte</em>.',
      intro: 'Des ongles nets, des cuticules soignées, une peau adoucie au baume. Le soin des pieds proposé ici est esthétique : il prend soin de la peau et des ongles, il ne remplace pas un pédicure podologue.', l: [
      { k: 'p-mains', t: 'Beauté des mains', d: 'Limage, cuticules, gommage, modelage au baume, et un vernis si vous le souhaitez.', m: 45, a: 'une beauté des mains' },
      { k: 'p-pieds', t: 'Beauté des pieds', d: 'Bain tiède, limage, cuticules, râpe douce et crème.', m: 60, a: 'une beauté des pieds' },
      { k: 'p-paraf', t: 'Soin des mains à la paraffine', d: 'Les mains enveloppées de paraffine tiède : la peau ressort souple.', m: 20, a: 'un soin à la paraffine' },
      { k: 'p-vernis', t: 'Pose de vernis', d: 'Une couleur nette, posée avec soin, sur des ongles préparés.', m: 15, a: 'une pose de vernis' },
      { k: 'p-semi', t: 'Vernis semi-permanent', d: 'Un vernis qui sèche sous lampe et garde son brillant plusieurs semaines.', m: 45, a: 'un vernis semi-permanent' }] }
  };
  // l'ordre suit la dalle, de gauche à droite : la caméra avance toujours dans le même sens
  var ORDRE = ['visage', 'cils', 'mariee', 'epilation', 'corps', 'mains'];
  var ALIAS = { maquillage: 'mariee', makeup: 'mariee', sourcils: 'cils', regard: 'cils', extensions: 'cils', epil: 'epilation', cire: 'epilation', pieds: 'mains', manucure: 'mains', ongles: 'mains' };
  var fams = (F.prestations || []).map(function (k) { k = String(k).toLowerCase(); return ALIAS[k] || k; }).filter(function (k) { return FAM[k]; });
  if (!fams.length) fams = domicile ? ['visage', 'epilation', 'cils', 'mains', 'mariee'] : ['visage', 'epilation', 'cils', 'corps', 'mains'];
  if (specCils && fams.indexOf('cils') < 0) fams.push('cils');
  fams = ORDRE.filter(function (k) { return fams.indexOf(k) >= 0; });
  var SOIN = {};
  fams.forEach(function (f) { FAM[f].l.forEach(function (s) { s.fam = f; SOIN[s.k] = s; }); });

  /* ================= les photos ================= */
  var AUX_VOS = {};
  VSLOTS.forEach(function (s, i) { if (VOS[i]) AUX_VOS[s] = VOS[i]; });
  function src(slot, petit) {
    if (AUX_VOS[slot]) return { f: '' + AUX_VOS[slot].f, vos: true, l: AUX_VOS[slot].l, h: AUX_VOS[slot].h };
    var k = PH[slot]; if (!k) return null;
    return { f: '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp', vos: false, jeu: petit ? '' : ' srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="(max-width: 700px) 92vw, 45vw"' };
  }
  function cadre(slot, cls, alt, petit) {
    var s = src(slot, petit); if (!s) return '';
    return '<figure class="ph rv-ph ' + (cls || '') + (s.vos ? ' vos' : '') + '" data-solide><span class="ph-i"><img src="' + s.f + '"' + (s.jeu || '') + ' alt="' + e(alt || '') + '" loading="lazy" decoding="async"></span>' +
      (s.vos ? '' : '<figcaption>photo d’illustration</figcaption>') + '</figure>';
  }

  /* ================= horaires : ouvert maintenant, calculé à la minute ================= */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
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
    var now = new Date(), d = now.getDay(), mn = now.getHours() * 60 + now.getMinutes(), a = HR.sem[d];
    for (var i = 0; i < a.length; i++) if (mn >= a[i][0] && mn < a[i][1]) return { ouvert: true, txt: 'Ouvert en ce moment, jusqu’à ' + hFr(a[i][1]) };
    for (var k = 0; k < 8; k++) {
      var dd = (d + k) % 7, ivs = HR.sem[dd];
      for (var j = 0; j < ivs.length; j++) if (k > 0 || ivs[j][0] > mn) return { ouvert: false, txt: 'Fermé pour le moment, ouvre ' + (k === 0 ? 'à ' : k === 1 ? 'demain à ' : JOURS[dd] + ' à ') + hFr(ivs[j][0]) };
    }
    return { ouvert: false, txt: 'Fermé pour le moment' };
  }
  function etatHtml() {
    var x = etat();
    if (x) return '<p class="etat rv' + (x.ouvert ? ' ouvert' : '') + '"><i aria-hidden="true"></i>' + x.txt + '</p>';
    if (domicile) return '<p class="etat rv"><i aria-hidden="true"></i>Sur rendez-vous, à ' + e(ville) + ' et autour</p>';
    return '<p class="etat rv"><i aria-hidden="true"></i>Sur rendez-vous, ' + aLieu + ', ' + e(ville) + '</p>';
  }
  function tableHoraires() {
    if (!horaires.length) return '<dl class="hor vide">' + ['Lundi', 'Mardi au vendredi', 'Samedi', 'Dimanche'].map(function (j) { return '<div><dt>' + j + '</dt><dd>' + ici('à préciser') + '</dd></div>'; }).join('') + '</dl><p class="note">' + ici('Ici, vos horaires d’ouverture') + '</p>';
    var d = new Date().getDay();
    return '<dl class="hor">' + horaires.map(function (l) {
      var k = l.indexOf(':'), j = k < 0 ? l : l.slice(0, k), h = k < 0 ? '' : l.slice(k + 1), r = lireHoraires([l]), a = r && r.connus[d];
      return '<div' + (a ? ' class="auj"' : '') + '><dt>' + e(j.trim()) + (a ? ' <small>aujourd’hui</small>' : '') + '</dt><dd>' + e(h.trim()) + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* ================= les couleurs de la pierre (aussi pour la scène) ================= */
  var TEINTES = {
    basalte: { accent: '#d9a066', poudre: '#c98b76', nuances: ['#e7c2a6', '#c98b76', '#8f5440'], papier: '#f2ebe1', ruban: '#8f3b2c', fond: '#151312' },
    jade: { accent: '#e2bf8c', poudre: '#d6a48a', nuances: ['#efd2bd', '#cf9a7f', '#9b6a52'], papier: '#f1ede4', ruban: '#2f5a4b', fond: '#0d1a16' },
    porphyre: { accent: '#eda89f', poudre: '#d48f8a', nuances: ['#f1c3b8', '#d48f8a', '#9e4f4f'], papier: '#f5ece8', ruban: '#7d2231', fond: '#1a0c0f' },
    ardoise: { accent: '#f2ad7f', poudre: '#d39a7c', nuances: ['#ecc9ae', '#cf9474', '#8e5a43'], papier: '#eef0f1', ruban: '#33475c', fond: '#10151b' },
    albatre: { accent: '#9c4a2e', poudre: '#c9876f', nuances: ['#e9c4ab', '#c9876f', '#8a4a37'], papier: '#fbf7f1', ruban: '#9c4a2e', fond: '#ece4dc' }
  };
  var TE = TEINTES[pierre] || TEINTES.basalte;

  /* ================= les parties de la page ================= */
  var nomLieu = domicile ? 'À domicile' : estInstitut ? 'L’institut' : 'Le salon';
  var PARTIES = ['accueil'].concat(fams, ['lieu', 'cadeau', 'rdv']);
  var MENU = [['accueil', 'Accueil'], [fams[0], 'Les soins'], ['lieu', nomLieu], ['cadeau', 'Bons cadeaux'], ['rdv', 'Rendez-vous']];
  var telLien = tel ? 'href="tel:' + tel + '"' : 'href="#rdv" data-lien="rdv"';
  function lien(id, t, cls) { return '<a class="' + (cls || '') + '" href="#' + id + '" data-lien="' + id + '">' + t + '</a>'; }
  function bt(id, t, cls) { return '<a class="bt ' + (cls || '') + '" href="#' + id + '" data-lien="' + id + '"><span>' + t + '</span></a>'; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  var metierCourt = maj(minus(metier));
  var ouQui = domicile ? metierCourt.replace(/\s*à domicile/i, '') + ' à domicile autour de ' + ville : metierCourt + ' à ' + ville;
  var accroche = F.accroche || (function () {
    var noms = fams.map(function (f) { return { visage: 'soins du visage', cils: 'cils et sourcils', mariee: 'maquillage', epilation: 'épilations', corps: 'soins du corps', mains: 'mains et pieds' }[f]; });
    return maj(liste(noms)) + (domicile ? ', chez vous' : '') + ' : des matières choisies, des gestes précis, et le temps qu’il faut.';
  })();

  /* ---------- l'en-tête ---------- */
  var tete = '<header class="tete" id="tete">' +
    '<p class="apercu">' + '<a class="kz-mini" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '</a>' +
    '<span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<div class="tete-l">' + '<a class="marque" href="#accueil" data-lien="accueil"><span class="marque-n">' + e(nom) + '</span><span class="marque-m">' + e(ouQui) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + MENU.map(function (m) { return lien(m[0], m[1], 'nav-l'); }).join('') + '</nav>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    lien('rdv', 'Rendez-vous', 'bt plein petit tete-rdv') +
    '<button class="menu-b" type="button" aria-expanded="false" aria-controls="menu-tel"><span>Menu</span></button></div></header>' +
    '<div class="menu-tel" id="menu-tel" hidden><nav aria-label="Pages">' + MENU.map(function (m) { return lien(m[0], m[1], 'mt-l'); }).join('') + '</nav>' +
    '<p class="mt-m">' + fams.map(function (f) { return lien(f, FAM[f].mot); }).join('<span aria-hidden="true"> / </span>') + '</p>' +
    '<div class="mt-b">' + (tel ? '<a class="bt plein" ' + telLien + '><span>Appeler ' + e(telTxt) + '</span></a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';

  /* ---------- le fond : la couleur, et le grand mot de la matière derrière la scène ---------- */
  var MOTS = { cadeau: 'Offrir' };
  fams.forEach(function (f) { MOTS[f] = FAM[f].mot; });
  var fond = '<div class="fond" aria-hidden="true"><div class="fond-l"></div>' + PARTIES.map(function (p) {
    var m = MOTS[p]; if (!m) return '';
    return '<span class="mot-fond" data-mot="' + p + '" style="--n:' + m.length + '">' + m + '</span>';
  }).join('') + '</div><div class="scene" id="scene"></div><div class="voile" aria-hidden="true"></div>';

  /* ---------- l'accueil ---------- */
  var citation = F.description ? '<blockquote class="cit rv"><p>« ' + e(F.description) + ' »</p>' + (prenom ? '<footer>' + e(prenom) + '</footer>' : '') + '</blockquote>' : '';
  var vignette = VOS.length ? cadre('acc', 'vignette', 'Photo de ' + nom) : '';
  var accueil = '<section class="partie accueil" id="accueil" data-partie="accueil">' +
    '<div class="acc-t" data-solide>' +
    '<p class="quoi rv">' + e(ouQui) + '</p>' +
    '<h1 class="nom t mots">' + mots(e(nom)) + '</h1>' +
    '<p class="acc-p rv">' + e(accroche) + '</p>' +
    '<div class="acc-b rv">' + bt(fams[0], 'Voir les soins', 'plein') + bt('rdv', 'Prendre rendez-vous', 'creux') + '</div>' +
    etatHtml() + '</div>' +
    '<div class="acc-c" data-solide>' + citation + vignette +
    '<p class="sommaire rv"><span class="lab">La carte, matière par matière</span>' + fams.map(function (f) { return lien(f, '<b>' + FAM[f].mot + '</b><small>' + FAM[f].c + '</small>'); }).join('') + '</p></div>' +
    cadre('repli', 'repli', 'Un soin en cabine') +
    '<p class="indice rv" aria-hidden="true"><i></i>Faites défiler : la lumière passe d’une matière à l’autre</p></section>';

  /* ---------- une partie par famille de soins ---------- */
  function partie(f, i) {
    var x = FAM[f];
    var soins = x.tableau
      ? '<ul class="soins tab">' + x.l.map(function (s) { return '<li class="rv"><span class="s-n">' + s.t + '</span><span class="s-d">' + dur(s.m) + '</span><span class="s-p">' + ici('votre tarif') + '</span><button type="button" class="aj" data-ajout="' + s.k + '" aria-label="Ajouter ' + e(s.a) + ' au rendez-vous">Ajouter</button></li>'; }).join('') + '</ul>'
      : '<ul class="soins">' + x.l.map(function (s) {
        return '<li class="rv"><div class="s-h"><span class="s-n">' + s.t + '</span><span class="s-d">environ ' + dur(s.m) + '</span><span class="s-p">' + ici('votre tarif') + '</span></div><p>' + s.d + '</p>' +
          '<button type="button" class="aj" data-ajout="' + s.k + '" aria-label="Ajouter ' + e(s.a) + ' au rendez-vous">Ajouter au rendez-vous</button></li>';
      }).join('') + '</ul>';
    return '<section class="partie chap" id="' + f + '" data-partie="' + f + '">' +
      '<div class="chap-vide"><p class="essai rv" data-essai><i aria-hidden="true"></i><span class="essai-o">Glissez sur la pierre : ' + x.essai + '.</span><span class="essai-t">Glissez du doigt, de côté, sur la pierre : ' + x.essai + '.</span></p>' + cadre(f + '1', 'repli-g', x.t) + '</div>' +
      '<div class="col" data-solide>' +
      '<p class="lab rv"><b>' + x.t + '</b><span>' + x.matiere + '</span></p>' +
      titre('h2', x.titre, 'grand') +
      '<p class="intro rv">' + x.intro + '</p>' + soins +
      '<p class="note rv">Durées indicatives. ' + ici('Vos tarifs') + ' prendront place en face de chaque soin.</p>' +
      '<div class="duo">' + cadre(f + '1', 'p1', x.t) + cadre(f + '2', 'p2', x.t, true) + '</div>' +
      '</div></section>';
  }

  /* ---------- le lieu : la dalle vue d'en haut ---------- */
  var adresse = F.adresse ? e(F.adresse) + '<br>' + e((F.cp ? F.cp + ' ' : '') + ville) : ici('Ici, votre adresse') + '<br>' + e(ville);
  var itin = F.adresse ? '<a class="lien" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(F.adresse + ' ' + (F.cp || '') + ' ' + ville) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a>' : '';
  var lieuTxt = domicile
    ? '<div class="l-col">' + lab('Où je me déplace') + '<p class="l-g rv">' + (communes.length ? e(ville) + ', ' + e(liste(communes)) : e(ville) + ' et ' + ici('les communes autour, à préciser')) + '</p>' + etatHtml() + '</div>' +
      '<div class="l-col">' + lab('Ce que j’apporte') + '<p class="rv">La table de soin, le linge propre, les produits, la cire et son chauffe-cire, une lampe douce.</p>' + lab('Ce que vous préparez') + '<p class="rv">Une pièce calme et chauffée, un peu de place autour de la table, une prise électrique à côté.</p></div>'
    : '<div class="l-col">' + lab('L’adresse') + '<p class="l-g rv">' + adresse + '</p>' + (itin ? '<p class="rv">' + itin + '</p>' : '') + etatHtml() + '</div>' +
      '<div class="l-col">' + lab('Les horaires') + '<div class="rv">' + tableHoraires() + '</div></div>';
  var galerie = VOS.length >= 4 ? '<div class="galerie">' + VOS.map(function (v, i) { return '<figure class="ph rv-ph vos" style="flex-grow:' + Math.round(v.l / v.h * 100) + ';--fb:' + Math.round(v.l / v.h * 235) + 'px;aspect-ratio:' + v.l + '/' + v.h + '" data-solide><span class="ph-i"><img src="' + v.f + '" alt="Photo de ' + e(nom) + '" loading="lazy" decoding="async"></span></figure>'; }).join('') + '</div>' : '';
  var lieu = '<section class="partie lieu" id="lieu" data-partie="lieu">' +
    '<div class="lieu-vide"><p class="lieu-leg rv">' + (domicile ? 'Le plan de soin, tel qu’il s’installe chez vous' : 'Le plan de soin, vu d’en haut') + '</p></div>' +
    '<div class="lieu-b" data-solide><div class="lieu-in">' +
    '<div class="l-tete">' + lab(nomLieu) + titre('h2', domicile ? 'La cabine vient <em>chez vous</em>.' : 'Une cabine calme, ' + (estInstitut ? 'à ' : 'à ') + e(ville) + '.', 'grand') + '</div>' +
    '<div class="l-grille">' + lieuTxt +
    '<div class="l-col">' + lab('Pour écrire ou appeler') + '<p class="l-g rv">' + (tel ? '<a class="lien" ' + telLien + '>' + e(telTxt) + '</a>' : ici('Ici, votre téléphone')) + '</p>' +
    (mail ? '<p class="rv"><a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    (F.instagram ? '<p class="rv"><a class="lien" href="https://www.instagram.com/' + e(String(F.instagram).replace(/^@/, '')) + '/" target="_blank" rel="noopener">Instagram : @' + e(String(F.instagram).replace(/^@/, '')) + '</a></p>' : '') + '</div></div>' +
    '<div class="l-photos">' + cadre('lieu1', 'lp1', domicile ? 'Un soin à domicile' : 'La cabine') + cadre('lieu2', 'lp2', 'Le linge et les produits', true) + cadre('lieu3', 'lp3', 'Un moment de calme', true) + '</div>' +
    (galerie ? '<div class="l-gal">' + lab('En images') + galerie + '</div>' : '') +
    '</div></div></section>';

  /* ---------- le bon cadeau ---------- */
  var mois = auj.getMonth();
  var occ = mois >= 10 ? 'Noël' : mois === 1 ? 'La Saint-Valentin' : (mois === 4 || mois === 5) ? 'La fête des mères' : 'Un anniversaire';
  var OCC = [occ, 'Un anniversaire', 'Un merci', 'Pour le plaisir'].filter(function (x, i, a) { return a.indexOf(x) === i; });
  var optSoins = fams.map(function (f) { return '<optgroup label="' + FAM[f].t + '">' + FAM[f].l.map(function (s) { return '<option value="' + s.k + '">' + s.t + '</option>'; }).join('') + '</optgroup>'; }).join('');
  var cadeau = '<section class="partie cadeau" id="cadeau" data-partie="cadeau"><div class="chap-vide"></div>' +
    '<div class="col" data-solide>' + lab('<b>Bons cadeaux</b><span>Imprimé sur la carte</span>') +
    titre('h2', 'Offrir une heure, <em>pas un objet</em>.', 'grand') +
    '<p class="intro rv">Un soin ou un montant, un mot de votre main : le bon s’imprime sur la carte posée sur la pierre, ' + (domicile ? 'je le prépare' : 'l’institut le prépare') + ' pour vous.</p>' +
    '<form class="form" id="f-cadeau" autocomplete="off" novalidate>' +
    '<div class="deux"><label class="champ rv"><span>Pour</span><input name="pour" maxlength="40" placeholder="Son prénom"></label>' +
    '<label class="champ rv"><span>De la part de</span><input name="de" maxlength="40" placeholder="Votre prénom"></label></div>' +
    '<label class="champ rv"><span>Le soin</span><select name="soin"><option value="">Un soin de son choix</option>' + optSoins + '</select></label>' +
    '<fieldset class="rv"><legend>L’occasion</legend><div class="choix">' + OCC.map(function (o, i) { return '<label class="opt"><input type="radio" name="occ" value="' + e(o) + '"' + (i === 0 ? ' checked' : '') + '><span>' + o + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<label class="champ rv"><span>Un mot sur la carte</span><input name="mot" maxlength="90" placeholder="Pour souffler un peu"></label>' +
    '<div class="carte-dom" aria-hidden="true"><div class="cd-in"><p class="cd-l">Bon cadeau</p><p class="cd-n">' + e(nom) + '</p><p class="cd-s"></p><p class="cd-p"></p><p class="cd-d"></p><p class="cd-m"></p></div></div>' +
    '<div class="envoi rv"><a class="bt plein" id="cad-sms" href="#"><span>Demander par SMS</span></a>' + (mail ? '<a class="bt creux" id="cad-mail" href="#"><span>Par e-mail</span></a>' : '') + '</div>' +
    '<p class="note rv">' + ici('Ici, la durée de validité du bon') + '. Le message s’ouvre sur votre téléphone, prêt à être envoyé.</p>' +
    '</form>' + cadre('cadeau1', 'p-cad', 'Un moment offert', true) + '</div></section>';

  /* ---------- le rendez-vous ---------- */
  var MOMENTS = ['Le matin', 'À midi', 'L’après-midi', 'En fin de journée'];
  function prochainsJours() {
    var out = [], d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + 1);
    for (var n = 0; out.length < 10 && n < 21; n++) {
      var j = d.getDay(), ok = HR ? HR.sem[j].length > 0 : j !== 0;
      if (ok) out.push({ v: JOURS[j] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()], c: JC[j], n: d.getDate() });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  var JP = prochainsJours();
  var QR = [
    ['Faut-il venir maquillée ?', 'Non, au contraire : pour un soin du visage, venez la peau nue si vous le pouvez. Pour un maquillage, une peau propre et hydratée suffit.'],
    ['Combien de temps avant une épilation ?', 'Laissez pousser le poil deux à trois semaines, environ quelques millimètres. Évitez le soleil et les gommages juste avant et juste après.'],
    ['Et si ma peau réagit facilement ?', 'Dites-le en prenant rendez-vous : on adapte les textures, la température de la cire et la durée de pose.'],
    ['Puis-je annuler ou décaler ?', 'Bien sûr. Prévenez le plus tôt possible par message, pour que le créneau profite à quelqu’un d’autre.']
  ];
  var rdv = '<section class="partie rdv" id="rdv" data-partie="rdv"><div class="chap-vide"></div>' +
    '<div class="col" data-solide>' + lab('<b>Rendez-vous</b><span>Les matières s’allument</span>') +
    titre('h2', 'Votre <em>créneau</em>.', 'grand') +
    '<p class="intro rv">Vos soins (leurs matières s’allument sur la pierre), deux ou trois jours qui vous arrangent, un moment de la journée : ' + (domicile ? 'je vous réponds' : 'on vous répond') + ' pour fixer l’heure.</p>' +
    '<form class="form" id="f-rdv" autocomplete="off" novalidate>' +
    '<fieldset class="rv"><legend>Vos soins</legend><div class="rdv-soins">' + fams.map(function (f) {
      return '<div class="rs-f"><p class="rs-t">' + FAM[f].c + '</p><div class="choix">' + FAM[f].l.map(function (s) { return '<label class="opt"><input type="checkbox" name="soin" value="' + s.k + '"><span>' + s.t + '</span></label>'; }).join('') + '</div></div>';
    }).join('') + '</div></fieldset>' +
    '<p class="total rv" id="rdv-total" aria-live="polite">Aucun soin choisi pour l’instant.</p>' +
    '<fieldset class="rv"><legend>Les jours qui vous arrangent</legend><div class="jours">' + JP.map(function (j) { return '<label class="jour"><input type="checkbox" name="jour" value="' + e(j.v) + '"><span><small>' + j.c + '</small><b>' + j.n + '</b></span></label>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="rv"><legend>Le moment</legend><div class="choix">' + MOMENTS.map(function (m, i) { return '<label class="opt"><input type="radio" name="moment" value="' + e(m) + '"' + (i === 0 ? ' checked' : '') + '><span>' + m + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<div class="deux"><label class="champ rv"><span>Votre prénom</span><input name="prenom" maxlength="40" autocomplete="given-name"></label>' +
    '<label class="champ rv"><span>Première visite ?</span><select name="premiere"><option value="">Je préfère ne pas le dire</option><option>Oui, c’est la première fois</option><option>Non, je suis déjà venue</option></select></label></div>' +
    (domicile ? '<label class="champ rv"><span>Votre commune</span><input name="commune" maxlength="50"></label>' : '') +
    '<label class="champ rv"><span>Un mot (facultatif)</span><textarea name="mot" rows="2" maxlength="300" placeholder="Une peau qui réagit vite, une question, une date à ne pas manquer"></textarea></label>' +
    '<div class="apercu-msg rv"><p class="lab">Votre message</p><p id="rdv-msg"></p></div>' +
    '<div class="envoi rv">' + (tel ? '<a class="bt plein" id="rdv-sms" href="#"><span>Envoyer par SMS</span></a>' : '') + (mail ? '<a class="bt creux" id="rdv-mail" href="#"><span>Par e-mail</span></a>' : '') +
    (tel ? '<a class="bt creux" ' + telLien + '><span>Appeler</span></a>' : '') + (!tel && !mail ? '<p class="note">' + ici('Ici, votre téléphone et votre e-mail') + '</p>' : '') + '</div>' +
    '<p class="note rv">Le message s’ouvre sur votre téléphone, prêt à être envoyé.</p></form>' +
    '<div class="faq">' + lab('Avant de venir') + QR.map(function (q) { return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>' +
    '</div></section>';

  /* ---------- le pied de page ---------- */
  var credits = (F.credits || []);
  var pied = '<footer class="pied" id="pied" data-solide><div class="pied-in">' +
    '<p class="pied-nom">' + e(nom) + '</p>' +
    '<div class="pied-g"><div>' + lab('Les pages') + '<p class="pied-l">' + MENU.map(function (m) { return lien(m[0], m[1]); }).join('') + '</p></div>' +
    '<div>' + lab('Et toutes celles que vous voudrez') + '<p>Votre site peut avoir autant de pages que vous le souhaitez. Par exemple :</p><p class="pied-idees">La marque de soins de ' + (domicile ? 'votre trousse' : 'l’institut') + ', les soins de la saison, le carnet de conseils, les soins pour les hommes, l’équipe, les questions fréquentes.</p></div>' +
    '<div>' + lab('Contact') + '<p>' + (tel ? '<a class="lien" ' + telLien + '>' + e(telTxt) + '</a><br>' : '') + (mail ? '<a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a><br>' : '') + e(ouQui) + '</p></div></div>' +
    '<p class="pied-c">' + (credits.length ? 'Photos d’illustration, à remplacer par les vôtres : ' + e(credits.join(', ')) + ' (Pexels). ' : '') + 'La scène de pierre et de matières est dessinée en code, en temps réel.</p>' +
    '<div class="pied-bas"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a><p class="pied-q">Cette maquette vous plaît ? Répondez simplement au message.</p></div>' +
    '</div></footer>';

  /* ---------- l'ouverture (07/12 : plus de volet Bonjour, voir « l'ouverture » plus bas) ---------- */
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  var OUV = H.classList.contains('ouverture') && !CALME;

  document.body.insertAdjacentHTML('afterbegin', tete + fond + '<main id="haut">' + accueil + fams.map(partie).join('') + lieu + cadeau + rdv + '</main>' + pied);

  /* ================= la scène 3D (ou son repli) ================= */
  var MAT = window.MATIERE = {
    p: 0, parties: PARTIES, pierre: pierre, dispo: dispo, calme: CALME, visible: true, ouverture: OUV,
    accent: TE.accent, poudre: TE.poudre, nuances: TE.nuances, papier: TE.papier, ruban: TE.ruban,
    carte: { nom: nom }, carteV: 0, allumes: [], scenePleine: false,
    policeTitre: getComputedStyle(H).getPropertyValue('--titre-canvas').trim() || 'serif', policeCorps: '"Instrument Sans", sans-serif', policeMono: '"IBM Plex Mono", monospace'
  };
  function repli() { H.classList.add('sans3d'); H.classList.remove('avec3d'); MAT.scenePleine = false; }
  MAT.echec = repli;
  MAT.pret = function () { H.classList.add('scene-prete'); };
  var gl = null;
  try { var cv = document.createElement('canvas'); gl = cv.getContext('webgl2') || cv.getContext('webgl'); } catch (x) { gl = null; }
  if (!gl || location.protocol === 'file:' || /[?&]sans3d/.test(Q)) repli();
  else {
    H.classList.add('avec3d'); MAT.scenePleine = true;
    var sc = document.createElement('script'); sc.type = 'module'; sc.src = '../_commun/matiere3d.js';
    sc.onerror = repli; document.body.appendChild(sc);
    setTimeout(function () { if (!H.classList.contains('scene-prete')) repli(); }, 12000);
  }

  /* ================= le défilement doux et la position dans le récit ================= */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  var secs = $$('[data-partie]'), hauts = [], tailles = [], piedHaut = 1e9, vh = innerHeight;
  function mesurer() {
    vh = innerHeight;
    var y = scrollY;
    hauts = secs.map(function (s) { return s.getBoundingClientRect().top + y; });
    tailles = secs.map(function (s) { return s.offsetHeight; });
    piedHaut = $('#pied').getBoundingClientRect().top + y;
    surDefile();
  }
  var actif = -1, teteDefile = null, motActif = null;
  function surDefile() {
    var y = (lenis ? lenis.scroll : scrollY), c = y + vh * 0.5, p = 0;
    for (var i = 0; i < secs.length; i++) {
      if (c >= hauts[i]) p = i + Math.min(0.999, (c - hauts[i]) / Math.max(1, tailles[i]));
    }
    MAT.p = p;
    MAT.visible = y + 2 < piedHaut;
    var i2 = Math.round(p - 0.25); if (i2 < 0) i2 = 0;
    if (i2 !== actif) {
      actif = i2;
      var cle = PARTIES[actif];
      $$('.nav-l, .mt-l').forEach(function (a) {
        var id = a.getAttribute('data-lien'), on = id === cle || (id === fams[0] && fams.indexOf(cle) >= 0);
        a.classList.toggle('on', on);
      });
      H.setAttribute('data-partie', cle);
    }
    var mot = PARTIES[Math.round(p - 0.1)] || '';
    if (mot !== motActif) { motActif = mot; $$('.mot-fond').forEach(function (m) { m.classList.toggle('on', m.getAttribute('data-mot') === mot); }); }
    var d = y > 40;
    if (d !== teteDefile) { teteDefile = d; H.classList.toggle('defile', d); }
  }
  if (lenis) lenis.on('scroll', surDefile); else addEventListener('scroll', surDefile, { passive: true });
  addEventListener('resize', function () { clearTimeout(mesurer.t); mesurer.t = setTimeout(mesurer, 120); });
  if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(mesurer.t); mesurer.t = setTimeout(mesurer, 120); }).observe($('main'));
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { mesurer(); MAT.carteV++; });
  mesurer();

  /* ---------- aller à une partie : la caméra glisse jusqu'à elle ---------- */
  function aller(id) {
    var el = document.getElementById(id); if (!el) return;
    fermerMenu();
    if (lenis) lenis.scrollTo(el, { offset: id === 'accueil' ? -200 : 0, duration: 2.2, easing: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } });
    else el.scrollIntoView({ behavior: CALME ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-lien]');
    if (a) { ev.preventDefault(); aller(a.getAttribute('data-lien')); }
  });

  /* ---------- le menu du téléphone ---------- */
  var mb = $('.menu-b'), mtel = $('#menu-tel');
  function fermerMenu() { if (!mtel.hidden) { mtel.hidden = true; mb.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); lenis && lenis.start(); } }
  mb.addEventListener('click', function () {
    if (mtel.hidden) { mtel.hidden = false; mb.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); lenis && lenis.stop(); }
    else fermerMenu();
  });
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- les apparitions ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    $$('.rv, .mots, .rv-ph').forEach(function (el) { io.observe(el); });
  } else $$('.rv, .mots, .rv-ph').forEach(function (el) { el.classList.add('vu'); });

  /* ================= le bon cadeau : la carte s'imprime en direct ================= */
  var fc = $('#f-cadeau');
  function lireCadeau() {
    var d = new FormData(fc), s = SOIN[d.get('soin')];
    return { nom: nom, pour: (d.get('pour') || '').trim(), de: (d.get('de') || '').trim(), soin: s ? s.t + ', environ ' + dur(s.m) : 'Un soin de son choix', soinA: s ? s.a : 'un soin de son choix', occasion: d.get('occ') || '', mot: (d.get('mot') || '').trim() };
  }
  function majCadeau() {
    var c = lireCadeau();
    MAT.carte = c; MAT.carteV++;
    $('.cd-s', fc).textContent = c.soin;
    $('.cd-p', fc).textContent = c.pour ? 'Pour ' + c.pour : 'Pour une personne qui compte';
    $('.cd-d', fc).textContent = c.de ? 'De la part de ' + c.de : '';
    $('.cd-m', fc).textContent = c.mot ? '« ' + c.mot + ' »' : '';
    var txt = 'Bonjour, je souhaite offrir un bon cadeau : ' + c.soinA + (c.pour ? ', pour ' + c.pour : '') + (c.de ? ', de la part de ' + c.de : '') + (c.occasion && c.occasion !== 'Pour le plaisir' ? ' (' + minus(c.occasion) + ')' : '') + '.' + (c.mot ? ' Le mot sur la carte : « ' + c.mot + ' ».' : '') + ' Comment fait-on pour le régler et le recevoir ? (demande préparée sur votre site)';
    var s = $('#cad-sms'); if (s) s.href = tel ? 'sms:' + tel + '?&body=' + encodeURIComponent(txt) : '#rdv';
    var m = $('#cad-mail'); if (m) m.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Un bon cadeau') + '&body=' + encodeURIComponent(txt);
  }
  fc.addEventListener('input', majCadeau); fc.addEventListener('change', majCadeau); majCadeau();

  /* ================= le rendez-vous : les matières s'allument ================= */
  var fr = $('#f-rdv');
  function majRdv() {
    var d = new FormData(fr), ks = d.getAll('soin'), ss = ks.map(function (k) { return SOIN[k]; }).filter(Boolean);
    var tot = ss.reduce(function (a, s) { return a + s.m; }, 0);
    var NB = ['', 'Un soin choisi', 'Deux soins choisis', 'Trois soins choisis', 'Quatre soins choisis', 'Cinq soins choisis'];
    $('#rdv-total').textContent = ss.length ? (NB[ss.length] || ss.length + ' soins choisis') + ', environ ' + dur(tot) + '.' : 'Aucun soin choisi pour l’instant.';
    var al = []; ss.forEach(function (s) { var st = FAM[s.fam].st; if (al.indexOf(st) < 0) al.push(st); }); MAT.allumes = al;
    var jours = d.getAll('jour'), moment = d.get('moment') || '', pr = (d.get('prenom') || '').trim(), prem = d.get('premiere') || '', mot = (d.get('mot') || '').trim(), com = (d.get('commune') || '').trim();
    var txt = 'Bonjour, je souhaite prendre rendez-vous' + (ss.length ? ' pour ' + liste(ss.map(function (s) { return s.a; })) + ' (environ ' + dur(tot) + ')' : '') + '.' +
      (jours.length ? ' Plutôt ' + liste(jours) + ', ' + minus(moment) + '.' : ' ' + maj(minus(moment)) + ', de préférence.') +
      (com ? ' À ' + com + '.' : '') + (/Oui/.test(prem) ? ' Ce serait ma première visite.' : '') + (mot ? ' ' + mot : '') + (pr ? ' ' + pr + '.' : '') + ' (demande préparée sur votre site)';
    $('#rdv-msg').textContent = txt;
    var s = $('#rdv-sms'); if (s) s.href = 'sms:' + tel + '?&body=' + encodeURIComponent(txt);
    var m = $('#rdv-mail'); if (m) m.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(txt);
  }
  fr.addEventListener('input', majRdv); fr.addEventListener('change', majRdv); majRdv();
  // « Ajouter au rendez-vous » depuis la carte
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ajout]'); if (!b) return;
    var k = b.getAttribute('data-ajout'), c = fr.querySelector('input[name="soin"][value="' + k + '"]');
    if (c) { c.checked = !c.checked; majRdv(); }
    $$('[data-ajout="' + k + '"]').forEach(function (x) { x.classList.toggle('pris', !!(c && c.checked)); x.textContent = c && c.checked ? 'Ajouté au rendez-vous' : (x.closest('.tab') ? 'Ajouter' : 'Ajouter au rendez-vous'); });
  });
  fr.addEventListener('change', function (ev) {
    if (ev.target.name !== 'soin') return;
    var k = ev.target.value;
    $$('[data-ajout="' + k + '"]').forEach(function (x) { x.classList.toggle('pris', ev.target.checked); x.textContent = ev.target.checked ? 'Ajouté au rendez-vous' : (x.closest('.tab') ? 'Ajouter' : 'Ajouter au rendez-vous'); });
  });

  /* ================= l'ouverture (07/12, remplace le volet Bonjour) : la lumière passe sur le nom, puis se lève sur la pierre =================
     Pendant le chargement, dans la pénombre du site, le métier puis le nom montent à leur place exacte de l'accueil, et une
     lumière rasante passe sur les lettres au rythme du chargement (elle s'arrête avant la fin tant que les polices et la
     première image 3D ne sont pas prêtes : 1,2 s au moins, 2,5 s au plus). Puis la lumière se lève sur la pierre : la scène
     apparaît, la caméra glisse jusqu'à sa prise de l'accueil, l'en-tête et le reste de l'accueil montent autour du nom, qui
     ne bouge pas. ?ouverture=x fige le chargement (0 à 1, pour les captures) ; window.OUVERTURE.debut marque le départ de la
     transition. */
  function borneO(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sortieO(t) { return 1 - Math.pow(1 - t, 3); }
  function ouvrir() {
    var T_MIN = 1200, T_MAX = 2500, T_TR = 1500;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    var h1 = $('.accueil .nom'), quoi = $('.accueil .quoi');
    var mots = $$('.m > span', h1), boites = $$('.m', h1);
    var autour = [['.tete', 250], ['.accueil .acc-p', 120], ['.accueil .acc-b', 220], ['.accueil .etat', 320], ['.accueil .acc-c', 260], ['.accueil .indice', 700], ['.accueil .repli', 0]];
    if (lenis) lenis.stop();
    var polices = false, aff = 0, tOuv = null;
    function fontes() {
      if (!document.fonts || !document.fonts.load) return Promise.resolve();
      return Promise.all([h1, quoi].filter(Boolean).map(function (el) {
        var c = getComputedStyle(el);
        return document.fonts.load(c.fontStyle + ' ' + c.fontWeight + ' 40px ' + c.fontFamily, el.textContent || 'a').catch(function () {});
      })).then(function () { return document.fonts.ready; });
    }
    var photo = null;
    function scenePrete() {
      if (H.classList.contains('scene-prete')) return true;
      if (!H.classList.contains('sans3d')) return false;
      if (!photo) { // sans scène : on attend la photo qui la remplace
        var im = $('.accueil .repli img');
        photo = im ? (im.loading = 'eager', im.decode ? im.decode() : Promise.resolve()).then(function () { photo.ok = true; }, function () { photo.ok = true; }) : { ok: true };
      }
      return !!photo.ok;
    }
    Promise.race([fontes(), new Promise(function (ok) { setTimeout(ok, T_MAX); })]).then(function () { polices = true; });
    // une image du chargement : p (le temps, de 0 à 1) fait monter les mots, la lumière suit le chargement
    function charge(p, pret) {
      var c = pret ? 1 : Math.min(p, .86);
      aff = fige != null ? fige : aff + (c - aff) * .1;
      if (quoi) {
        var uq = sortieO(borneO(p / .4, 0, 1));
        quoi.style.opacity = uq.toFixed(3); quoi.style.transform = 'translate3d(0,' + (14 * (1 - uq)).toFixed(1) + 'px,0)';
      }
      var n = mots.length;
      mots.forEach(function (sp, i) { var u = sortieO(borneO((p - .08 - i / Math.max(1, n) * .3) / .55, 0, 1)); sp.style.transform = 'translate3d(0,' + (130 * (1 - u)).toFixed(2) + '%,0)'; });
      lumiere();
    }
    // la lumière rasante : un bord doux qui passe de gauche à droite sur les lettres (mesuré sur les mots, pas sur la boîte)
    // (un masque par mot, posé sur sa fenêtre : le masque du titre entier couperait les jambages qui en dépassent)
    function lumiere() {
      var g = 1e9, d = -1e9, qs = boites.map(function (b) { var q = b.getBoundingClientRect(); if (q.left < g) g = q.left; if (q.right > d) d = q.right; return q; });
      var w = Math.max(1, d - g), doux = Math.max(70, w * .32), a = g - doux + (w + doux * 2) * aff;
      boites.forEach(function (b, i) {
        var x = a - qs[i].left, mk = 'linear-gradient(90deg, #000 ' + (x - doux).toFixed(1) + 'px, rgba(0,0,0,.12) ' + x.toFixed(1) + 'px)';
        b.style.webkitMaskImage = mk; b.style.maskImage = mk;
      });
    }
    function sansLumiere() { boites.forEach(function (b) { b.style.webkitMaskImage = ''; b.style.maskImage = ''; }); }
    function revelerAutour() {
      mots.forEach(function (sp) { sp.style.transform = 'none'; });
      if (quoi) { quoi.style.opacity = 1; quoi.style.transform = 'none'; }
      autour.forEach(function (x) { $$(x[0]).forEach(function (el) { el.style.transitionDelay = x[1] + 'ms'; }); });
      // la lumière se lève sur la pierre, la caméra glisse jusqu'à l'accueil (matiere3d.js)
      MAT.lumT0 = performance.now(); MAT.ouverture = false;
      H.classList.remove('ouverture');
      h1.classList.add('vu'); if (quoi) quoi.classList.add('vu');
      requestAnimationFrame(function () {
        mots.forEach(function (sp) { sp.style.transform = ''; });
        if (quoi) { quoi.style.opacity = ''; quoi.style.transform = ''; }
      });
    }
    function finir() {
      if (lenis) { lenis.start(); lenis.resize && lenis.resize(); }
      mesurer();
      setTimeout(function () { autour.forEach(function (x) { $$(x[0]).forEach(function (el) { el.style.transitionDelay = ''; }); }); }, 1400);
    }
    charge(0, false);
    if (fige != null) { fontes().then(function () { setTimeout(function () { charge(fige, true); }, 120); }); return; }
    var t0 = performance.now();
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        var pret = polices && scenePrete();
        charge(borneO(t / T_MIN, 0, 1), pret);
        if ((pret && t >= T_MIN && aff > .97) || t >= T_MAX) { revelerAutour(); tOuv = now; window.OUVERTURE = { debut: tOuv }; }
        requestAnimationFrame(image); return;
      }
      if (aff < 1) { aff += (1 - aff) * .2; if (aff > .995) { aff = 1; sansLumiere(); } else lumiere(); }
      if (now - tOuv < T_TR || aff < 1) requestAnimationFrame(image); else finir();
    })(t0);
  }
  var hashO = location.hash && document.getElementById(location.hash.slice(1));
  if (OUV && !hashO && $('.accueil .nom')) ouvrir();
  else { H.classList.remove('ouverture'); MAT.ouverture = false; }
  if (hashO) setTimeout(function () { aller(location.hash.slice(1)); }, 200);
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
