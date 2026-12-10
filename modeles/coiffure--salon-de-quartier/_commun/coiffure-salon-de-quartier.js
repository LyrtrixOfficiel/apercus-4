/* Famille « coiffure », DA « Le salon de quartier » (02/12/2026, Kazura).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le salon où l'on se sent bien : la grande vitrine, le store rayé, les miroirs ronds, le lettrage peint sur la vitre.
   L'ouverture (07/12) : le store du salon se déroule pendant le chargement, le nom peint sur son lambrequin, puis il remonte et devient le store de l'en-tête.
   Au défilement, la lumière de la vitrine glisse sur les photos ; entre deux pages, un miroir rond pivote.
   Le rendez-vous : pour qui, la prestation, la durée indicative, les créneaux de la semaine selon les horaires (à confirmer),
   puis la demande part par SMS ou par un appel, depuis le téléphone du visiteur.
   Ne lit jamais prefers-reduced-motion : tout bouge toujours, sauf avec ?calme=1. */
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
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre salon', metier = F.metier || 'Salon de coiffure', ville = F.ville || '';
  var prenom = F.prenom || '';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var enfants = !domicile && /enfant/i.test(metier);
  var barbier = /barbi|barber/i.test(metier);
  var aVille = ville ? 'à ' + ville : '';
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  var insta = String(F.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '');
  var adresse = F.adresse || '';
  var horairesTxt = Array.isArray(F.horaires) ? F.horaires : (F.horaires ? [F.horaires] : []);
  var communes = F.communes || [];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  /* ================= les prestations, avec une durée indicative ================= */
  var P = {
    femme: { t: 'Femmes', titre: 'Coupe femme', qui: 'femme', p: 'Courte, mi-longue ou longue : on regarde vos cheveux, on en parle, puis on coupe.',
      l: [['Coupe, shampoing et brushing', 45, 60], ['Shampoing et brushing', 30, 45], ['Reprise de frange', 10, 15]] },
    homme: { t: 'Hommes', titre: 'Coupe homme', qui: 'homme', p: 'Aux ciseaux ou à la tondeuse, une nuque nette et une coupe qui repousse bien.',
      l: [['Coupe homme', 20, 30], ['Coupe et shampoing', 30, 40], ['Coupe à la tondeuse', 15, 25]] },
    enfant: { t: 'Enfants', titre: 'Coupe enfant', qui: 'enfant', p: 'Une coupe rapide et dans le calme, des tout-petits aux ados.',
      l: [['Coupe enfant', 15, 25], ['Coupe ado', 20, 30], ['Petite coiffure (tresse, attache)', 20, 40]] },
    couleur: { t: 'Couleur', titre: 'Couleur', qui: 'femme', p: 'Couvrir les cheveux blancs, raviver une teinte ou changer franchement : la couleur se choisit à la lumière du jour.',
      l: [['Couleur racines', 75, 90], ['Couleur complète', 90, 120], ['Patine', 30, 45]] },
    balayage: { t: 'Balayage', titre: 'Balayage', qui: 'femme', p: 'Des reflets peints à main levée, qui éclairent sans démarcation et repoussent en douceur.',
      l: [['Balayage', 120, 180], ['Ombré', 120, 180]] },
    meches: { t: 'Mèches', titre: 'Mèches', qui: 'femme', p: 'Des mèches fines ou marquées, posées au papier, pour de la lumière là où vous la voulez.',
      l: [['Mèches', 90, 150]] },
    lissage: { t: 'Lissage', titre: 'Lissage et soin', qui: 'femme', p: 'Des cheveux disciplinés pour plusieurs semaines, et un soin qui nourrit la fibre.',
      l: [['Lissage', 150, 210], ['Soin profond', 30, 45]] },
    chignon: { t: 'Mariage', titre: 'Chignon et mariage', qui: 'femme', p: 'Le chignon de la mariée, celui des invitées : essayé avant, tenu toute la journée.',
      l: [['Chignon ou attache', 45, 75], ['Coiffure de mariée, avec essai', 60, 90]] },
    barbe: { t: 'Barbe', titre: 'Barbe', qui: 'homme', p: 'Taillée à la tondeuse et aux ciseaux, avec des contours nets.',
      l: [['Taille de barbe', 15, 20], ['Coupe et barbe', 40, 50]] }
  };
  var ORDRE_P = ['femme', 'homme', 'enfant', 'couleur', 'balayage', 'meches', 'lissage', 'chignon', 'barbe'];
  var presta = (F.prestations || []).filter(function (k) { return P[k]; });
  var mixte = !domicile && !enfants && (/mixte|homme|barbi|barber/i.test(metier) || (presta.indexOf('homme') >= 0 && presta.indexOf('femme') >= 0));
  if (!presta.length) presta = barbier ? ['homme', 'barbe', 'enfant', 'femme'] : enfants ? ['enfant', 'femme', 'homme'] : domicile ? ['femme', 'homme', 'enfant', 'couleur'] : mixte ? ['femme', 'homme', 'enfant', 'couleur', 'barbe'] : ['femme', 'enfant', 'couleur', 'balayage', 'lissage'];
  presta = ORDRE_P.filter(function (k) { return presta.indexOf(k) >= 0; });
  var type = domicile ? 'domicile' : enfants ? 'enfants' : mixte ? 'mixte' : 'salon';
  H.classList.add('type-' + type);
  var aCouleur = presta.some(function (k) { return k === 'couleur' || k === 'balayage' || k === 'meches'; });
  var aMariage = presta.indexOf('chignon') >= 0;
  var QUI = [['femme', 'Femme', 'Femmes'], ['homme', 'Homme', 'Hommes'], ['enfant', 'Enfant', 'Enfants']].filter(function (q) {
    return presta.some(function (k) { return P[k].qui === q[0]; });
  });
  if (enfants) QUI.sort(function (a, b) { return (a[0] === 'enfant' ? -1 : 0) - (b[0] === 'enfant' ? -1 : 0); });
  function lignesPour(qui) {
    var out = [];
    presta.forEach(function (k) { if (P[k].qui === qui) P[k].l.forEach(function (l, i) { out.push({ k: k, i: i, t: l[0], a: l[1], b: l[2] }); }); });
    return out;
  }
  function duree(a, b) {
    function f(m) { var h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : '') : m + ' min'; }
    if (a < 60 && b < 60) return a + ' à ' + b + ' min';
    return f(a) + ' à ' + f(b);
  }

  /* ================= les horaires de la fiche ================= */
  var NJ = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };
  var HOR = null; /* HOR[jour] = [[debut, fin], ...] en minutes ; null si la fiche n'a pas d'horaires */
  (function () {
    if (!horairesTxt.length) return;
    var h = [[], [], [], [], [], [], []], vu = false;
    horairesTxt.forEach(function (ligne) {
      var s = String(ligne).toLowerCase();
      var i = s.indexOf(':'); var gauche = i > 0 ? s.slice(0, i) : s, droite = i > 0 ? s.slice(i + 1) : s;
      var noms = gauche.match(/dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi/g) || [];
      if (!noms.length) return;
      var jours = [];
      if (noms.length === 2 && /\bau\b/.test(gauche)) { for (var d = NJ[noms[0]], n = 0; n < 7; n++, d = (d + 1) % 7) { jours.push(d); if (d === NJ[noms[1]]) break; } }
      else jours = noms.map(function (x) { return NJ[x]; });
      if (/ferm/.test(droite)) { vu = true; return; }
      var re = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/g, m, iv = [];
      while ((m = re.exec(droite))) iv.push([+m[1] * 60 + (+m[2] || 0), +m[3] * 60 + (+m[4] || 0)]);
      if (!iv.length) return;
      vu = true;
      jours.forEach(function (d) { h[d] = h[d].concat(iv); });
    });
    if (vu) HOR = h;
  })();
  function hhmm(m) { var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); }
  function etatMaintenant() {
    if (!HOR) return null;
    var n = new Date(), d = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    var iv = HOR[d].filter(function (x) { return m >= x[0] && m < x[1]; })[0];
    if (iv) return { ouvert: true, txt: 'Ouvert jusqu’à ' + hhmm(iv[1]) };
    for (var k = 0; k < 8; k++) {
      var j = (d + k) % 7;
      var suiv = HOR[j].filter(function (x) { return k > 0 || x[0] > m; }).sort(function (a, b) { return a[0] - b[0]; })[0];
      if (suiv) return { ouvert: false, txt: 'On rouvre ' + (k === 0 ? 'aujourd’hui' : k === 1 ? 'demain' : JOURS[j]) + ' à ' + hhmm(suiv[0]) };
    }
    return { ouvert: false, txt: '' };
  }

  /* ================= les photos : celles du prospect d'abord ================= */
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var ORDRE_VOS = ['vitrine', 'bienvenue', 'miroir2', 'm-accueil', 'trouver', 'miroir3', 'm-coupe', 'ig1'];
  var AUX_VOS = {};
  ORDRE_VOS.forEach(function (slot, i) { if (VOS[i]) AUX_VOS[slot] = VOS[i]; });
  function img(slot, tailles, alt, vite) {
    if (AUX_VOS[slot]) return '<img src="' + AUX_VOS[slot].f + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
    var k = PH[slot] || 'vitrine-01';
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  /* une photo sous la lumière de la vitrine ; forme : arche, rond, doux (coins arrondis) */
  function photo(slot, forme, cls, tailles, alt, vite) {
    return '<figure class="ph lum f-' + (forme || 'doux') + ' ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '">' + img(slot, tailles, alt, vite) + '<i class="reflet" aria-hidden="true"></i></figure>';
  }
  function miroir(slot, cls, tailles, alt) {
    return '<figure class="miroir lum ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '"><span class="mi-cadre">' + img(slot, tailles, alt) + '<i class="reflet" aria-hidden="true"></i></span></figure>';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil', 'Bienvenue'], ['prestations', 'Prestations', 'Le tableau du salon'],
    domicile ? ['salon', 'À domicile', 'Le salon chez vous'] : ['salon', 'Le salon', 'Le moment au salon'],
    ['rendez-vous', 'Rendez-vous', 'Votre créneau'], ['infos', domicile ? 'Me joindre' : 'Nous trouver', domicile ? 'Horaires et contact' : 'Adresse et horaires']];
  var ids = PAGES.map(function (p) { return p[0]; });
  function titre(h, cls, niv) { niv = niv || 2; return '<h' + niv + ' class="t ' + (cls || '') + '">' + h + '</h' + niv + '>'; }
  function sur(t) { return '<p class="sur rv">' + t + '</p>'; }
  function bt(t, page, cls, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-page-lien="' + page + '"' + (extra || '') + '>' + t + '</a>'; }
  var telLien = tel ? '<a class="bt ligne" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '';
  var CTA = domicile ? 'Demander un passage' : 'Prendre rendez-vous';
  var nous = domicile ? 'je' : 'nous';
  var metierClair = '<p class="metier-clair rv"><b>' + e(metier) + '</b>' + (ville ? ' <span>' + e(aVille) + '</span>' : '') + '</p>';

  var accroche = F.accroche || ({
    salon: 'Coupe, couleur, brushing : un salon lumineux où l’on prend le temps, et où l’on revient.',
    mixte: 'Pour elle, pour lui, pour les enfants : le salon du quartier, où toute la famille a son fauteuil.',
    enfants: 'Une coupe dans la bonne humeur, des tout-petits aux ados, sans larmes et sans attendre des heures.',
    domicile: 'Coupe, couleur, brushing : le salon vient chez vous, avec tout le matériel, pour vous ou pour toute la famille.'
  })[type];

  /* le nom : découpé en lignes équilibrées, à la plus grande taille qui tient */
  var nomLignes = (function () {
    var mots = nom.split(/\s+/);
    if (nom.length <= 12 || mots.length < 2) return [nom];
    var best = [nom], ecart = 1e9;
    for (var i = 1; i < mots.length; i++) { var a = mots.slice(0, i).join(' '), b = mots.slice(i).join(' '); var d = Math.abs(a.length - b.length); if (d < ecart) { ecart = d; best = [a, b]; } }
    return best;
  })();
  var nomH = '<span class="nom-l">' + nomLignes.map(function (l) { return '<span class="nl">' + e(l) + '</span>'; }).join('') + '</span>';

  /* la pancarte de la porte : calculée selon l'heure et les horaires */
  function pancarte(cls) {
    var a = HOR ? 'Ouvert' : 'Bienvenue', b = HOR ? 'Fermé' : 'À bientôt';
    return '<div class="pancarte ' + (cls || '') + '"><i class="pc-fil" aria-hidden="true"></i><button class="pc" type="button" aria-label="Retourner la pancarte"><span class="pc-f pc-a">' + a + '</span><span class="pc-f pc-b">' + b + '</span></button>' +
      '<p class="pc-txt">' + (HOR ? '' : ici('Ici, vos horaires')) + '</p></div>';
  }

  /* l'arc peint sur la vitre */
  var arcN = 0;
  function arc(txt, cls) {
    var id = 'arc' + (++arcN);
    return '<svg class="arc ' + (cls || '') + '" viewBox="0 0 600 150" aria-hidden="true"><path id="' + id + '" d="M40 140 Q300 -20 560 140" fill="none"/><text><textPath href="#' + id + '" startOffset="50%" text-anchor="middle">' + e(txt) + '</textPath></text></svg>';
  }

  /* ================= ACCUEIL ================= */
  var disp = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
  var boutons = '<div class="bts rv">' + bt(CTA, 'rendez-vous', 'plein') + telLien + '</div>';
  var arcTxt = domicile ? 'Coiffure à domicile' : enfants ? 'Coiffure enfants' : barbier ? 'Coiffeur barbier' : 'Salon de coiffure';
  if (arcTxt.toLowerCase() === metier.toLowerCase()) arcTxt = 'Bienvenue'; /* 10/12 : pas deux fois le métier l'un sous l'autre */
  var heros;
  if (disp === 'a') {
    heros = '<section class="heros h-a"><div class="vitrine"><div class="vt-vitre vt-g"><span class="vt-depoli" aria-hidden="true">' + img('vitrine', '45vw', '', true) + '</span>' +
      '<div class="vt-txt">' + arc(arcTxt, 'rv') + metierClair + '<h1 class="nom ajuste peint-nom">' + nomH + '</h1><p class="accroche rv">' + e(accroche) + '</p>' + boutons + '</div></div>' +
      '<i class="vt-meneau" aria-hidden="true"></i><div class="vt-vitre vt-d">' + photo('vitrine', 'plein', 'vt-ph', '(max-width: 760px) 100vw, 55vw', 'Un salon de coiffure lumineux', true) + pancarte('pc-vitrine') + '</div></div></section>';
  } else if (disp === 'b') {
    heros = '<section class="heros h-b"><div class="mur"><i class="soleil s1" aria-hidden="true"></i><i class="soleil s2" aria-hidden="true"></i><div class="hb-txt">' + metierClair +
      '<h1 class="nom ajuste">' + nomH + '</h1><p class="accroche rv">' + e(accroche) + '</p>' + boutons + '</div>' +
      '<div class="hb-fen"><div class="fenetre">' + photo('vitrine', 'arche', 'fen-ph', '(max-width: 760px) 90vw, 36vw', 'Un salon de coiffure lumineux', true) + '<i class="fen-croix" aria-hidden="true"></i></div>' +
      miroir('miroir2', 'hb-mi', '(max-width: 760px) 40vw, 16vw', '') + pancarte('pc-mur') + '</div></div></section>';
  } else {
    heros = '<section class="heros h-c"><div class="mur"><i class="soleil s1" aria-hidden="true"></i><div class="hc-haut"><div class="hc-nom">' + metierClair + '<h1 class="nom ajuste">' + nomH + '</h1></div>' +
      '<div class="hc-d"><p class="accroche rv">' + e(accroche) + '</p>' + boutons + '</div></div>' +
      '<div class="etagere"><div class="et-miroirs">' + miroir('miroir2', 'm-1', '24vw', '') + miroir('vitrine', 'm-2', '30vw', 'Le salon') + miroir('miroir3', 'm-3', '22vw', '') + '</div><i class="et-planche" aria-hidden="true"></i></div></div></section>';
  }

  var BIENV_T = {
    salon: 'Ici, on vous appelle <em>par votre prénom.</em>',
    mixte: 'Toute la famille, <em>au même endroit.</em>',
    enfants: 'Ici, les enfants <em>aiment venir.</em>',
    domicile: 'Le salon vient <em>chez vous.</em>'
  }[type];
  var BIENV_P = {
    salon: 'Un salon de quartier, c’est une porte qu’on pousse sans y penser, un fauteuil qui vous attend et quelqu’un qui se souvient de votre dernière couleur. On prend le temps de vous écouter avant de toucher à vos cheveux, et vous repartez avec une coiffure qui vous ressemble, facile à refaire chez vous.',
    mixte: 'Une coupe pour elle, un dégradé pour lui, la frange du petit dernier : au salon, chacun a son fauteuil et son rendez-vous. On prend le temps d’écouter, de conseiller, et l’on repart avec une coupe facile à vivre.',
    enfants: 'Le fauteuil qui monte, le miroir, le bruit de la tondeuse : pour un enfant, la première coupe est une aventure. On prend le temps de rassurer, on explique ce qu’on fait, et les parents repartent avec un enfant fier de sa nouvelle coupe.',
    domicile: 'Pas besoin de vous déplacer : ' + nous + ' arrive avec ciseaux, peignes, séchoir et serviettes. Une chaise près d’un point d’eau suffit. C’est idéal pour les emplois du temps serrés, les personnes qui sortent peu et les familles nombreuses.'
  }[type].replace('<em>', '');
  var signature = prenom ? '<p class="signe rv"><span class="lettrage">' + e(prenom) + '</span>' + (F.creation ? '<small>depuis ' + e(F.creation) + '</small>' : '') + '</p>' : (F.creation ? '<p class="signe rv"><small>Depuis ' + e(F.creation) + '</small></p>' : '');
  var bienvenue = '<section class="bienv" id="bienvenue"><div class="bv-g"><div class="bv-txt">' + sur(domicile ? 'Le salon chez vous' : 'Bienvenue au salon') + titre(BIENV_T, 'grand') +
    (F.description ? '<blockquote class="citation rv"><p>' + e(F.description) + '</p></blockquote>' : '<p class="txt rv">' + BIENV_P + '</p>') + signature +
    (F.description ? '' : '<p class="note-ici rv">' + ici('Ici, quelques mots sur vous, votre salon et votre façon de travailler.') + '</p>') + '</div>' +
    '<div class="bv-ph">' + photo('bienvenue', 'arche', 'bv-a', '(max-width: 760px) 90vw, 34vw', 'L’intérieur d’un salon de coiffure') + miroir('miroir3', 'bv-mi', '(max-width: 760px) 40vw, 14vw', '') + '</div></div></section>';

  var QUI_TXT = { femme: 'Coupe, brushing, couleur, soin : on prend le temps qu’il faut.', homme: 'Ciseaux, tondeuse, barbe : une coupe nette, vite et bien faite.', enfant: 'Une coupe en douceur, des tout-petits aux ados.' };
  var QUI_PH = { femme: 'p-femme', homme: 'p-homme', enfant: 'p-enfant' };
  var familleListe = QUI.length > 1 ? QUI : QUI.concat(presta.filter(function (k) { return k !== QUI[0][0] && ['couleur', 'balayage', 'chignon', 'lissage', 'barbe'].indexOf(k) >= 0; }).slice(0, 2).map(function (k) { return [k, P[k].titre, P[k].titre]; }));
  var famille = '<section class="famille" id="famille"><div class="mur"><i class="soleil s2" aria-hidden="true"></i><div class="fa-tete">' + sur('Pour qui ?') +
    titre(QUI.length > 2 ? 'Pour toute <em>la famille.</em>' : QUI.length < 2 ? 'Ce qu’on fait <em>le mieux.</em>' : QUI.some(function (q) { return q[0] === 'enfant'; }) ? (QUI[0][0] === 'homme' ? 'Pour lui, <em>et pour les enfants.</em>' : 'Pour vous, <em>et pour les enfants.</em>') : 'Pour elle, <em>pour lui.</em>', 'grand') + '</div>' +
    '<div class="fa-l">' + familleListe.map(function (q, i) {
      var k = q[0], lignes = P[k] && P[k].qui === k ? lignesPour(k) : P[k].l.map(function (l) { return { t: l[0], a: l[1], b: l[2] }; });
      var l0 = lignes[0];
      return '<a class="fa rv" href="#rendez-vous" data-page-lien="rendez-vous" data-qui="' + (P[k] ? P[k].qui : k) + '" data-presta="' + k + '" style="--i:' + i + '">' +
        miroir(QUI_PH[k] || 'p-' + k, 'fa-mi', '(max-width: 760px) 60vw, 22vw', '') + '<span class="fa-n">' + e(q[2]) + '</span><span class="fa-p">' + e(QUI_TXT[k] || P[k].p) + '</span>' +
        (l0 ? '<span class="fa-d">' + e(l0.t) + ', environ ' + duree(l0.a, l0.b) + '</span>' : '') + '<span class="fa-go">Choisir ce rendez-vous</span></a>';
    }).join('') + '</div></div></section>';

  /* horaires : une liste lisible */
  var horListe = horairesTxt.length ? '<ul class="hor-l">' + horairesTxt.map(function (l) { var i = String(l).indexOf(':'); return '<li><b>' + e(i > 0 ? l.slice(0, i).trim() : l) + '</b>' + (i > 0 ? '<span>' + e(l.slice(i + 1).trim()) + '</span>' : '') + '</li>'; }).join('') + '</ul>'
    : '<p class="hor-vide">' + ici('Ici, vos jours et vos heures d’ouverture') + '</p>';
  var itin = adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse + (ville ? ', ' + ville : '')) : '';
  var pratique = '<section class="prat" id="pratique"><div class="pr-g">' +
    '<div class="pr-pc">' + pancarte('pc-grand') + '</div>' +
    '<div class="pr-b">' + sur(domicile ? 'Mes horaires' : 'Les horaires') + horListe + '</div>' +
    '<div class="pr-b">' + sur(domicile ? 'Où je me déplace' : 'L’adresse') + (domicile
      ? '<p class="pr-ad">' + (communes.length ? e(communes.slice(0, 8).join(', ')) : (ville ? e(ville) + ' et ' : '') + ici('les communes autour')) + '</p>'
      : '<p class="pr-ad">' + (adresse ? e(adresse) : ici('Ici, votre adresse')) + (ville ? '<br>' + e((F.cp ? F.cp + ' ' : '') + ville) : '') + '</p>' + (itin ? '<a class="lien" href="' + e(itin) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a>' : '')) +
    (tel ? '<a class="pr-tel" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '') + '</div></div></section>';

  var igPhotos = ['ig1', 'ig2', 'ig3', 'ig4', 'ig5'];
  var instaBloc = '<section class="ig" id="instagram"><div class="ig-tete">' + sur('Instagram') +
    (insta ? '<a class="ig-h" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">@' + e(insta) + '</a><p class="txt rv">Les dernières coupes, les couleurs du moment et la vie du salon.</p>'
      : '<p class="ig-h">' + ici('@votre.salon') + '</p><p class="txt rv">Ici, votre compte Instagram : vos dernières coupes s’affichent sur votre site.</p>') + '</div>' +
    '<div class="ig-l">' + igPhotos.map(function (s, i) { return photo(s, ['rond', 'arche', 'doux', 'arche', 'rond'][i], 'ig-' + i, '(max-width: 760px) 45vw, 18vw', ''); }).join('') + '</div></section>';

  var teaser = '<section class="teaser"><div class="tz-g"><p class="tz-l lettrage rv">Votre rendez-vous</p>' + titre('On vous garde <em>un fauteuil ?</em>', 'grand') +
    '<p class="txt rv">Choisissez pour qui, la prestation, et voyez tout de suite les créneaux de la semaine.</p>' +
    '<div class="tz-qui rv">' + QUI.map(function (q) { return '<a class="bt rond-bt" href="#rendez-vous" data-page-lien="rendez-vous" data-qui="' + q[0] + '">' + q[1] + '</a>'; }).join('') + '</div></div></section>';

  var ACCUEIL = heros + bienvenue + famille + pratique + instaBloc + teaser;

  /* ================= PRESTATIONS ================= */
  var ONGLETS = [];
  if (presta.indexOf('femme') >= 0 || presta.indexOf('lissage') >= 0) ONGLETS.push(['femmes', 'Femmes', ['femme', 'lissage'], 'p-femme']);
  if (presta.indexOf('homme') >= 0 || presta.indexOf('barbe') >= 0) ONGLETS.push(['hommes', 'Hommes', ['homme', 'barbe'], 'p-homme']);
  if (presta.indexOf('enfant') >= 0) ONGLETS.push(['enfants', 'Enfants', ['enfant'], 'p-enfant']);
  if (aCouleur) ONGLETS.push(['couleur', 'Couleur', ['couleur', 'balayage', 'meches'], 'p-couleur']);
  if (aMariage) ONGLETS.push(['mariage', 'Mariage', ['chignon'], 'p-chignon']);
  if (enfants) ONGLETS.sort(function (a, b) { return (a[0] === 'enfants' ? -1 : 0) - (b[0] === 'enfants' ? -1 : 0); });
  var tableau = '<section class="tableau" id="tableau"><div class="tb-g"><div class="tb-gauche">' + sur('Le tableau du salon') + titre('Les prestations, <em>et le temps qu’il faut.</em>', 'grand') +
    '<p class="txt rv">Les durées sont indicatives : elles changent selon la longueur et l’épaisseur des cheveux. Les tarifs s’affichent ici, comme sur le tableau du salon.</p>' +
    '<div class="tb-mi">' + ONGLETS.map(function (o, i) { return miroir(o[3], 'tb-m' + (i === 0 ? ' on' : ''), '(max-width: 760px) 70vw, 26vw', ''); }).join('') + '</div></div>' +
    '<div class="planche rv"><div class="pl-onglets" role="tablist" aria-label="Prestations">' + ONGLETS.map(function (o, i) {
      return '<button type="button" role="tab" id="og-' + o[0] + '" aria-controls="pl-' + o[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + o[1] + '</button>';
    }).join('') + '</div>' + ONGLETS.map(function (o, i) {
      return '<div class="pl-p" role="tabpanel" id="pl-' + o[0] + '" aria-labelledby="og-' + o[0] + '"' + (i === 0 ? '' : ' hidden') + '><ul>' + o[2].filter(function (k) { return presta.indexOf(k) >= 0; }).map(function (k) {
        return P[k].l.map(function (l) { return '<li><span class="pl-n">' + e(l[0]) + '</span><span class="pl-d">' + duree(l[1], l[2]) + '</span><span class="pl-x">' + ici('Ici, votre tarif') + '</span></li>'; }).join('');
      }).join('') + '</ul></div>';
    }).join('') + '<p class="pl-pied">Durées indicatives, tarifs à compléter</p></div></div></section>';

  var COULEURS = [['couleur', 'Couleur', 'La même teinte de la racine aux pointes, pour couvrir les cheveux blancs ou changer de couleur. On la choisit ensemble, à la lumière du jour, sur vos cheveux.', 'rond'],
    ['balayage', 'Balayage', 'La couleur est peinte à main levée sur la surface des mèches. L’effet est naturel, comme éclairci par le soleil, et la repousse se voit peu.', 'arche'],
    ['meches', 'Mèches', 'Des mèches fines ou plus marquées, enveloppées dans du papier pour un éclaircissement plus net et plus régulier, de la racine aux pointes.', 'doux']];
  var couleurBloc = !aCouleur ? '' : '<section class="couleurs" id="couleur"><div class="co-tete">' + sur('Couleur, balayage, mèches') + titre('Trois façons <em>d’apporter la lumière.</em>', 'grand') + '</div>' +
    '<div class="co-l">' + COULEURS.map(function (c, i) {
      return '<div class="co co-' + i + '">' + photo(['p-couleur', 'p-balayage', 'p-meches'][i], c[3], 'co-ph', '(max-width: 760px) 80vw, 28vw', '') + '<div class="co-t"><h3 class="t3 rv">' + c[1] + '</h3><p class="txt rv">' + c[2] + '</p>' +
        (presta.indexOf(c[0]) < 0 ? '<p class="petit rv">' + ici('Sur demande, à préciser') + '</p>' : '') + '</div></div>';
    }).join('') + '</div></section>';
  var mariageBloc = !aMariage ? '' : '<section class="mariage" id="mariage"><div class="mur"><div class="ma-g">' + photo('p-chignon', 'arche', 'ma-ph', '(max-width: 760px) 80vw, 30vw', '') +
    '<div class="ma-t">' + sur('Le jour J') + titre('Un chignon <em>qui tient jusqu’au bout de la nuit.</em>', 'grand') +
    '<p class="txt rv">On se voit une première fois pour l’essai, avec une photo de la robe et quelques idées. Le jour J, la coiffure est la même, en plus serein. Les invitées et les demoiselles d’honneur peuvent venir aussi.</p>' +
    '<p class="petit rv">' + ici('Ici, vos disponibilités pour les mariages de la saison') + '</p></div></div></div></section>';
  var produits = '<section class="produits"><div class="pd-g">' + photo('det2', 'rond', 'pd-ph', '(max-width: 760px) 60vw, 22vw', '') +
    '<div class="pd-t">' + sur('Les produits') + titre('Ce qu’on utilise <em>sur vos cheveux.</em>', 'moyen') + '<p class="txt rv">Shampoings, soins, couleurs : ' + ici('ici, les marques que vous utilisez et que vous conseillez à vos clients') + '.</p></div></div></section>';
  var PRESTATIONS = '<section class="p-tete"><div class="pt-g"><div class="pt-t">' + sur(e(metier) + (ville ? ' ' + e(aVille) : '')) + titre(domicile ? 'Ce que <em>je fais.</em>' : 'Ce qu’on <em>fait ici.</em>', 'geant', 1) +
    '<p class="txt rv">' + (domicile ? 'Coupe, couleur, coiffage : chez vous, avec tout le matériel.' : 'Coupe, couleur, coiffage : pour toute la famille, au même fauteuil.') + '</p></div>' +
    photo('pt-ph', 'arche', 'pt-ph', '(max-width: 760px) 80vw, 30vw', '', true) + '</div></section>' + tableau + couleurBloc + mariageBloc + produits;

  /* ================= LE SALON / À DOMICILE ================= */
  var MOMENTS = domicile ? [
    ['m-accueil', 'On convient d’un moment', 'Un message ou un appel suffit : vous dites ce que vous voulez, je propose un créneau. Je vous confirme le jour et l’heure la veille.'],
    ['m-shampoing', 'J’arrive avec tout', 'Ciseaux, peignes, séchoir, cape et serviettes propres. Il me faut seulement une chaise, un point d’eau et une prise.'],
    ['m-coupe', 'La coupe, chez vous', 'Dans la cuisine ou la salle de bains, à la lumière du jour. Toute la famille peut passer à son tour.'],
    ['m-coiffage', 'Je repars, tout est propre', 'Les cheveux sont balayés, le matériel rangé. Il ne reste que la nouvelle coupe.']
  ] : [
    ['m-accueil', 'On vous accueille', 'Le manteau au portemanteau, un fauteuil près de la vitrine. On regarde vos cheveux et on parle de ce que vous voulez avant de commencer.'],
    ['m-shampoing', 'Le shampoing', 'Au bac, la tête bien calée, l’eau à la bonne température. C’est souvent le moment préféré des clients.'],
    ['m-coupe', 'La coupe', 'Ciseaux, peigne, tondeuse : on coupe à votre rythme, et l’on vous montre le résultat dans le miroir, de face et de dos.'],
    ['m-coiffage', 'Le coup de brosse', 'Le brushing, un peu de produit, et un conseil pour refaire la même chose chez vous le lendemain matin.']
  ];
  var momentsBloc = '<section class="moments" id="moments"><div class="mo-tete">' + sur(domicile ? 'Comment ça se passe' : 'Le moment au salon') + titre(domicile ? 'Une coupe, <em>sans quitter la maison.</em>' : 'Une heure <em>rien que pour vous.</em>', 'grand') + '</div>' +
    MOMENTS.map(function (m, i) {
      return '<div class="mo mo-' + (i % 2 ? 'd' : 'g') + '">' + photo(m[0], ['arche', 'rond', 'doux', 'arche'][i], 'mo-ph', '(max-width: 760px) 86vw, 36vw', '') +
        '<div class="mo-t"><p class="mo-l lettrage rv">' + (domicile ? ['D’abord', 'Puis', 'Ensuite', 'Enfin'][i] : ['En arrivant', 'Au bac', 'Au fauteuil', 'Pour finir'][i]) + '</p><h3 class="t3 rv">' + m[1] + '</h3><p class="txt rv">' + m[2] + '</p></div></div>';
    }).join('') + '</section>';
  var DETAILS = domicile
    ? [['det1', 'Des serviettes propres', 'pour chaque client'], ['det3', 'Le matériel désinfecté', 'entre deux passages'], ['det4', 'Tout tient dans le sac', 'même le séchoir'], ['det2', 'Les produits', 'adaptés à vos cheveux']]
    : [['det1', 'Des serviettes propres', 'pour chaque client'], ['det3', 'Des ciseaux bien affûtés', 'et désinfectés'], ['det4', 'Le séchoir et la brosse', 'pour le coup de brosse final'], ['det2', 'Les produits', 'choisis pour vos cheveux']];
  var detailsBloc = '<section class="details"><div class="mur"><div class="de-tete">' + sur('Les petites choses') + titre('Ce qui fait <em>qu’on revient.</em>', 'grand') + '</div><div class="de-l">' +
    DETAILS.map(function (d, i) { return '<figure class="de de-' + i + '">' + photo(d[0], ['doux', 'rond', 'arche', 'doux'][i], 'de-ph', '(max-width: 760px) 44vw, 20vw', '') + '<figcaption class="rv"><b>' + d[1] + '</b> ' + d[2] + '</figcaption></figure>'; }).join('') +
    '</div></div></section>';
  var gal = VOS.length ? '<section class="gal"><div class="gal-tete">' + sur(domicile ? 'Mes photos' : 'Nos photos') + titre(domicile ? 'Mes coupes, <em>en images.</em>' : 'Le salon, <em>en images.</em>', 'grand') + '</div>' +
    '<div class="gal-l">' + VOS.map(function (v, i) { return '<figure class="ph lum f-doux gal-ph vos"><img src="' + v.f + '" alt="" loading="lazy" decoding="async" width="' + v.l + '" height="' + v.h + '"><i class="reflet" aria-hidden="true"></i></figure>'; }).join('') + '</div></section>' : '';
  var avis = '<section class="avis"><div class="av-g"><p class="av-q lettrage" aria-hidden="true">« »</p><div>' + sur('Ce qu’en disent les habitués') +
    '<p class="av-t rv">' + ici('Ici, les mots de vos clients : vos avis Google, recopiés tels quels, avec leur prénom.') + '</p></div></div></section>';
  var zones = !domicile ? '' : '<section class="zones"><div class="zo-g">' + sur('Où je me déplace') + titre((ville ? e(ville) : 'Votre ville') + ' <em>et autour.</em>', 'grand') +
    '<div class="zo-l rv">' + (communes.length ? communes.map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') : (ville ? '<span>' + e(ville) + '</span>' : '') + '<span class="zo-ici">' + ici('Ici, les communes où vous vous déplacez') + '</span>') + '</div>' +
    '<p class="txt rv">' + ici('Ici, vos frais de déplacement, s’il y en a') + '</p></div></section>';
  var SALON = '<section class="p-tete s-tete"><div class="st-vitrine">' + photo('s-tete', 'plein', 'st-ph', '100vw', '', true) + '<div class="st-t">' + sur(domicile ? 'À domicile' : 'Le salon') +
    titre(domicile ? 'Je viens <em>chez vous.</em>' : 'Entrez, <em>installez-vous.</em>', 'geant', 1) + '</div></div></section>' +
    momentsBloc + zones + detailsBloc + gal + avis;

  /* ================= RENDEZ-VOUS ================= */
  var demain = new Date(); demain.setHours(12, 0, 0, 0); demain.setDate(demain.getDate() + 1);
  var jours = []; for (var j = 0; j < 7; j++) { var dj = new Date(demain); dj.setDate(demain.getDate() + j); jours.push(dj); }
  var FAQ = [
    ['Le créneau affiché est-il réservé ?', 'Pas encore : c’est une demande. ' + (domicile ? 'Je vous réponds' : 'Le salon vous répond') + ' par message ou par téléphone pour confirmer l’heure, ou en proposer une autre.'],
    ['Combien de temps faut-il compter ?', 'Les durées sont indicatives : une coupe homme prend souvent moins d’une demi-heure, une couleur ou un balayage peuvent demander deux heures ou plus selon la longueur.'],
    ['Puis-je venir avec une photo ?', 'Oui, c’est même la meilleure façon de montrer ce que vous aimez. On regarde ensemble ce qui ira avec vos cheveux.'],
    ['À partir de quel âge pour les enfants ?', 'Dès que l’enfant tient assis, sur les genoux d’un parent s’il le faut. Le plus simple est de venir à un moment calme de la journée.'],
    [domicile ? 'De quoi avez-vous besoin chez moi ?' : 'Et si je suis en retard ?', domicile ? 'D’une chaise, d’un point d’eau et d’une prise électrique. J’apporte tout le reste, serviettes comprises.' : 'Prévenez par un appel ou un message : on décale si c’est possible, ou l’on trouve un autre moment.']
  ];
  var RDV = '<section class="p-tete r-tete"><div class="pt-g"><div class="pt-t">' + sur(domicile ? 'Un passage chez vous' : 'Le carnet du salon') + titre('Choisissez <em>votre heure.</em>', 'geant', 1) +
    '<p class="txt rv">La prestation, le jour, l’heure : votre demande part par ' + (mobile ? 'SMS' : 'téléphone') + ', ' + (domicile ? 'je vous confirme' : 'le salon vous confirme') + ' le créneau.</p></div>' + pancarte('pc-rdv') + '</div></section>' +
    '<section class="rdv" id="rdv"><div class="rd-g"><div class="rd-choix">' +
    '<fieldset class="rd-f"><legend><span class="rd-n lettrage">Pour qui ?</span></legend><div class="rd-qui">' + QUI.map(function (q, i) {
      return '<button type="button" class="qui" data-q="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + miroir(QUI_PH[q[0]], 'qui-mi', '120px', '') + '<span>' + q[1] + '</span></button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="rd-f"><legend><span class="rd-n lettrage">La prestation</span></legend><div class="rd-presta" id="rd-presta"></div></fieldset>' +
    '<fieldset class="rd-f"><legend><span class="rd-n lettrage">Le jour</span></legend><div class="rd-jours" id="rd-jours">' + jours.map(function (d, i) {
      var ferme = HOR && !HOR[d.getDay()].length;
      return '<button type="button" class="jour" data-j="' + i + '" aria-pressed="false"' + (ferme ? ' disabled' : '') + '><small>' + JOURS_C[d.getDay()] + '</small><b>' + d.getDate() + '</b><small>' + (ferme ? 'fermé' : MOIS_C[d.getMonth()]) + '</small></button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="rd-f"><legend><span class="rd-n lettrage">L’heure</span> <small class="rd-conf">à confirmer</small></legend><div class="rd-heures" id="rd-heures"></div></fieldset>' +
    '<label class="rd-f rd-pr"><span class="rd-n lettrage">Votre prénom</span><input id="rd-prenom" type="text" autocomplete="given-name" placeholder="facultatif"></label>' +
    (domicile ? '<label class="rd-f rd-pr"><span class="rd-n lettrage">Votre commune</span><input id="rd-commune" type="text" autocomplete="address-level2" placeholder="' + e(ville || 'votre commune') + '"></label>' : '') +
    '</div><div class="rd-carnet"><div class="carnet"><div class="ca-tete"><p class="ca-s">Le carnet ' + (domicile ? 'de passages' : 'du salon') + '</p><p class="ca-j" id="ca-j">Choisissez un jour</p></div>' +
    '<div class="ca-heures" id="ca-heures"></div><p class="ca-dur" id="ca-dur"></p></div>' +
    '<div class="message"><p class="me-l">Votre message</p><p class="me-txt" id="me-txt"></p>' +
    '<div class="me-bts">' + (mobile ? '<a class="bt plein" id="me-sms" href="#">Envoyer par SMS</a>' : '') + (tel ? '<a class="bt ' + (mobile ? 'ligne' : 'plein') + '" href="tel:' + telUrl(tel) + '">Appeler ' + telFr(tel) + '</a>' : '') +
    (mail ? '<a class="bt ligne" id="me-mail" href="#">Par e-mail</a>' : '') + (!tel && !mail ? '<p class="petit">' + ici('Ici, votre numéro de téléphone') + '</p>' : '') + '</div>' +
    '<p class="me-note">Le message s’ouvre dans votre application, prêt à partir : vous l’envoyez vous-même.</p></div></div></div></section>' +
    '<section class="faq"><div class="fq-g"><div>' + sur('Questions fréquentes') + titre('Avant <em>de venir.</em>', 'grand') + '</div><div class="fq-l">' +
    FAQ.map(function (q) { return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div></section>';

  /* ================= NOUS TROUVER ================= */
  var semaineH = (function () {
    var ordre = [1, 2, 3, 4, 5, 6, 0], debut = 7 * 60, fin = 20 * 60, auj = new Date().getDay();
    return '<div class="semaine rv' + (HOR ? '' : ' vide') + '" aria-hidden="true">' + ordre.map(function (d) {
      var iv = HOR ? HOR[d] : [[9 * 60, 12 * 60], [14 * 60, 19 * 60]];
      return '<div class="sj' + (d === auj ? ' auj' : '') + '"><span class="sj-n">' + JOURS_C[d] + '</span><span class="sj-c">' + (iv.length ? iv.map(function (x) {
        return '<i style="top:' + ((x[0] - debut) / (fin - debut) * 100).toFixed(2) + '%;height:' + ((x[1] - x[0]) / (fin - debut) * 100).toFixed(2) + '%"><b>' + hhmm(x[0]) + '</b><b>' + hhmm(x[1]) + '</b></i>';
      }).join('') : '<em>fermé</em>') + '</span></div>';
    }).join('') + '</div>';
  })();
  var porteVinyle = '<div class="porte-fixe"><div class="pf-store" aria-hidden="true"></div><div class="pf-cadre"><div class="pf-vitre">' + img('trouver', '(max-width: 760px) 80vw, 30vw', '') +
    '<div class="pf-vinyle"><p class="pf-nom">' + e(nom) + '</p><p class="pf-m">' + e(metier) + '</p>' + (horairesTxt.length ? '<ul>' + horairesTxt.map(function (l) { return '<li>' + e(l) + '</li>'; }).join('') + '</ul>' : '<p class="pf-ici">' + ici('Ici, vos horaires') + '</p>') + '</div></div><i class="pf-poignee" aria-hidden="true"></i></div>' + pancarte('pc-porte') + '</div>';
  if (domicile) porteVinyle = '<div class="dom-miroir">' + miroir('trouver', 'dm-mi', '(max-width: 760px) 70vw, 30vw', '') + pancarte('pc-dom') + '</div>';
  var INFOS = '<section class="p-tete i-tete"><div class="it-g"><div class="it-t">' + sur(domicile ? 'Horaires et contact' : 'Adresse et horaires') + titre(domicile ? 'Un appel, <em>et j’arrive.</em>' : 'La porte <em>est ouverte.</em>', 'geant', 1) +
    (domicile ? '<p class="it-ad">' + (communes.length ? e(communes.slice(0, 6).join(', ')) : (ville ? e(ville) + ' et ' : '') + ici('les communes autour')) + '</p>'
      : '<p class="it-ad">' + (adresse ? e(adresse) : ici('Ici, votre adresse')) + (ville ? '<br>' + e((F.cp ? F.cp + ' ' : '') + ville) : '') + '</p>') +
    '<div class="bts rv">' + (itin ? '<a class="bt plein" href="' + e(itin) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a>' : bt(CTA, 'rendez-vous', 'plein')) + telLien + '</div>' +
    (insta ? '<p class="it-ig rv"><a href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">Instagram : @' + e(insta) + '</a></p>' : '') +
    (mail ? '<p class="it-ig rv"><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') + '</div>' + porteVinyle + '</div></section>' +
    '<section class="ouverture"><div class="mur"><div class="ou-g"><div class="ou-t">' + sur('La semaine') + titre(HOR ? 'Quand pousser <em>la porte.</em>' : 'Vos horaires, <em>d’un coup d’œil.</em>', 'grand') +
    '<p class="txt rv">' + (HOR ? 'Les heures d’ouverture, jour par jour. La journée d’aujourd’hui est en couleur.' : ici('Ici, vos vrais horaires : ceux-ci ne sont qu’un exemple pour montrer la mise en page.')) + '</p>' + horListe + '</div>' + semaineH + '</div></div></section>' +
    '<section class="venir"><div class="ve-g">' + photo('venir', 'rond', 've-ph', '(max-width: 760px) 60vw, 24vw', '') + '<div>' + sur(domicile ? 'Bon à savoir' : 'Pour venir') +
    titre(domicile ? 'Prévenez-moi <em>la veille.</em>' : 'Le plus simple <em>pour venir.</em>', 'moyen') +
    '<p class="txt rv">' + ici(domicile ? 'Ici, vos jours de tournée, le délai pour un rendez-vous et ce qui vous arrange.' : 'Ici, le stationnement le plus proche, l’arrêt de bus, l’accès en poussette ou en fauteuil.') + '</p></div></div></section>';

  var CONTENUS = { accueil: ACCUEIL, prestations: PRESTATIONS, salon: SALON, 'rendez-vous': RDV, infos: INFOS };

  /* ================= l'ouverture : le store ================= */
  var ouvActive = H.classList.contains('ouverture-active');
  var ouvHtml = ouvActive ? '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-mur"></div><div class="ouv-toile"></div>' +
    '<div class="ouv-lamb"><p class="ouv-nom">' + e(nom) + '</p></div><div class="ouv-feston"></div><p class="ouv-sous">' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</p></div>' : '';

  var PLUS = domicile
    ? ['Les coupes en images', 'Les mariages', 'Zones et frais de déplacement', 'Les cartes cadeaux', 'Les produits conseillés']
    : enfants ? ['La première coupe', 'Les anniversaires', 'Les coupes en images', 'Les cartes cadeaux', 'L’équipe']
      : ['L’équipe', 'Les coupes en images', 'Les cartes cadeaux', 'Les produits du salon', 'Le salon recrute'];

  function insecables(h) { return h.replace(/ ([?!;»])/g, ' $1').replace(/ :/g, ' :').replace(/« /g, '« '); }
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var store = '<div class="store" aria-hidden="true"></div>';
  document.body.innerHTML = insecables('<a class="evite" href="#contenu">Aller au contenu</a>' + ouvHtml +
    '<p class="prepare"><a href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<header class="tete" id="tete">' + store + '<div class="tete-g"><a class="marque" href="#accueil" data-page-lien="accueil"><b>' + e(nom) + '</b><small>' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<a class="bt plein petit" href="#rendez-vous" data-page-lien="rendez-vous">Rendez-vous</a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false"><span>Menu</span></button></div></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-l">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '"><b>' + p[1] + '</b><small>' + p[2] + '</small></a>'; }).join('') + '</div>' +
    '<div class="menu-bas">' + (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '') + '<button class="bt ligne" id="fermer-menu" type="button">Fermer</button></div></nav>' +
    '<div class="pivot" id="pivot" aria-hidden="true"><div class="pv-mur"></div><div class="pv-pied"></div><div class="pv-miroir"><div class="pv-face"><p class="pv-s" id="pv-s"></p><p class="pv-t" id="pv-t"></p><i class="pv-eclat"></i></div></div></div>' +
    '<main id="contenu" tabindex="-1">' + ids.map(function (id) { return '<div class="page" data-page="' + id + '">' + CONTENUS[id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-haut"><p class="pied-bientot lettrage">À bientôt' + (domicile ? ' chez vous' : ' au salon') + '<span class="pt-ex">!</span></p></div>' +
    '<div class="pied-g"><div class="pied-a"><p class="pied-nom">' + e(nom) + '</p><p class="pied-m">' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</p>' +
    (tel ? '<p><a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></p>' : '') + (insta ? '<p><a href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">@' + e(insta) + '</a></p>' : '') + '</div>' +
    '<div class="pied-pages"><p class="lab">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-plus"><p class="lab">Votre site peut avoir autant de pages que vous voulez, par exemple</p><ul>' + PLUS.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div></div>' +
    '<p class="pied-note">Maquette privée préparée pour ' + e(nom) + (ville ? ', ' + e(aVille) : '') + '. Rien n’est en ligne, rien n’est figé. Les passages soulignés (« Ici, … ») attendent vos mots, vos photos, vos horaires et vos tarifs. Durées indicatives, créneaux à confirmer.</p>' +
    (illu ? '<p class="pied-note">Photos d’illustration' + (VOS.length ? ' (hors vos photos)' : '') + ', à remplacer par les vôtres : Pexels, ' + e((F.credits || []).join(', ')) + '.</p>' : '') +
    '<div class="pied-bas"><a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites pour les indépendants</small></span></a>' +
    '<a class="bt plein" href="#rendez-vous" data-page-lien="rendez-vous">' + CTA + '</a></div></footer>' +
    '<p class="repondre">Cette maquette vous plaît ? Répondez simplement au message.</p>');

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.1 });
  function versY(y, vite) { if (lenis) lenis.scrollTo(y, { immediate: !!vite, force: true, duration: 1.3 }); else window.scrollTo(0, y); }

  /* les titres : chaque mot monte de derrière sa ligne (un mot ne se coupe jamais) */
  $$('h1.t, h2.t').forEach(function (el) {
    var n = 0;
    (function couper(noeud) {
      Array.prototype.slice.call(noeud.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/([ \t\n]+)/).forEach(function (w) {
            if (!w) return;
            if (/^[ \t\n]+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
            var m = document.createElement('span'); m.className = 'mot'; var i = document.createElement('span'); i.className = 'mi'; i.textContent = w;
            i.style.transitionDelay = (n++ * 0.06) + 's'; m.appendChild(i); f.appendChild(m);
          });
          noeud.replaceChild(f, c);
        } else if (c.nodeType === 1 && !c.classList.contains('ici')) couper(c);
      });
    })(el);
    el.classList.add('rv');
  });

  /* le nom de l'accueil : à la plus grande taille qui tient dans sa colonne */
  function ajuster() {
    $$('.page.active .ajuste').forEach(function (h) {
      var lignes = $$('.nl', h);
      h.style.fontSize = '100px';
      var w = h.clientWidth, max = 0;
      lignes.forEach(function (l) { max = Math.max(max, l.scrollWidth); });
      if (!max || !w) return;
      var vh = window.innerHeight, vw = window.innerWidth;
      var budget = vw < 760 ? 0.2 : disp === 'c' ? 0.25 : disp === 'a' ? 0.27 : 0.32;
      var taille = Math.min(100 * w / max * 0.97, vh * budget / (lignes.length * 0.95), vw < 760 ? 110 : 200);
      h.style.fontSize = Math.max(30, taille).toFixed(1) + 'px';
    });
  }
  function contenir() {
    $$('.page.active .t.geant, .page.active .ig-h').forEach(function (el) {
      el.style.fontSize = '';
      var w = el.clientWidth, s = el.scrollWidth;
      if (w && s > w + 1) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * w / s * 0.97).toFixed(1) + 'px';
    });
  }

  /* apparitions, et pause des mouvements sans fin hors de l'écran */
  var vigie = null, veille = null;
  if ('IntersectionObserver' in window) {
    vigie = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); if (x.target._vis !== undefined) { x.target._vis = x.isIntersecting; if (x.isIntersecting && !calme) lumiere(lenis ? lenis.scroll : window.scrollY); } }); }, { rootMargin: '80px 0px' });
  }
  function observer() {
    $$('.rv:not(.vu), .ph:not(.vu), .miroir:not(.vu), .pancarte:not(.vu)').filter(function (el) { return !el.closest('.heros'); }).forEach(function (el) { if (vigie && !calme) vigie.observe(el); else el.classList.add('vu'); });
    $$('.mur, .pancarte').forEach(function (el) { if (veille) veille.observe(el); });
  }
  observer();
  function lancerHeros() { $$('.page.active .heros, .page.active .heros .rv, .page.active .heros .ph, .page.active .heros .miroir, .page.active .heros .pancarte, .page.active .p-tete .rv, .page.active .p-tete .ph, .page.active .p-tete .pancarte').forEach(function (el) { el.classList.add('vu'); }); }

  /* ---------------- la lumière de la vitrine qui glisse sur les photos ----------------
     Les positions sont mesurées une fois (au changement de page, au redimensionnement) ;
     au défilement, on ne lit rien dans la page : on ne fait que déplacer le reflet des photos visibles. */
  var lums = [];
  function mesurer() {
    var sy = window.scrollY;
    lums = $$('.page.active .lum').map(function (f) {
      var r = f.getBoundingClientRect(), o = f._o || { el: f, ref: $('.reflet', f), vis: false };
      o.top = r.top + sy; o.h = r.height || 1; f._o = o;
      if (veille && !f._suivi) { f._suivi = true; f._vis = false; veille.observe(f); }
      return o;
    });
  }
  var vh = window.innerHeight;
  function lumiere(sy) {
    for (var i = 0; i < lums.length; i++) {
      var o = lums[i];
      if (o.el._vis === false) continue;
      var p = (sy + vh - o.top) / (vh + o.h);
      if (p < -0.1 || p > 1.1) continue;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      o.ref.style.transform = 'translate3d(' + (-62 + p * 124).toFixed(1) + '%,0,0)';
    }
  }

  /* ---------------- défilement ---------------- */
  var tete = $('#tete'), colle = false;
  function surDefile(sy) { var c = sy > 30; if (c !== colle) { colle = c; tete.classList.toggle('colle', c); } if (!calme) lumiere(sy); }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else {
    var attendu = false;
    window.addEventListener('scroll', function () { if (attendu) return; attendu = true; requestAnimationFrame(function () { attendu = false; surDefile(window.scrollY); }); }, { passive: true });
  }

  /* ---------------- la pancarte de la porte ---------------- */
  var etat = etatMaintenant();
  $$('.pancarte').forEach(function (p, i) {
    var b = $('.pc', p), txt = $('.pc-txt', p);
    var ferme = etat ? !etat.ouvert : false;
    if (etat && txt) txt.textContent = etat.txt;
    p.classList.toggle('dos', ferme);
    b.addEventListener('click', function () { p.classList.toggle('dos'); p.classList.add('touche'); });
  });

  /* ---------------- les pages, et le miroir qui pivote entre deux pages ---------------- */
  var pivot = $('#pivot'), pvT = $('#pv-t'), pvS = $('#pv-s'), enCours = false, pageActive = null;
  function activer(id, cible) {
    pageActive = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-page-lien]').forEach(function (a) { var on = a.dataset.pageLien === id && !a.closest('.page'); a.classList.toggle('ici-page', on); if (on && a.closest('.nav')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var pg = PAGES[ids.indexOf(id)];
    document.title = (id === 'accueil' ? '' : pg[1] + ', ') + nom + ', ' + metier.charAt(0).toLowerCase() + metier.slice(1) + (ville ? ' ' + aVille : '');
    ajuster(); contenir();
    var y = 0;
    if (cible) { var c = document.getElementById(cible); if (c) y = c.getBoundingClientRect().top + window.scrollY - 90; }
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    if (lenis) lenis.resize();
    mesurer(); surDefile(y);
    if (!H.classList.contains('ouverture-active')) setTimeout(lancerHeros, 60);
  }
  function aller(id, cible, sansMiroir) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === pageActive) {
      if (cible) { var c = document.getElementById(cible); if (c) versY(c.getBoundingClientRect().top + window.scrollY - 90); }
      else versY(0);
      return;
    }
    if (enCours) return;
    if (sansMiroir || calme) { activer(id, cible); return; }
    enCours = true;
    var p = PAGES[ids.indexOf(id)];
    /* 10/12 : le miroir montre le nom du salon (plus le mot de l'onglet qu'on vient de cliquer), réduit s'il dépasse */ pvT.textContent = nom; pvS.textContent = p[2]; pvT.style.fontSize = ''; for (var k = 0; k < 8 && (pvT.scrollWidth > pvT.clientWidth + 1 || pvT.offsetHeight > pvT.parentNode.clientHeight * 0.62); k++) pvT.style.fontSize = (parseFloat(getComputedStyle(pvT).fontSize) * 0.88) + 'px';
    pivot.classList.remove('sort'); pivot.classList.add('entre');
    setTimeout(function () {
      activer(id, cible);
      pivot.classList.add('sort');
      setTimeout(function () { pivot.classList.remove('entre', 'sort'); enCours = false; }, 700);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page-lien]');
    if (!a) return;
    ev.preventDefault();
    var id = a.dataset.pageLien;
    if (a.dataset.qui) choisirQui(a.dataset.qui, a.dataset.presta);
    if (id !== pageActive) { try { history.pushState(null, '', '#' + id); } catch (x) {} }
    aller(id, a.dataset.cible || '');
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* menu du téléphone */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 420); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (!menu.hidden) { fermerMenu(); return; }
    menu.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    var a = $('a', menu); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 50);
  });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- le tableau des prestations (onglets) ---------------- */
  var onglets = $$('.pl-onglets [role=tab]'), panneaux = $$('.pl-p'), tbMi = $$('.tb-mi .miroir');
  function onglet(i, focus) {
    onglets.forEach(function (o, j) { var on = j === i; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; panneaux[j].hidden = !on; if (tbMi[j]) tbMi[j].classList.toggle('on', on); });
    if (focus) onglets[i].focus();
    var p = panneaux[i]; p.classList.remove('arrive'); void p.offsetWidth; p.classList.add('arrive');
  }
  onglets.forEach(function (o, i) {
    o.addEventListener('click', function () { onglet(i); });
    o.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); onglet((i + 1) % onglets.length, true); }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); onglet((i - 1 + onglets.length) % onglets.length, true); }
    });
  });

  /* ---------------- le rendez-vous ---------------- */
  var S = { qui: QUI[0] ? QUI[0][0] : 'femme', l: 0, j: -1, h: -1 };
  var LIGNES = [];
  var zPresta = $('#rd-presta'), zHeures = $('#rd-heures'), caJ = $('#ca-j'), caH = $('#ca-heures'), caDur = $('#ca-dur'), meTxt = $('#me-txt');
  var MOMENTS_SANS = [['Le matin', 9 * 60, 12 * 60], ['Le midi', 12 * 60, 14 * 60], ['L’après-midi', 14 * 60, 17 * 60], ['En fin de journée', 17 * 60, 19 * 60]];
  function choisirQui(q, k) {
    if (!QUI.some(function (x) { return x[0] === q; })) return;
    S.qui = q; S.l = 0;
    LIGNES = lignesPour(q);
    if (k) { var i = -1; LIGNES.some(function (l, j) { if (l.k === k) { i = j; return true; } return false; }); if (i >= 0) S.l = i; }
    $$('.qui').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.q === q); });
    zPresta.innerHTML = LIGNES.map(function (l, i) { return '<button type="button" class="pr" data-l="' + i + '" aria-pressed="' + (i === S.l) + '"><b>' + e(l.t) + '</b><small>' + duree(l.a, l.b) + '</small></button>'; }).join('');
    $$('.pr', zPresta).forEach(function (b) { b.addEventListener('click', function () { S.l = +b.dataset.l; $$('.pr', zPresta).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); heures(); }); });
    heures();
  }
  function creneaux(d, dur) {
    if (!HOR) return MOMENTS_SANS.map(function (m) { return { t: m[0], a: m[1], b: m[2], moment: true }; });
    var out = [];
    HOR[d.getDay()].forEach(function (iv) { for (var t = iv[0]; t + dur <= iv[1]; t += 30) out.push({ t: hhmm(t), a: t, b: t + dur }); });
    return out;
  }
  function premierJour() { for (var i = 0; i < jours.length; i++) if (!HOR || HOR[jours[i].getDay()].length) return i; return 0; }
  function heures() {
    if (S.j < 0) S.j = premierJour();
    $$('.jour').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.j === S.j); });
    var l = LIGNES[S.l] || { a: 30, b: 45, t: 'une prestation' };
    var cr = creneaux(jours[S.j], l.b);
    if (S.h >= cr.length) S.h = -1;
    zHeures.innerHTML = cr.length ? cr.map(function (c, i) { return '<button type="button" class="heure' + (c.moment ? ' moment' : '') + '" data-h="' + i + '" aria-pressed="' + (i === S.h) + '">' + c.t + '</button>'; }).join('') : '<p class="petit">Aucun créneau ce jour-là pour cette durée.</p>';
    $$('.heure', zHeures).forEach(function (b) { b.addEventListener('click', function () { S.h = +b.dataset.h; $$('.heure', zHeures).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); carnet(cr); composer(cr); }); });
    if (!HOR) zHeures.insertAdjacentHTML('beforeend', '<p class="petit rd-sans">' + ici('Ici, vos horaires : les vrais créneaux s’afficheront selon vos jours d’ouverture.') + '</p>');
    carnet(cr); composer(cr);
  }
  $$('.jour').forEach(function (b) { b.addEventListener('click', function () { S.j = +b.dataset.j; S.h = -1; heures(); }); });
  $$('.qui').forEach(function (b) { b.addEventListener('click', function () { choisirQui(b.dataset.q); }); });
  function carnet(cr) {
    var d = jours[S.j], l = LIGNES[S.l] || { a: 30, b: 45, t: '' };
    caJ.textContent = maj(JOURS[d.getDay()]) + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
    var iv = HOR ? HOR[d.getDay()] : [[9 * 60, 19 * 60]];
    var deb = Math.floor(Math.min.apply(null, iv.map(function (x) { return x[0]; })) / 60) * 60, fin = Math.ceil(Math.max.apply(null, iv.map(function (x) { return x[1]; })) / 60) * 60;
    if (!isFinite(deb)) { deb = 9 * 60; fin = 19 * 60; }
    var tot = fin - deb, html = '';
    for (var t = deb; t < fin; t += 60) {
      var ouvert = iv.some(function (x) { return t + 30 > x[0] && t + 30 <= x[1]; });
      html += '<div class="ca-h' + (ouvert ? '' : ' ferme') + '" style="height:' + (60 / tot * 100).toFixed(3) + '%"><span>' + (t / 60) + ' h</span></div>';
    }
    var c = S.h >= 0 ? cr[S.h] : null;
    var pr = ($('#rd-prenom').value || '').trim();
    if (c) {
      html += '<div class="ca-rdv" style="top:' + ((c.a - deb) / tot * 100).toFixed(2) + '%;min-height:' + (Math.max(c.b - c.a, 25) / tot * 100).toFixed(2) + '%"><span>' + (c.moment ? e(c.t) : c.t) + ', ' + e(l.t.toLowerCase()) + (pr ? ' (' + e(pr) + ')' : '') + '</span><small>à confirmer</small></div>';
    } else html += '<div class="ca-vide"><span>Choisissez une heure</span></div>';
    caH.innerHTML = html;
    caH.classList.remove('ecrit'); void caH.offsetWidth; if (c) caH.classList.add('ecrit');
    caDur.innerHTML = l.t ? 'Durée indicative : <b>' + duree(l.a, l.b) + '</b>' : '';
  }
  function composer(cr) {
    var l = LIGNES[S.l], d = jours[S.j], c = S.h >= 0 && cr ? cr[S.h] : null;
    var pr = ($('#rd-prenom').value || '').trim(), com = $('#rd-commune') ? ($('#rd-commune').value || '').trim() : '';
    var quiTxt = { femme: 'pour une femme', homme: 'pour un homme', enfant: 'pour un enfant' }[S.qui];
    if (l && /femme|homme|enfant|ado|barbe|mariée/i.test(l.t)) quiTxt = '';
    var quand = JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + (c ? (c.moment ? ', ' + c.t.toLowerCase() : ' à ' + c.t) : '');
    var txt = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je souhaiterais ' + (domicile ? 'un passage à domicile' : 'un rendez-vous') + ' : ' + (l ? l.t.toLowerCase() : 'une coupe') + (quiTxt ? ' ' + quiTxt : '') + ', ' + quand + ', si c’est possible.' +
      (com ? ' À ' + com + '.' : '') + ' Merci de me confirmer !' + (pr ? ' ' + pr : '');
    meTxt.textContent = insecables(txt);
    var sms = $('#me-sms'), ml = $('#me-mail');
    if (sms) sms.href = 'sms:' + telUrl(mobile) + '?body=' + encodeURIComponent(txt);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(txt);
  }
  $('#rd-prenom').addEventListener('input', function () { heures(); });
  if ($('#rd-commune')) $('#rd-commune').addEventListener('input', function () { composer(creneaux(jours[S.j], (LIGNES[S.l] || { b: 45 }).b)); });
  if (QUI.length) choisirQui(S.qui);

  /* ---------------- l'ouverture ---------------- */
  var depart = (location.hash || '#accueil').slice(1);
  activer(ids.indexOf(depart) >= 0 ? depart : 'accueil');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuster(); contenir(); if (lenis) lenis.resize(); mesurer(); surDefile(window.scrollY); });
  window.addEventListener('load', function () { mesurer(); surDefile(window.scrollY); });
  var tAj;
  window.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(function () { vh = window.innerHeight; ajuster(); contenir(); mesurer(); surDefile(window.scrollY); }, 150); });

  /* Le store : pendant le chargement, il se déroule depuis le haut de l'écran, le nom du salon peint sur son lambrequin.
     Quand tout est prêt, il remonte d'un coup (le lambrequin se replie) et se range exactement à la place du store
     rayé de l'en-tête, pendant que le mur s'efface sur l'accueil. */
  var ouv = $('#ouv');
  if (ouv) {
    if (lenis) lenis.stop();
    var oT = $('.ouv-toile', ouv), oL = $('.ouv-lamb', ouv), oF = $('.ouv-feston', ouv), oM = $('.ouv-mur', ouv), oN = $('.ouv-nom', ouv);
    var oW = window.innerWidth, oH = window.innerHeight, oPetit = oW <= 760;
    var sto = $('.tete .store'), r0 = sto ? sto.getBoundingClientRect() : { top: 0, height: 18 };
    var hautStore = r0.top, basStore = r0.top + r0.height;
    var lambH = Math.round(Math.min(Math.max(oH * (oPetit ? 0.12 : 0.15), 70), 128));
    var basA = oH * (oPetit ? 0.56 : 0.6), oS = $('.ouv-sous', ouv);
    var oAjuste = function () {
      oN.style.fontSize = '100px';
      var w = oN.scrollWidth || 1;
      oN.style.fontSize = Math.min(100 * oW * (oPetit ? 0.84 : 0.7) / w, lambH * 0.62).toFixed(1) + 'px';
      ouv.classList.add('ouv-polices');
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(oAjuste); else oAjuste();
    oL.style.height = lambH + 'px';
    var eDeux = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var eSort = function (x) { return 1 - Math.pow(1 - x, 3); };
    var borne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    lancerOuverture({
      el: ouv, duree: 900, seuil: 0.08,
      images: $$('.page.active .heros img').slice(0, 3),
      rendu: function (a, b) {
        // le bas de la toile : il descend pendant le chargement, puis remonte jusqu'au bas du store de l'en-tête
        var bas = basA * eSort(a);
        var g = eDeux(borne(b / 0.8));
        if (b > 0) bas = bas + (basStore - bas) * g;
        var haut = hautStore * eSort(borne((b - 0.35) / 0.5));
        var pli = 1 - eSort(borne(b / 0.55));
        oT.style.transform = 'translate3d(0,' + (bas - oH).toFixed(2) + 'px,0)';
        oT.style.clipPath = 'inset(' + Math.max(0, haut - (bas - oH)).toFixed(1) + 'px 0 0 0)';
        oL.style.transform = 'translate3d(0,' + bas.toFixed(2) + 'px,0) scaleY(' + pli.toFixed(4) + ')';
        oN.style.opacity = borne(1 - b / 0.25).toFixed(3);
        oF.style.transform = 'translate3d(0,' + (bas + lambH * pli - 0.5).toFixed(2) + 'px,0)';
        // le mur s'efface d'un coup bref dès que le store remonte (pas de long fondu pâle sur l'accueil)
        oM.style.opacity = (1 - eSort(borne(b / 0.16))).toFixed(3);
        oS.style.transform = 'translate3d(0,' + (bas + lambH * pli + 34).toFixed(2) + 'px,0)';
        oS.style.opacity = (borne(a * 3) * (1 - borne(b / 0.2))).toFixed(3);
      },
      lance: lancerHeros,
      fin: function () { if (lenis) lenis.start(); }
    });
  } else lancerHeros();

  /* ================= l'ouverture (07/12) : un chargement court dans la DA, puis le site s'ouvre =================
     Plus de « Bonjour ». Le chargement attend les polices et les photos de la couverture (0,8 s au moins, 2,5 s au plus),
     puis se transforme directement en l'accueil. ?sansbonjour la saute (et ?calme=1).
     Pour les planches : ?ouverture=0.4 fige l'image (de 0 à 1 le chargement, de 1 à 2 la transition), ?lent=4 la ralentit. */
  function lancerOuverture(o) {
    var Q = location.search, m = Q.match(/[?&]ouverture=([\d.]+)/), fige = m ? Math.max(0, Math.min(2, +m[1])) : null;
    var lent = Math.max(1, +((Q.match(/[?&]lent=([\d.]+)/) || [])[1]) || 1);
    var MIN = 800 * lent, MAX = 2500 * lent, DB = o.duree * lent, pret = false, lance = false, finie = false;
    var attentes = (o.images || []).filter(Boolean).map(function (img) {
      return new Promise(function (ok) {
        function dec() { if (img.decode) img.decode().then(ok, ok); else ok(); }
        if (img.complete && img.naturalWidth) dec(); else { img.addEventListener('load', dec); img.addEventListener('error', ok); }
      });
    });
    if (document.fonts && document.fonts.ready) attentes.push(document.fonts.ready);
    (o.attentes || []).forEach(function (p) { attentes.push(p); });
    Promise.all(attentes.map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(function () { pret = true; });
    function lancer() { if (!lance) { lance = true; if (o.lance) o.lance(); } }
    function finir() { if (finie) return; finie = true; lancer(); H.classList.remove('ouverture-active'); if (o.el && o.el.parentNode) o.el.parentNode.removeChild(o.el); if (o.fin) o.fin(); }
    o.rendu(0, 0);
    if (fige != null) {
      var t1 = performance.now();
      (function guette() {
        if (!pret && performance.now() - t1 < MAX) { setTimeout(guette, 50); return; }
        var a = Math.min(1, fige), b = Math.max(0, fige - 1);
        o.rendu(a, b);
        if (fige > 1 && b >= (o.seuil || 0)) lancer();
        if (fige >= 2) finir();
      })();
      return;
    }
    var t0 = performance.now(), avant = t0, a = 0, tB = 0;
    requestAnimationFrame(function pas(now) {
      var dt = Math.min(64, Math.max(0, now - avant)), t = now - t0; avant = now;
      if (!tB) {
        var lin = t / MIN, cible = (pret || t > MAX) ? lin : Math.min(lin, 0.9 * (1 - Math.exp(-t / (650 * lent))));
        a = Math.min(1, a + Math.min(Math.max(0, cible - a), dt / (420 * lent)));
        o.rendu(a, 0);
        if (a >= 1) tB = now;
      } else {
        var b = Math.min(1, (now - tB) / DB);
        o.rendu(1, b);
        if (b >= (o.seuil || 0)) lancer();
        if (b >= 1) { finir(); return; }
      }
      requestAnimationFrame(pas);
    });
  }
})();

/* ===== Passe qualité du 10/12 : questions qui s'ouvrent en douceur, espaces insécables (pas de « ? » ou « : » seul en début de ligne) ===== */
(function () {
  var calme = document.documentElement.classList.contains('calme');
  function doux(d) {
    if (d.__doux) return; d.__doux = 1;
    var s = d.querySelector('summary'); if (!s) return;
    s.addEventListener('click', function (ev) {
      if (calme || !d.animate) return;
      ev.preventDefault();
      var c = getComputedStyle(d), bord = parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth) + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom);
      var ferme = s.offsetHeight + bord, debut = d.offsetHeight, ouvrir = !d.open || d.__fermeture;
      if (d.__anim) d.__anim.cancel();
      d.style.overflowY = 'clip';
      if (ouvrir) { d.__fermeture = false; d.open = true; }
      else d.__fermeture = true;
      var fin = ouvrir ? d.scrollHeight + parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth) : ferme;
      var a = d.animate({ height: [debut + 'px', fin + 'px'] }, { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.25,.8,.25,1)' });
      d.__anim = a;
      a.onfinish = function () { d.__anim = null; if (d.__fermeture) { d.open = false; d.__fermeture = false; } d.style.overflowY = ''; };
      a.oncancel = function () { d.style.overflowY = ''; };
    });
  }
  var NB = ' ', ESP = ' ';
  function insec(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), t, liste = [];
    while ((t = w.nextNode())) { var p = t.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.isContentEditable) continue; liste.push(t); }
    liste.forEach(function (t) {
      var v = t.data, n = v.replace(/[ \t\n]+([?!:;»])/g, NB + '$1').replace(/«[ \t\n]+/g, '«' + NB).replace(/(\d)[ \t\n]+(h|min|€|%|km|ans?\b)/g, '$1' + ESP + '$2').replace(/(\d)[ \t\n]+(\d{2}\b)/g, '$1' + ESP + '$2');
      if (n !== v) t.data = n;
    });
  }
  function tout() { document.querySelectorAll('details').forEach(doux); insec(document.body); }
  tout();
  var minu, mo = new MutationObserver(function () { clearTimeout(minu); minu = setTimeout(tout, 60); });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
})();
/* 10/12 passe qualité : le nom du salon tient dans l'en-tête du téléphone (plus de « ... ») */
(function () {
  function ajuste() {
    var b = document.querySelector('.marque b'); if (!b) return;
    b.style.fontSize = '';
    var f = parseFloat(getComputedStyle(b).fontSize);
    while (b.scrollWidth > b.clientWidth + 1 && f > 15) { f -= 1; b.style.fontSize = f + 'px'; }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuste);
  ajuste(); var mr; addEventListener('resize', function () { clearTimeout(mr); mr = setTimeout(ajuste, 120); });
})();

/* 10/12 seconde passe : dans une liste ou une grille, les éléments apparaissent l'un après l'autre (cascade douce) */
(function () {
  function cascade() {
    var vus = [];
    document.querySelectorAll('.rv:not([data-cascade])').forEach(function (el) {
      var p = el.parentElement; if (!p || vus.indexOf(p) >= 0) return; vus.push(p);
      var fr = [].filter.call(p.children, function (c) { return c.classList.contains('rv'); });
      fr.forEach(function (c, i) {
        c.setAttribute('data-cascade', '');
        if (fr.length < 3 || c.classList.contains('vu') || getComputedStyle(c).transitionDelay !== '0s') return;
        c.style.transitionDelay = (Math.min(i, 5) * 0.09).toFixed(2) + 's';
        c.addEventListener('transitionend', function f() { c.style.transitionDelay = ''; c.removeEventListener('transitionend', f); });
      });
    });
  }
  cascade();
  var mc, mo = new MutationObserver(function () { clearTimeout(mc); mc = setTimeout(cascade, 30); });
  mo.observe(document.body, { childList: true, subtree: true });
})();
