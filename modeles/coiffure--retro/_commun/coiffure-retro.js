/* Famille « coiffure », DA « Rétro » (09/12/2026, Kazura).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le registre des pochettes de disques et des affiches des années 70, au présent : une display ronde et pleine,
   des aplats chauds (orange brûlé, moutarde, chocolat, saumon, olive, crème), des arches concentriques dont le bord
   ondule comme une mise en plis, des rubans arrondis qui traversent les sections, de vraies photos de cheveux en
   mouvement dans des arches et des pilules, un grain photo léger.
   Les moments utiles : l'enseigne du jour (les horaires d'aujourd'hui, ouvert ou fermé), la carte en pochette de
   disque qu'on retourne, « Votre prochaine coupe » (longueur, envie, pour qui : une proposition et la demande par SMS),
   et la demande de rendez-vous composée qui part du téléphone du visiteur.
   Ne lit jamais le réglage « animations réduites » du système : tout bouge toujours, sauf avec ?calme=1. */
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
  function min1(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre salon', metier = F.metier || 'Salon de coiffure', ville = F.ville || '';
  var prenom = F.prenom || '';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var barbier = /barbi|barber/i.test(metier);
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  var insta = String(F.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '');
  var fb = String(F.facebook || '').trim();
  var adresse = F.adresse || '';
  var horaires = Array.isArray(F.horaires) ? F.horaires : (F.horaires ? [F.horaires] : []);
  var communes = F.communes || [];
  var je = domicile;
  var chez = domicile ? 'chez vous' : 'au salon';
  var lieu = domicile ? 'À domicile' : 'Le salon';
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var auj = new Date();

  /* ================= les prestations (textes vrais pour tout salon ; prix jamais inventés) ================= */
  var P = {
    femme: { t: 'Coupe femme', ti: 'La *coupe*', face: 'A', p: 'Courte, mi-longue ou longue : elle se décide face au miroir, avec vous. La matière de vos cheveux, votre visage, le temps que vous voulez y passer le matin. Puis le shampoing, la coupe, le brushing.',
      l: ['Coupe et brushing, cheveux courts', 'Coupe et brushing, cheveux mi-longs', 'Coupe et brushing, cheveux longs', 'Brushing seul', 'Reprise de frange'],
      c: 'Une coupe se reprend toutes les six à dix semaines pour garder sa ligne.' },
    homme: { t: 'Coupe homme', ti: 'La coupe *homme*', face: 'A', p: 'Aux ciseaux, à la tondeuse ou les deux : une nuque nette, un dégradé propre, une coupe qui repousse bien et se coiffe en deux minutes.',
      l: ['Coupe aux ciseaux', 'Coupe tondeuse et dégradé', 'Coupe et shampoing', 'Contours et nuque'],
      c: 'Un dégradé court se rafraîchit toutes les trois à quatre semaines.' },
    enfant: { t: 'Coupe enfant', ti: 'Les *petits*', face: 'A', p: 'Une coupe rapide et dans la bonne humeur, pour les petits comme pour les ados. On prend le temps de rassurer avant de sortir les ciseaux.',
      l: ['Coupe enfant', 'Coupe junior'],
      c: 'Le matin, après une bonne nuit, les petits tiennent souvent mieux en place.' },
    couleur: { t: 'Couleur', ti: 'La *couleur*', face: 'B', p: 'Couvrir les cheveux blancs, raviver une teinte, changer franchement : la nuance se choisit à la lumière du jour, sur vos cheveux, après un vrai diagnostic.',
      l: ['Diagnostic couleur', 'Couleur racines', 'Couleur complète', 'Patine (gloss)'],
      c: 'Un test de tolérance est conseillé 48 h avant une première coloration.' },
    balayage: { t: 'Balayage', ti: 'Le *balayage*', face: 'B', p: 'Des reflets peints à main levée, qui éclairent sans démarcation et repoussent en douceur : la lumière là où le soleil la poserait.',
      l: ['Balayage', 'Ombré', 'Patine après éclaircissement'],
      c: 'Un balayage se reprend tous les trois à quatre mois ; une patine entre deux ravive le reflet.' },
    meches: { t: 'Mèches', ti: 'Les *mèches*', face: 'B', p: 'Fines ou plus marquées, posées au papier, pour éclaircir exactement où vous le voulez : autour du visage, sur le dessus, dans toute la chevelure.',
      l: ['Mèches, cheveux courts', 'Mèches, cheveux longs', 'Quelques mèches autour du visage'],
      c: 'Rincez à l’eau tiède : l’eau très chaude fait partir le reflet plus vite.' },
    lissage: { t: 'Soins et lissage', ti: 'Les *soins*', face: 'B', p: 'Un soin profond qui nourrit la fibre, un lissage qui discipline pour plusieurs semaines, un massage du cuir chevelu au bac : le moment où l’on ne fait rien d’autre.',
      l: ['Soin profond au bac', 'Lissage', 'Brushing lissé'],
      c: 'Après une couleur, un soin dans la semaine aide le reflet à tenir.' },
    chignon: { t: 'Chignons et mariées', ti: 'Le *chignon*', face: 'B', p: 'Le chignon de la mariée, celui des invitées, une attache pour un soir : pensé avec la robe, essayé avant le jour, fait pour tenir jusqu’au bout de la nuit.',
      l: ['Chignon ou attache', 'Coiffure de mariée, avec essai', 'Coiffure d’invitée'],
      c: 'L’essai se fait de préférence un à deux mois avant le mariage, avec une photo de la robe.' },
    barbe: { t: 'Barbier', ti: 'La *barbe*', face: 'A', p: 'Taillée à la tondeuse et aux ciseaux, contours nets au rasoir, serviette chaude : le rituel du barbier, sans se presser.',
      l: ['Taille de barbe', 'Contours au rasoir', 'Coupe et barbe'],
      c: 'Une barbe se reprend toutes les deux à trois semaines pour garder ses lignes.' }
  };
  var ORDRE_P = ['femme', 'homme', 'enfant', 'barbe', 'couleur', 'balayage', 'meches', 'lissage', 'chignon'];
  var presta = (F.prestations || []).filter(function (k) { return P[k]; });
  if (!presta.length) presta = barbier ? ['homme', 'barbe', 'enfant'] : domicile ? ['femme', 'homme', 'enfant', 'couleur'] : ['femme', 'homme', 'enfant', 'couleur', 'balayage'];
  presta = ORDRE_P.filter(function (k) { return presta.indexOf(k) >= 0; });
  var aCouleur = presta.some(function (k) { return k === 'couleur' || k === 'balayage' || k === 'meches'; });
  var aMariage = presta.indexOf('chignon') >= 0;
  var aFemme = presta.indexOf('femme') >= 0, aHomme = presta.indexOf('homme') >= 0 || presta.indexOf('barbe') >= 0, aEnfant = presta.indexOf('enfant') >= 0;
  /* les pistes de la pochette : face A les coupes, face B le reste */
  var pistes = { A: [], B: [] };
  presta.forEach(function (k) { pistes[P[k].face].push(k); });
  if (!pistes.B.length && pistes.A.length > 2) pistes.B = pistes.A.splice(Math.ceil(pistes.A.length / 2));

  /* ================= les horaires : lus dans la fiche, jamais inventés ================= */
  var NJ = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };
  var semaine = {}; // jour -> { txt, ferme, plages: [[min, max], ...] }
  horaires.forEach(function (ligne) {
    var l = String(ligne).toLowerCase(), i = l.indexOf(':'), tete = i >= 0 ? l.slice(0, i) : l, reste = i >= 0 ? String(ligne).slice(i + 1).trim() : '';
    var jours = [], m, re = /(dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi)/g, trouves = [];
    while ((m = re.exec(tete))) trouves.push(m[1]);
    if (!trouves.length) return;
    if (/\bau\b/.test(tete) && trouves.length >= 2) {
      var a = NJ[trouves[0]], b = NJ[trouves[1]];
      for (var k = 0; k < 7; k++) { var d = (a + k) % 7; jours.push(d); if (d === b) break; }
    } else trouves.forEach(function (j) { jours.push(NJ[j]); });
    var ferme = /ferm/i.test(reste);
    var plages = [], rh = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:à|-|a)\s*(\d{1,2})\s*h\s*(\d{2})?/gi, x;
    while ((x = rh.exec(reste))) plages.push([+x[1] * 60 + (+x[2] || 0), +x[3] * 60 + (+x[4] || 0)]);
    jours.forEach(function (d) { semaine[d] = { txt: reste, ferme: ferme && !plages.length, plages: plages }; });
  });
  var aHoraires = Object.keys(semaine).length > 0;
  function hFr(mn) { var h = Math.floor(mn / 60), m = mn % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function texteJour(d) {
    var j = semaine[d];
    if (!j) return aHoraires ? 'Sur rendez-vous' : '';
    if (j.ferme) return 'Fermé';
    if (j.plages.length) return j.plages.map(function (p) { return hFr(p[0]) + ' à ' + hFr(p[1]); }).join(', ');
    return j.txt || 'Sur rendez-vous';
  }
  function ouvertLe(d) { var j = semaine[d]; return !!(j && !j.ferme && j.plages.length); }
  function statut(d, maintenant) {
    if (!aHoraires) return null;
    var j = semaine[d], estAuj = d === auj.getDay();
    if (!estAuj) return ouvertLe(d) ? { cls: 'ouvert', t: 'Ouvert ce jour-là' } : (j && j.ferme ? { cls: 'ferme', t: 'Fermé ce jour-là' } : { cls: 'rdv', t: 'Sur rendez-vous' });
    var mn = maintenant.getHours() * 60 + maintenant.getMinutes();
    if (j && j.plages.length) {
      for (var i = 0; i < j.plages.length; i++) {
        if (mn >= j.plages[i][0] && mn < j.plages[i][1]) return { cls: 'ouvert', t: 'Ouvert jusqu’à ' + hFr(j.plages[i][1]) };
        if (mn < j.plages[i][0]) return { cls: 'bientot', t: (i ? 'Réouvre à ' : 'Ouvre à ') + hFr(j.plages[i][0]) };
      }
    }
    for (var k = 1; k < 8; k++) {
      var dd = (d + k) % 7;
      if (ouvertLe(dd)) return { cls: 'ferme', t: 'Fermé, on rouvre ' + (k === 1 ? 'demain' : JOURS[dd]) + ' à ' + hFr(semaine[dd].plages[0][0]) };
    }
    return { cls: 'ferme', t: 'Fermé aujourd’hui' };
  }

  /* ================= les photos ================= */
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var ORDRE_VOS = ['une', 'sal1', 'pochette', 'v1', 'sal2', 'fin', 'v2', 'rdv'];
  var AUX_VOS = {};
  ORDRE_VOS.forEach(function (slot, i) { if (VOS[i]) AUX_VOS[slot] = VOS[i]; });
  function src(slot) { return AUX_VOS[slot] ? AUX_VOS[slot].f : '../_commun/photos/' + (PH[slot] || 'vol-01') + '.webp'; }
  function img(slot, tailles, alt, vite) {
    if (AUX_VOS[slot]) return '<img src="' + AUX_VOS[slot].f + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
    var k = PH[slot] || 'vol-01';
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  /* une arche : la photo dans une porte arrondie, entourée de bandes concentriques dont le bord ondule (dessinées par arches()) */
  function arche(slot, cls, n, tailles, alt, vite) {
    return '<figure class="arc ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '" data-bandes="' + (n || 4) + '"><svg class="arc-svg" aria-hidden="true"></svg><div class="arc-ph ph">' + img(slot, tailles, alt, vite) + '</div></figure>';
  }
  function pilule(slot, cls, tailles, alt, vite) {
    return '<figure class="pil ph ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '">' + img(slot, tailles || '30vw', alt, vite) + '</figure>';
  }
  /* un ruban : quatre bandes de couleur qui traversent en courbe douce (le trait se dessine en arrivant à l'écran) */
  var nRuban = 0;
  function ruban(cls, forme) {
    var d = forme === 2 ? 'M-20 40 C 180 40, 260 140, 500 120 S 820 20, 1020 70' : forme === 3 ? 'M-20 110 C 240 110, 300 20, 520 30 S 860 130, 1020 90' : 'M-20 90 C 200 100, 330 20, 520 40 S 800 120, 1020 40';
    var s = '';
    for (var i = 0; i < 4; i++) s += '<path class="rb rb' + i + '" d="' + d + '" transform="translate(0 ' + (i * 27 - 40) + ')" pathLength="1" vector-effect="non-scaling-stroke"/>';
    nRuban++;
    return '<div class="ruban ' + (cls || '') + '" aria-hidden="true"><svg viewBox="0 0 1000 160" preserveAspectRatio="none">' + s + '</svg></div>';
  }

  /* les titres : mots insécables qui montent, *mot* en italique d'accent */
  function mots(t) {
    var dedans = false;
    return String(t).split(' ').map(function (m) {
      if (m.charAt(0) === '*') dedans = true;
      var it = dedans;
      if (/\*[,.:!?]?$/.test(m)) dedans = false;
      var txt = m.replace(/\*/g, '');
      return '<span class="w"><span' + (it ? ' class="it"' : '') + '>' + e(txt) + '</span></span>';
    }).join(' ');
  }
  function t(texte, niv, cls) { niv = niv || 2; return '<h' + niv + ' class="tt ' + (cls || '') + '">' + mots(texte) + '</h' + niv + '>'; }
  function lab(x, cls) { return '<p class="lab rv ' + (cls || '') + '">' + x + '</p>'; }
  function bouton(page, txt, cls, cible) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-aller="' + page + '"' + (cible ? ' data-cible="' + cible + '"' : '') + '><span>' + txt + '</span></a>'; }

  /* le nom en logotype : mots insécables, « et » / « & » / « du » en italique d'accent, taille selon la longueur */
  function logotype(cls) {
    var mm = nom.split(/\s+/);
    var long = nom.length, plusLong = Math.max.apply(null, mm.map(function (m) { return m.length; }));
    var taille = long <= 8 ? 'xl' : long <= 16 ? 'l' : long <= 26 ? 'm' : 's';
    if (plusLong > 11 && taille !== 's') taille = { xl: 'l', l: 'm', m: 's' }[taille];
    var petits = /^(et|&|de|du|des|la|le|les|à|au|aux|en|d’|l’|chez)$/i;
    return '<span class="logo ' + (cls || '') + ' t-' + taille + '">' + mm.map(function (m, i) {
      return '<span class="lw' + (petits.test(m) ? ' it' : '') + '">' + m.split('').map(function (c, j) { return '<span class="lc" style="--i:' + (i * 3 + j) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ') + '</span>';
  }

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil', 'Face A'], ['carte', 'La carte', 'Les prestations'], ['coupe', 'Votre coupe', 'Votre prochaine coupe'],
    ['salon', domicile ? 'À domicile' : 'Le salon', domicile ? 'Chez vous' : 'L’ambiance'], ['rdv', domicile ? 'Rendez-vous' : 'Rendez-vous', 'Composer sa demande']];
  var ids = PAGES.map(function (p) { return p[0]; });
  var metierM = min1(metier);
  var accroche = F.accroche || (barbier ? 'Coupe, dégradé, barbe taillée net : le bon son, la serviette chaude, et l’on repart comme neuf.' :
    domicile ? 'Coupe, couleur, brushing : le salon vient chez vous, avec le matériel, la bonne humeur et le temps qu’il faut.' :
    'Coupe, couleur, brushing : un salon où l’on vient pour ses cheveux et où l’on repart avec le sourire.');

  function apercu() {
    return '<div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '</a><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>';
  }
  function entete() {
    return '<header class="tete"><a class="tete-nom" href="#accueil" data-aller="accueil"><b>' + e(nom) + '</b><small>' + e(metier) + (ville ? ' à ' + e(ville) : '') + '</small></a>' +
      '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('') + '</nav>' +
      '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '<a class="bt petit plein" href="#rdv" data-aller="rdv"><span>' + (domicile ? 'Demander un passage' : 'Rendez-vous') + '</span></a>' +
      '<button class="mbt" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><i></i></button></div></header>' +
      '<div class="menu" id="menu" hidden><div class="menu-arc" aria-hidden="true"></div><nav>' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '" style="--i:' + i + '"><small>' + e(p[2]) + '</small>' + e(p[1]) + '</a>'; }).join('') + '</nav>' +
      '<div class="menu-bas">' + (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '"><span>Appeler, ' + telFr(tel) + '</span></a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';
  }

  /* ---------- l'affiche (accueil) ---------- */
  function affiche() {
    var kick = '<p class="kick rv"><span>' + e(metier) + '</span>' + (ville ? '<span class="kv">à ' + e(ville) + '</span>' : '') + '</p>';
    var btns = '<div class="bts rv">' + bouton('rdv', domicile ? 'Demander un passage' : 'Prendre rendez-vous', 'plein') +
      (tel ? '<a class="bt" href="tel:' + telUrl(tel) + '"><span>' + telFr(tel) + '</span></a>' : bouton('coupe', 'Votre prochaine coupe')) + '</div>';
    var txt = '<p class="lead rv">' + e(accroche) + '</p>';
    var disp = (H.className.match(/disp-([abc])/) || [])[1] || 'a';
    var vis;
    if (disp === 'b') vis = '<div class="une-vis">' + arche('une', 'une-arc grand', 6, '(max-width: 800px) 70vw, 34vw', 'Cheveux en mouvement', true) + '</div>';
    else if (disp === 'c') vis = '<div class="une-vis">' + pilule('h1', 'une-p1', '20vw', '', true) + arche('une', 'une-arc', 4, '(max-width: 800px) 70vw, 28vw', 'Cheveux en mouvement', true) + pilule('h2', 'une-p2', '20vw', '', true) + '</div>';
    else vis = '<div class="une-vis">' + arche('une', 'une-arc', 5, '(max-width: 800px) 80vw, 36vw', 'Cheveux en mouvement', true) + '</div>';
    return '<section class="une" data-ton="fond"><div class="une-txt">' + kick + '<h1 class="une-nom">' + logotype('une-logo') + '</h1>' + txt + btns + '</div>' + vis +
      (VOS.length ? '' : '<p class="illus">photos d’illustration, à remplacer par les vôtres</p>') + '</section>';
  }

  /* ---------- l'enseigne du jour ---------- */
  function enseigne() {
    var d = auj.getDay();
    var jours = [1, 2, 3, 4, 5, 6, 0].map(function (j) {
      var cls = 'jr' + (j === d ? ' auj' : '') + (aHoraires && !ouvertLe(j) ? ' clos' : '');
      return '<button type="button" class="' + cls + '" data-j="' + j + '" aria-pressed="' + (j === d) + '">' + JC[j] + '</button>';
    }).join('');
    return '<section class="ens" data-ton="c1"><div class="ens-in">' +
      '<div class="ens-pil rv" aria-live="polite"><span class="ens-q">Aujourd’hui</span><span class="ens-j roul" data-roul="jour"></span><span class="ens-h roul" data-roul="heures"></span><span class="ens-s"></span></div>' +
      '<div class="ens-bas rv"><div class="jours" role="group" aria-label="Choisir un jour">' + jours + '</div>' +
      '<p class="ens-note">' + (aHoraires ? (adresse ? e(adresse) + (ville ? ', ' + e(ville) : '') : (domicile ? 'Passages ' + (communes.length ? 'à ' + e(ville) + ' et alentours' : 'sur rendez-vous') : 'Ici, votre adresse')) : ici('Ici, vos horaires d’ouverture')) + '</p></div></div></section>';
  }

  /* ---------- l'intro, les photos en pilules ---------- */
  function intro() {
    var desc = F.description;
    var titre = desc ? 'En *quelques* mots' : (domicile ? 'Le salon *vient* à vous' : barbier ? 'Le bon *son,* la bonne coupe' : 'Bonne humeur *et* brushing');
    var corps = desc ? '<blockquote class="cit rv">« ' + e(desc) + ' »' + (prenom ? '<cite>' + e(prenom) + '</cite>' : '') + '</blockquote>' :
      '<p class="rv">' + (domicile ? 'Pas besoin de bouger : ' + (je ? 'j’arrive' : 'on arrive') + ' avec les ciseaux, le séchoir, les couleurs et la serviette. Une coupe dans votre cuisine, un brushing avant de sortir, toute la famille à la suite.' :
        barbier ? 'Un fauteuil, une serviette chaude, des gestes précis et le temps de discuter. Une coupe nette qui repousse bien, une barbe taillée à votre visage.' :
        'On vient pour une coupe, une couleur, un brushing, et l’on repart avec la tête légère. Ici, on prend le temps de regarder vos cheveux avant d’y toucher, et de vous dire ce qui vous ira vraiment.') + '</p>' +
      '<p class="rv mots-ici">' + ici('Ici, quelques mots sur vous, votre ' + (domicile ? 'tournée' : 'salon') + ' et votre façon de travailler.') + '</p>';
    return '<section class="intro" data-ton="fond">' + ruban('r-haut', 1) + '<div class="intro-in"><div class="intro-txt">' + lab(domicile ? 'À domicile' : 'Le salon') + t(titre, 2, 'xl') + corps +
      '<div class="bts rv">' + bouton('salon', domicile ? 'Comment ça se passe' : 'Entrer dans le salon') + '</div></div>' +
      '<div class="intro-ph">' + pilule('v1', 'ip1', '22vw') + pilule('v2', 'ip2', '22vw') + pilule('v3', 'ip3', '22vw') + '</div></div></section>';
  }

  /* ---------- la pochette qu'on retourne ---------- */
  function pochette(grand) {
    var face = function (cote) {
      return '<div class="pch-face"><p class="pch-cote">Face ' + cote + (cote === 'A' ? ', les coupes' : ', le reste') + '</p><ol>' + pistes[cote].map(function (k, i) {
        return '<li><span class="pn">' + cote + (i + 1) + '</span><span class="pt">' + e(P[k].t) + '</span><span class="pp">' + ici('votre tarif') + '</span></li>';
      }).join('') + '</ol></div>';
    };
    return '<div class="pch' + (grand ? ' grand' : '') + '"><div class="disque" aria-hidden="true"><div class="disque-in"><span class="etiq"><b>' + e(nom) + '</b><i>' + (ville ? e(ville) : '33 tours') + '</i></span></div></div>' +
      '<div class="pch-sc"><button class="pch-r" type="button" aria-label="Retourner la pochette pour voir la carte">' +
      '<span class="pch-av">' + arche('pochette', 'pch-arc', 4, '(max-width: 800px) 70vw, 30vw', 'Coiffure') + '<span class="pch-tt"><b>La carte</b><i>' + e(nom) + '</i></span><span class="pch-face-a">Face A</span></span>' +
      '<span class="pch-ar"><span class="pch-ar-tt">' + e(nom) + '<small>' + (ville ? e(ville) : '') + '</small></span>' + face('A') + (pistes.B.length ? face('B') : '') +
      '<span class="pch-note">Tarifs à venir : ils s’affichent ici dès que vous les donnez.</span></span>' +
      '</button></div><p class="pch-aide"><span>Touchez la pochette pour la retourner</span></p></div>';
  }
  function cartePochette() {
    return '<section class="carte-p" data-ton="fonce"><div class="cp-in"><div class="cp-txt">' + lab('La carte') + t('Retournez *la* pochette', 2, 'xl') +
      '<p class="rv">Au recto, l’ambiance. Au verso, la liste des titres : toutes les prestations ' + (domicile ? 'que ' + (je ? 'je propose' : 'nous proposons') + ' chez vous' : 'du salon') + ', face A les coupes, face B la couleur et le reste.</p>' +
      '<div class="bts rv">' + bouton('carte', 'Toute la carte') + '</div></div>' + pochette() + '</div></section>';
  }

  /* ---------- « Votre prochaine coupe » : l'égaliseur des longueurs, l'envie, pour qui ---------- */
  var LONG = [['courts', 'Courts', 'au-dessus des oreilles'], ['milongs', 'Mi-longs', 'jusqu’aux épaules'], ['longs', 'Longs', 'sous les épaules'], ['tlongs', 'Très longs', 'jusqu’au milieu du dos']];
  var ENVIES = [['couper', 'Couper', 'raccourcir, changer de ligne'], ['rafraichir', 'Rafraîchir', 'les pointes, garder la longueur'], ['couleur', 'De la couleur', 'couvrir, raviver, changer'],
    ['reflets', 'Des reflets', 'balayage, mèches, lumière'], ['boucler', 'Boucler', 'volume, ondulations, boucles'], ['soin', 'Un soin', 'nourrir, discipliner, lisser']];
  if (aMariage) ENVIES.push(['chignon', 'Un chignon', 'mariage, soirée, invitée']);
  if (presta.indexOf('barbe') >= 0) ENVIES.push(['barbe', 'La barbe', 'taille, contours, serviette']);
  var QUI = [];
  if (aFemme || (!aHomme && !aEnfant)) QUI.push(['femme', 'Pour moi, une femme']);
  if (aHomme) QUI.push(['homme', 'Pour moi, un homme']);
  if (aEnfant) QUI.push(['enfant', 'Pour un enfant']);
  if (!QUI.length) QUI = [['femme', 'Pour une femme'], ['homme', 'Pour un homme']];
  function egaliseur(cls) {
    return '<div class="egal ' + (cls || '') + '" role="group" aria-label="La longueur de vos cheveux aujourd’hui">' + LONG.map(function (l, i) {
      return '<button type="button" class="eg" data-long="' + l[0] + '" style="--n:' + (i + 1) + '" aria-pressed="false"><span class="eg-b"><i></i></span><span class="eg-t"><b>' + l[1] + '</b><small>' + l[2] + '</small></span></button>';
    }).join('') + '</div>';
  }
  function jeuApercu() {
    return '<section class="jeu-ap" data-ton="c2">' + ruban('r-haut', 2) + '<div class="ja-in"><div class="ja-txt">' + lab('Votre prochaine coupe') + t('Et vous, *vous* en êtes où ?', 2, 'xl') +
      '<p class="rv">Dites la longueur de vos cheveux aujourd’hui et votre envie : le site vous propose une prestation et prépare votre demande de rendez-vous.</p></div>' +
      '<div class="ja-jeu rv">' + egaliseur('ja-eg') + '<p class="ja-aide">Touchez votre longueur pour commencer</p></div></div></section>';
  }

  /* ---------- en pratique ---------- */
  function contacts() {
    return '<p class="contacts">' + (tel ? '<a class="lien gros" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : ici('Ici, votre numéro')) + (mail ? '<br><a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</p>';
  }
  function semaineHtml() {
    if (!aHoraires) return '<p class="ici-bloc">' + ici('Ici, vos horaires de la semaine') + '</p>';
    var d = auj.getDay();
    return '<ul class="sem">' + [1, 2, 3, 4, 5, 6, 0].map(function (j) { return '<li class="' + (j === d ? 'auj' : '') + (ouvertLe(j) ? '' : ' clos') + '"><span>' + maj(JOURS[j]) + '</span><b>' + e(texteJour(j)) + '</b></li>'; }).join('') + '</ul>';
  }
  function pratique() {
    var carte = adresse ? '<a class="bt" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse + ' ' + ville) + '" target="_blank" rel="noopener"><span>Ouvrir l’itinéraire</span></a>' : '';
    return '<section class="prat" data-ton="fond"><div class="prat-in"><div class="prat-a">' + lab('En pratique') + t(domicile ? 'On *se* trouve' : 'Passez *nous* voir', 2, 'l') +
      '<div class="prat-g"><div class="rv"><h3>' + (domicile ? 'Où je passe' : 'L’adresse') + '</h3>' +
      (domicile ? '<p>' + (communes.length ? e([ville].concat(communes).join(', ')) : e(ville) + ' et alentours, ' + ici('vos communes ici')) + '</p>' :
        '<p>' + (adresse ? e(adresse) + '<br>' : ici('Ici, votre adresse') + '<br>') + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' + carte) + '</div>' +
      '<div class="rv"><h3>Joindre ' + (domicile ? (je ? (prenom || nom) : nom) : 'le salon') + '</h3>' + contacts() + '</div>' +
      '<div class="rv prat-sem"><h3>La semaine</h3>' + semaineHtml() + '</div></div></div>' +
      '<div class="prat-ph">' + arche('rdv', 'prat-arc', 3, '(max-width: 800px) 70vw, 26vw', 'Cheveux bouclés') + '</div></div></section>';
  }

  /* ---------- le grand appel en bas des pages ---------- */
  function appel() {
    return '<section class="appel" data-ton="c1"><div class="appel-arcs" aria-hidden="true"><svg class="soleil"></svg></div><div class="appel-in">' + lab('Rendez-vous') +
      t(domicile ? 'On *se* fixe un passage ?' : 'On *se* fait une tête ?', 2, 'xxl') + '<div class="bts rv">' + bouton('rdv', 'Composer ma demande', 'plein') +
      (tel ? '<a class="bt" href="tel:' + telUrl(tel) + '"><span>Appeler</span></a>' : '') + '</div></div></section>';
  }

  function pageAccueil() { return affiche() + enseigne() + intro() + cartePochette() + jeuApercu() + pratique() + appel(); }

  /* ---------- la carte ---------- */
  function pageCarte() {
    var tete = '<section class="ptete" data-ton="c2"><div class="pt-in">' + lab(domicile ? 'Les prestations, chez vous' : 'Les prestations') + t('Coupes et *couleurs*', 1, 'xxl') +
      '<p class="rv">' + (domicile ? 'Tout ce que ' + (je ? 'je fais' : 'nous faisons') + ' chez vous, avec le matériel du salon.' : 'Tout ce qui se fait au salon, de la coupe au chignon.') + '</p></div>' +
      '<div class="pt-p">' + pochette(true) + '</div></section>';
    var tons = ['fond', 'c3', 'fonce', 'c4'];
    var blocs = presta.map(function (k, i) {
      var x = P[k], cote = x.face, num = cote + (pistes[cote].indexOf(k) + 1 || i + 1);
      return '<section class="pr' + (i % 2 ? ' inv' : '') + '" data-ton="' + tons[i % tons.length] + '" id="p-' + k + '"><div class="pr-in"><div class="pr-ph">' +
        (i % 3 === 1 ? pilule('p-' + k, 'pr-pil', '(max-width: 800px) 80vw, 34vw', x.t) : arche('p-' + k, 'pr-arc', 3 + (i % 2), '(max-width: 800px) 80vw, 34vw', x.t)) +
        '<span class="pr-num" aria-hidden="true">' + num + '</span></div>' +
        '<div class="pr-txt">' + lab('Face ' + cote + ', piste ' + num.slice(1)) + t(x.ti, 2, 'xl') + '<p class="rv">' + x.p + '</p>' +
        '<ul class="tarifs rv">' + x.l.map(function (l) { return '<li><span>' + e(l) + '</span><i></i>' + ici('votre tarif') + '</li>'; }).join('') + '</ul>' +
        '<p class="conseil rv"><b>Le conseil</b>' + x.c + '</p></div></div></section>';
    }).join('');
    return tete + blocs + '<section class="carte-fin" data-ton="fond"><div class="cf-in">' + t('Pas sûr·e de *quoi* demander ?', 2, 'l') +
      '<p class="rv">Dites votre longueur et votre envie, le site vous propose la bonne prestation.</p><div class="bts rv">' + bouton('coupe', 'Votre prochaine coupe', 'plein') + '</div></div></section>' + appel();
  }

  /* ---------- votre prochaine coupe (le jeu) ---------- */
  function pageCoupe() {
    return '<section class="jeu" data-ton="fond"><div class="jeu-in"><div class="jeu-q">' + lab('Votre prochaine coupe') + t('Trois *questions,* une proposition', 1, 'xl') +
      '<div class="q q1"><h2 class="q-t"><span>1</span>Vos cheveux aujourd’hui</h2>' + egaliseur('jeu-eg') + '</div>' +
      '<div class="q q2"><h2 class="q-t"><span>2</span>Votre envie</h2><div class="envies" role="group" aria-label="Votre envie">' + ENVIES.map(function (x) {
        return '<button type="button" class="env" data-env="' + x[0] + '" aria-pressed="false"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>';
      }).join('') + '</div></div>' +
      '<div class="q q3"><h2 class="q-t"><span>3</span>Pour qui</h2><div class="quis" role="group" aria-label="Pour qui">' + QUI.map(function (x, i) {
        return '<button type="button" class="qui' + (i === 0 ? ' on' : '') + '" data-qui="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>';
      }).join('') + '</div></div></div>' +
      '<div class="jeu-r" aria-live="polite"><div class="res">' + arche('j-femme', 'res-arc', 4, '(max-width: 800px) 80vw, 30vw', '') +
      '<div class="res-txt"><p class="res-lab">On vous propose</p><h2 class="res-t">Choisissez votre longueur</h2><p class="res-p">Puis votre envie : la proposition s’écrit ici, avec ce qu’il faut prévoir.</p>' +
      '<dl class="res-dl"><div><dt>Le temps</dt><dd class="res-temps">…</dd></div><div><dt>Le tarif</dt><dd>' + ici('votre tarif') + '</dd></div></dl>' +
      '<p class="res-c"></p><div class="bts res-bts">' + (mobile ? '<a class="bt plein res-sms" href="#"><span>Envoyer ma demande par SMS</span></a>' : '') +
      '<a class="bt res-rdv" href="#rdv" data-aller="rdv"><span>Choisir un jour</span></a></div></div></div></div></div></section>' +
      '<section class="jeu-bas" data-ton="c3">' + ruban('r-haut', 3) + '<div class="jb-in">' + t('Les repères *de* la maison', 2, 'l') +
      '<div class="reperes">' + [['Une coupe', 'toutes les 6 à 10 semaines pour garder sa ligne ; 3 à 4 pour un dégradé court.'], ['Une couleur', 'les racines se reprennent toutes les 4 à 6 semaines ; un test 48 h avant la première fois.'],
        ['Un balayage', 'tous les 3 à 4 mois, avec une patine entre deux pour raviver le reflet.'], ['Des boucles', 'on les sèche au diffuseur, on ne les brosse jamais à sec.']].map(function (r) {
        return '<p class="rp rv"><b>' + r[0] + '</b>' + r[1] + '</p>';
      }).join('') + '</div><p class="petit-note rv">Repères généraux, indicatifs : le vrai conseil se donne ' + chez + ', en regardant vos cheveux.</p></div></section>' + appel();
  }

  /* ---------- le salon (ou à domicile) ---------- */
  var MOMENTS = domicile ? [['t1', 'On s’installe', 'Une chaise, une serviette, un coin de lumière près de la fenêtre : la cuisine devient un salon pour une heure.'],
    ['t2', 'On regarde', 'Vos cheveux secs d’abord, la matière, les épis, ce qui vous gêne le matin. On décide ensemble, sans rien brusquer.'],
    ['t3', 'Les ciseaux', 'La coupe, la couleur si vous la voulez, avec le matériel du salon et des produits choisis.'],
    ['t4', 'Le brushing', 'Le séchoir, la brosse ronde, et un coup de balai avant de partir : il ne reste que la bonne coupe.']] :
    [['t1', 'L’accueil', 'Un café, une place au chaud, la musique du salon. On commence par regarder vos cheveux secs et par parler de ce que vous voulez.'],
    ['t2', 'Le bac', 'Le shampoing, un massage du cuir chevelu, un soin si vos cheveux le demandent : le moment où l’on décroche.'],
    ['t3', 'Les ciseaux', 'La coupe, la couleur, le geste précis. On vous dit ce qu’on fait, et pourquoi, pour que vous puissiez la refaire chez vous.'],
    ['t4', 'Le brushing', 'Le séchoir, la brosse ronde, le dernier coup d’œil au miroir de dos. Vous repartez avec la tête légère.']];
  function galerie() {
    if (VOS.length) {
      return '<div class="gal n' + Math.min(VOS.length, 9) + '">' + VOS.map(function (v, i) {
        var forme = i % 5 === 0 ? 'g-arc' : i % 5 === 3 ? 'g-pil' : (v.h > v.l ? 'g-pil' : 'g-rond');
        return '<figure class="gi ph ' + forme + ' rv"><img src="' + v.f + '" alt="Photo du salon ' + (i + 1) + '" loading="lazy" decoding="async"></figure>';
      }).join('') + '</div>';
    }
    return '<div class="gal vide"><figure class="gi g-arc ph rv">' + img('sal3', '30vw', '') + '</figure><div class="gi g-ici rv">' + ici('Ici, vos photos') + '<small>de coupes, de couleurs, ' + (domicile ? 'de vos passages' : 'du salon') + '</small></div>' +
      '<figure class="gi g-pil ph rv">' + img('sal4', '30vw', '') + '</figure><div class="gi g-ici g-ici2 rv">' + ici('Encore des photos') + '<small>autant que vous voulez</small></div></div>';
  }
  function pageSalon() {
    var tete = '<section class="ptete st" data-ton="c1"><div class="pt-in">' + lab(domicile ? 'À domicile' : 'Le salon') + t(domicile ? 'Le salon *chez* vous' : 'Entrez, *installez*-vous', 1, 'xxl') +
      '<p class="rv">' + e(F.description || (domicile ? 'Une coupe sans sortir de chez soi, pour toute la famille, avec le matériel et le savoir-faire du salon.' : 'Des fauteuils, de la lumière, de la musique : un salon où l’on prend le temps, et où l’on repart content.')) + '</p></div>' +
      '<div class="pt-p">' + arche('sal1', 'st-arc', 5, '(max-width: 800px) 80vw, 34vw', '') + '</div></section>';
    var face = '<section class="mom" data-ton="fond"><div class="mom-in"><div class="mom-ph" aria-hidden="true">' + MOMENTS.map(function (m, i) {
      return '<div class="mom-img ph' + (i === 0 ? ' on' : '') + '" data-m="' + i + '">' + img(m[0], '(max-width: 800px) 80vw, 40vw', '') + '</div>';
    }).join('') + '<span class="mom-face">Face B</span></div><div class="mom-txt">' + lab('Une visite, en quatre morceaux') + MOMENTS.map(function (m, i) {
      return '<article class="mo" data-m="' + i + '"><div class="mo-ph ph">' + img(m[0], '80vw', '') + '</div><p class="mo-n">B' + (i + 1) + '</p><h3>' + m[1] + '</h3><p>' + m[2] + '</p></article>';
    }).join('') + '</div></div></section>';
    var dom = domicile ? '<section class="dom" data-ton="c3"><div class="dom-in">' + t('Ce qu’il *faut* chez vous', 2, 'l') + '<div class="dom-g">' +
      [['Une chaise', 'sans accoudoirs, près d’une prise et d’une fenêtre.'], ['Un point d’eau', 'pour le shampoing, l’évier de la cuisine fait très bien l’affaire.'], ['Rien d’autre', (je ? 'j’apporte' : 'on apporte') + ' le reste, et l’on repart sans laisser un cheveu.']].map(function (x) {
        return '<p class="rv"><b>' + x[0] + '</b>' + x[1] + '</p>';
      }).join('') + '</div><div class="tournee rv"><h3>La tournée</h3><div class="pills">' + (communes.length ? [ville].concat(communes).map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') : '<span>' + e(ville) + '</span><span class="ici">vos communes ici</span>') + '</div></div></div></section>' : '';
    var murs = '<section class="galp" data-ton="fonce">' + ruban('r-haut', 2) + '<div class="gp-in">' + lab(VOS.length ? 'En photos' : 'Vos photos') + t(VOS.length ? 'Le salon *en* images' : 'Vos *plus* belles coupes', 2, 'xl') + galerie() + '</div></section>';
    var avis = '<section class="avis" data-ton="c4"><div class="av-in">' + t('Ce *qu’on* en dit', 2, 'l') + '<div class="av-pil rv">' + ici('Ici, les avis de vos clientes et clients') + '<small>repris de votre fiche Google, avec leur accord</small></div>' +
      (insta ? '<a class="bt plein rv" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener"><span>Instagram, @' + e(insta) + '</span></a>' : '<p class="rv">' + ici('Ici, votre Instagram') + '</p>') + '</div></section>';
    return tete + face + dom + murs + avis + appel();
  }

  /* ---------- rendez-vous ---------- */
  var MOMENTS_J = [['matin', 'Le matin'], ['midi', 'Entre midi et deux'], ['apm', 'L’après-midi'], ['soir', 'En fin de journée']];
  function prochainsJours() {
    var l = [];
    for (var i = 0; l.length < 8 && i < 21; i++) {
      var d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + i);
      if (aHoraires && !ouvertLe(d.getDay())) continue;
      l.push({ k: 'j' + i, c: i === 0 ? 'Aujourd’hui' : i === 1 ? 'Demain' : maj(JOURS[d.getDay()]), d: d.getDate() + ' ' + MOIS[d.getMonth()], long: (i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]) });
    }
    return l;
  }
  var JOURS_RDV = prochainsJours();
  function pageRdv() {
    var chips = function (nomG, liste, multi) {
      return '<div class="chips" role="group" data-g="' + nomG + '"' + (multi ? ' data-multi="1"' : '') + '>' + liste.map(function (x) { return '<button type="button" class="chip" data-v="' + x[0] + '" aria-pressed="false">' + x[1] + '</button>'; }).join('') + '</div>';
    };
    var quoi = presta.map(function (k) { return [k, P[k].t]; });
    var form = '<div class="cmp">' +
      '<div class="cq"><h3>Pour qui</h3>' + chips('qui', QUI.map(function (q) { return [q[0], q[1].replace('Pour moi, une femme', 'Pour moi').replace('Pour moi, un homme', domicile || aFemme ? 'Pour un homme' : 'Pour moi')]; })) + '</div>' +
      '<div class="cq"><h3>Quoi</h3>' + chips('quoi', quoi, true) + '</div>' +
      '<div class="cq"><h3>Quel jour</h3><div class="chips jours-rdv" role="group" data-g="jour">' + JOURS_RDV.map(function (j) { return '<button type="button" class="chip cj" data-v="' + j.k + '" data-l="' + e(j.long) + '" aria-pressed="false"><b>' + j.c + '</b><small>' + j.d + '</small></button>'; }).join('') + '</div>' +
      (aHoraires ? '' : '<p class="petit-note">' + ici('Les jours d’ouverture s’afficheront ici') + '</p>') + '</div>' +
      '<div class="cq"><h3>Plutôt</h3>' + chips('moment', MOMENTS_J) + '</div>' +
      '<div class="cq cq-nom"><label for="rdv-nom"><h3>Votre prénom</h3></label><input id="rdv-nom" type="text" autocomplete="given-name" placeholder="Votre prénom"></div>' +
      '<div class="cq"><label for="rdv-mot"><h3>Un mot en plus</h3></label><textarea id="rdv-mot" rows="2" placeholder="Une photo à montrer, une contrainte, une question…"></textarea></div></div>';
    var ticket = '<div class="tk"><div class="tk-in"><p class="tk-lab">Votre demande</p><p class="tk-msg"></p>' +
      '<div class="tk-bts">' + (mobile ? '<a class="bt plein r-sms" href="#"><span>Envoyer par SMS</span></a>' : '') + (mail ? '<a class="bt r-mail" href="#"><span>Envoyer par e-mail</span></a>' : '') +
      (tel ? '<a class="bt r-tel" href="tel:' + telUrl(tel) + '"><span>Appeler</span></a>' : '') + (!mobile && !mail && !tel ? '<p>' + ici('Ici, votre numéro et votre e-mail') + '</p>' : '') + '</div>' +
      '</div></div>';
    var faq = [[domicile ? 'Jusqu’où vous déplacez-vous ?' : 'Faut-il prendre rendez-vous ?', domicile ? (communes.length ? e([ville].concat(communes).join(', ')) + ', et alentours sur demande.' : e(ville) + ' et alentours : dites votre commune dans la demande.') : 'C’est plus sûr : une couleur ou un balayage prennent du temps. Pour une coupe rapide, appelez, il y a parfois une place dans l’heure.'],
      ['Je viens les cheveux lavés ?', 'Ce n’est pas nécessaire : le shampoing fait partie de la prestation. Pour une couleur, des cheveux lavés la veille sont parfaits.'],
      ['Combien de temps dure une couleur ?', 'Comptez une heure et demie à deux heures selon la longueur et la nuance, diagnostic compris. Un balayage peut demander un peu plus.'],
      ['Et si je dois annuler ?', 'Prévenez dès que possible par SMS ou par téléphone : la place servira à quelqu’un d’autre.'],
      ['Vous coiffez les enfants ?', aEnfant ? 'Oui, avec plaisir, petits et ados. Le matin est souvent le meilleur moment.' : 'Demandez : la réponse vient vite.']];
    return '<section class="ptete rd" data-ton="c4"><div class="pt-in">' + lab(domicile ? 'Demander un passage' : 'Rendez-vous') + t('Votre *demande,* sur mesure', 1, 'xxl') +
      '<p class="rv">Choisissez la prestation, le jour et le moment : ' + (prenom || nom) + ' vous répond pour confirmer l’heure.</p></div></section>' +
      '<section class="rdv" data-ton="fond"><div class="rdv-in">' + form + ticket + '</div></section>' +
      '<section class="faq" data-ton="c2">' + ruban('r-haut', 1) + '<div class="faq-in">' + t('Les *questions* qu’on nous pose', 2, 'l') + '<div class="qs">' + faq.map(function (q, i) {
        return '<details class="qf rv"' + (i === 0 ? ' open' : '') + '><summary><span>' + q[0] + '</span><i aria-hidden="true"></i></summary><p>' + q[1] + '</p></details>';
      }).join('') + '</div></div></section>' + pratique();
  }

  /* ---------- le pied de page ---------- */
  function pied() {
    var credits = (F.credits || []).join(', ');
    var plus = domicile ? ['Les mariées', 'Les cartes cadeaux', 'Les produits que j’utilise', 'Mes communes'] : barbier ? ['L’équipe', 'Les cartes cadeaux', 'Les produits de barbe', 'Les soirées du salon'] : ['L’équipe', 'Les mariées', 'Les cartes cadeaux', 'La boutique de soins'];
    return '<footer class="pied" data-ton="fonce"><div class="pied-arc" aria-hidden="true"><svg class="soleil"></svg></div><div class="pied-in">' +
      '<p class="pied-nom">' + logotype('pied-logo') + '</p><p class="pied-m">' + e(metier) + (ville ? ' à ' + e(ville) : '') + '</p>' +
      '<div class="pied-g"><div><h3>Les pages</h3><nav>' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('') + '</nav></div>' +
      '<div><h3>Joindre</h3>' + contacts() + (insta ? '<p><a class="lien" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">Instagram</a></p>' : '') + (fb ? '<p><a class="lien" href="' + e(/^http/.test(fb) ? fb : 'https://www.facebook.com/' + fb) + '" target="_blank" rel="noopener">Facebook</a></p>' : '') + '</div>' +
      '<div><h3>Encore des pages ?</h3><p>Ce site peut avoir autant de pages qu’il vous faut, par exemple :</p><div class="pills">' + plus.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div></div>' +
      '<p class="pied-cr">' + (credits ? 'Photos d’illustration : ' + e(credits) + ' (Pexels), à remplacer par les vôtres.' : '') + (F.siret ? ' SIRET ' + e(F.siret) + '.' : '') + '</p>' +
      '<div class="pied-bas"><a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites</small></span></a>' +
      '<p class="pied-prosp">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';
  }

  /* ---------- l'ouverture et la transition ---------- */
  function ouvertureHtml() {
    if (!H.classList.contains('ouverture-active')) return '';
    return '<div class="ouv" aria-hidden="true"><div class="ouv-arc"><svg class="arc-svg"></svg><div class="ouv-ph"><i></i></div></div><p class="ouv-nom">' + logotype('ouv-logo') + '</p></div>';
  }

  /* ================= écrire la page ================= */
  document.body.innerHTML = ouvertureHtml() + apercu() + entete() + '<main id="haut">' +
    '<div class="page" id="pg-accueil" data-page="accueil">' + pageAccueil() + '</div>' +
    '<div class="page" id="pg-carte" data-page="carte" hidden>' + pageCarte() + '</div>' +
    '<div class="page" id="pg-coupe" data-page="coupe" hidden>' + pageCoupe() + '</div>' +
    '<div class="page" id="pg-salon" data-page="salon" hidden>' + pageSalon() + '</div>' +
    '<div class="page" id="pg-rdv" data-page="rdv" hidden>' + pageRdv() + '</div>' +
    '</main>' + pied() + '<div class="trans" aria-hidden="true"><svg class="soleil"></svg><p class="trans-t"></p></div>';

  /* 10/12 : espaces insécables avant ? : ! ; et après « (jamais de ponctuation seule en début de ligne) */
  (function () {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = tw.nextNode())) if (/ [?:!;»]|« /.test(n.nodeValue) && !/SCRIPT|STYLE/.test(n.parentNode.nodeName)) l.push(n);
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); });
  })();

  /* le grain : une petite tuile de bruit faite une fois, posée sur les photos */
  (function () {
    try {
      var c = document.createElement('canvas'); c.width = c.height = 140;
      var x = c.getContext('2d'), d = x.createImageData(140, 140);
      for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
      var st = document.createElement('style'); st.textContent = '.ph::after{background-image:url(' + c.toDataURL('image/png') + ')}';
      document.head.appendChild(st);
    } catch (er) {}
  })();

  /* ================= les couleurs des bandes (lues une fois dans la feuille de style) ================= */
  var CS = getComputedStyle(H);
  function coul(n) { return CS.getPropertyValue(n).trim(); }
  var BANDES = [coul('--b1'), coul('--b2'), coul('--b3'), coul('--b4'), coul('--b5')].filter(Boolean);

  /* ================= les arches : bandes concentriques au bord ondulé ================= */
  /* Une arche = une porte arrondie (côtés droits, dessus en demi-cercle). Chaque bande est la même porte, élargie ;
     son bord suit une onde qui avance doucement, comme une mise en plis (pause hors de l'écran, immobile en mode calme). */
  function porte(x0, y0, w, bas, d, A, lam, phi) {
    // contour de la porte élargie de d autour de la photo (x0, y0, w), du bas gauche au bas droit, ondulé
    var R = w / 2 + d, cx = x0 + w / 2, cy = y0 + w / 2, pts = [], s = 0;
    var jambe = Math.max(0, bas - cy), arcL = Math.PI * R, pas = 7, k;
    function pousse(x, y, nx, ny) { var o = A ? A * Math.sin(s / lam * 6.2832 + phi) : 0; pts.push((x + nx * o).toFixed(1) + ' ' + (y + ny * o).toFixed(1)); }
    for (k = 0; k <= jambe; k += pas) { pousse(cx - R, bas - k, -1, 0); s += pas; }
    var na = Math.max(8, Math.ceil(arcL / pas));
    for (k = 0; k <= na; k++) { var a = Math.PI + Math.PI * k / na; pousse(cx + R * Math.cos(a), cy + R * Math.sin(a), Math.cos(a), Math.sin(a)); s += arcL / na; }
    for (k = jambe; k >= 0; k -= pas) { pousse(cx + R, bas - k, 1, 0); s += pas; }
    return 'M' + pts.join('L') + 'Z';
  }
  var ARCS = [];
  function preparerArche(fig) {
    var svg = $('.arc-svg', fig), n = +fig.getAttribute('data-bandes') || 4, ph = $('.arc-ph, .ouv-ph', fig);
    var o = { fig: fig, svg: svg, n: n, ph: ph, chemins: [], vu: false, prog: 1, dec: ARCS.length * 0.9 };
    var s = '';
    for (var i = 0; i < n; i++) s += '<path fill="' + BANDES[i % BANDES.length] + '"/>';
    svg.innerHTML = s;
    o.chemins = $$('path', svg);
    ARCS.push(o);
    return o;
  }
  function mesurerArche(o) {
    // mesures de mise en page (sans les transformations en cours : échelle du chargement, photo qui grandit)
    o.W = o.fig.offsetWidth; o.H = o.fig.offsetHeight;
    o.x0 = o.ph.offsetLeft; o.y0 = o.ph.offsetTop; o.w = o.ph.offsetWidth; o.bas = o.H;
    o.bw = o.n ? Math.max(6, Math.min(o.x0, o.W - o.x0 - o.w, o.y0) / o.n) : 10;
    o.svg.setAttribute('viewBox', '0 0 ' + o.W.toFixed(1) + ' ' + o.H.toFixed(1));
  }
  function dessinerArche(o, temps) {
    if (!o.W) return;
    var phi = calme ? 0 : temps * 0.0011;
    for (var i = 0; i < o.n; i++) {
      var d = (o.n - i) * o.bw * Math.min(1, Math.max(0, o.prog * o.n - (o.n - 1 - i)) );
      var A = o.bw * 0.14;
      o.chemins[i].setAttribute('d', d > 0.5 ? porte(o.x0, o.y0, o.w, o.bas, d, A, o.bw * 4.4, phi + i * 0.7 + o.dec) : '');
    }
  }
  /* le soleil : demi-cercles concentriques posés sur le bas (appel, pied, transition) */
  function soleil(svg) {
    var n = 6, s = '';
    for (var i = 0; i < n; i++) { var r = 100 - i * 15; s += '<circle cx="100" cy="100" r="' + r + '" fill="' + BANDES[i % BANDES.length] + '"/>'; }
    svg.setAttribute('viewBox', '0 0 200 100'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svg.innerHTML = s;
  }
  $$('svg.soleil').forEach(soleil);

  /* ================= défilement doux ================= */
  var lenis = null;
  if (!calme && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 });
    var boucleL = function (tps) { lenis.raf(tps); requestAnimationFrame(boucleL); };
    requestAnimationFrame(boucleL);
  }
  function hautDePage() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0); }
  function defilerVers(el) { var y = el.getBoundingClientRect().top + window.scrollY - 90; if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: calme ? 'auto' : 'smooth' }); }

  /* 10/12 : questions fréquentes, ouverture et fermeture qui glissent (avant : <details> natif, brutal) */
  $$('details.qf').forEach(function (d) {
    var sm = $('summary', d);
    sm.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (d.classList.contains('anime')) return;
      if (calme) { d.open = !d.open; if (lenis) lenis.resize(); return; }
      var debut = d.offsetHeight, ouvrir = !d.open, fin;
      if (ouvrir) { d.open = true; fin = d.offsetHeight; } else { fin = sm.offsetHeight; d.classList.add('ferme'); }
      d.classList.add('anime');
      d.style.height = debut + 'px';
      void d.offsetHeight;
      d.style.transition = 'height .5s cubic-bezier(.3, .7, .2, 1)';
      d.style.height = fin + 'px';
      var fini = false;
      function finir() {
        if (fini) return; fini = true;
        if (!ouvrir) d.open = false;
        d.classList.remove('anime', 'ferme'); d.style.height = ''; d.style.transition = '';
        if (lenis) lenis.resize();
      }
      d.addEventListener('transitionend', function te(e) { if (e.target === d && e.propertyName === 'height') { d.removeEventListener('transitionend', te); finir(); } });
      setTimeout(finir, 700);
    });
  });

  /* ================= apparitions au défilement ================= */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 }); /* 10/12 : un peu plus haut dans l'écran */
  function observer(racine) { $$('.rv, .tt, .arc, .pil, .ruban, .gi, .pch, .egal, .mo, .sem', racine).forEach(function (el) { if (!el.classList.contains('vu')) io.observe(el); }); }
  /* les arches visibles ondulent ; les autres se reposent */
  var ioA = new IntersectionObserver(function (es) {
    es.forEach(function (en) { var o = en.target.__arc; if (o) o.vu = en.isIntersecting; });
  }, { rootMargin: '80px' });
  var ioPause = new IntersectionObserver(function (es) {
    es.forEach(function (en) { en.target.classList.toggle('joue', en.isIntersecting); });
  });

  function preparerPage(racine) {
    $$('.arc', racine).forEach(function (fig) { if (!fig.__arc) { fig.__arc = preparerArche(fig); ioA.observe(fig); } mesurerArche(fig.__arc); dessinerArche(fig.__arc, performance.now()); });
    $$('.disque, .appel, .pied', racine).forEach(function (el) { ioPause.observe(el); });
    observer(racine);
  }
  function remesurer() { ARCS.forEach(function (o) { if (o.fig.offsetParent !== null || o.fig.closest('.ouv')) { mesurerArche(o); dessinerArche(o, performance.now()); } }); }
  var dernier = 0;
  (function onde(now) {
    if (!calme && now - dernier > 33) {
      dernier = now;
      for (var i = 0; i < ARCS.length; i++) if (ARCS[i].vu && ARCS[i].W) dessinerArche(ARCS[i], now);
    }
    if (!calme) requestAnimationFrame(onde);
  })(0);

  /* ================= l'en-tête ================= */
  var TETE = $('.tete');
  var basse = false;
  function auDefilement(y) { var b = y > 40; if (b !== basse) { basse = b; TETE.classList.toggle('bas', b); } }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); }); else window.addEventListener('scroll', function () { auDefilement(window.scrollY); }, { passive: true });

  /* ================= le menu ================= */
  var MENU = $('#menu'), MBT = $('.mbt');
  function fermerMenu() { if (!MENU.hidden) { MENU.classList.remove('ouvert'); MBT.setAttribute('aria-expanded', 'false'); $('span', MBT).textContent = 'Menu'; setTimeout(function () { if (!MENU.classList.contains('ouvert')) MENU.hidden = true; }, calme ? 0 : 450); if (lenis) lenis.start(); } }
  MBT.addEventListener('click', function () {
    if (MENU.hidden) { MENU.hidden = false; void MENU.offsetWidth; MENU.classList.add('ouvert'); MBT.setAttribute('aria-expanded', 'true'); $('span', MBT).textContent = 'Fermer'; if (lenis) lenis.stop(); }
    else fermerMenu();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= les pages et la transition (le soleil monte, puis s'en va par le haut) ================= */
  var courante = null, enCours = false, TR = $('.trans'), TRT = $('.trans-t');
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (a) { a.classList.toggle('ici-page', a.getAttribute('data-aller') === id && !a.classList.contains('bt')); });
    courante = id;
    var pg = $('#pg-' + id);
    preparerPage(pg);
    document.title = (id === 'accueil' ? '' : PAGES[ids.indexOf(id)][1] + ', ') + nom + ', ' + metierM + (ville ? ' à ' + ville : '');
    if (lenis) lenis.resize();
  }
  function naviguer(id, cible) {
    if (enCours) return;
    fermerMenu();
    if (id === courante) { if (cible && $(cible)) defilerVers($(cible)); else if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (calme) { montrer(id); hautDePage(); if (cible && $(cible)) defilerVers($(cible)); return; }
    enCours = true;
    TRT.innerHTML = mots(PAGES[ids.indexOf(id)][2]);
    TR.classList.remove('sort'); TR.classList.add('monte');
    setTimeout(function () {
      montrer(id); hautDePage();
      TR.classList.add('sort');
      setTimeout(function () { TR.classList.remove('monte', 'sort'); enCours = false; if (cible && $(cible)) defilerVers($(cible)); }, 700);
    }, 620);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (!a) return;
    ev.preventDefault();
    naviguer(a.getAttribute('data-aller'), a.getAttribute('data-cible'));
  });

  /* ================= l'enseigne du jour : les lettres roulent comme une enseigne à volets ================= */
  function rouler(el, texte) {
    if (!el) return;
    var vieux = el.getAttribute('data-txt');
    if (vieux === texte) return;
    el.setAttribute('data-txt', texte);
    el.setAttribute('aria-label', texte);
    el.innerHTML = texte.split(' ').map(function (m, i) {
      return '<span class="rw">' + m.split('').map(function (c, j) { return '<span class="rc" style="--d:' + ((i * 4 + j) * 22) + 'ms">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ');
    if (!calme) { el.classList.remove('roule'); void el.offsetWidth; el.classList.add('roule'); }
  }
  function majEnseigne(d) {
    var j = $('.ens-j'), h = $('.ens-h'), s = $('.ens-s'), q = $('.ens-q');
    if (!j) return;
    var estAuj = d === auj.getDay();
    q.textContent = estAuj ? 'Aujourd’hui' : 'Le';
    rouler(j, maj(JOURS[d]));
    rouler(h, aHoraires ? texteJour(d) : 'Vos horaires ici');
    var st = statut(d, new Date());
    s.className = 'ens-s' + (st ? ' ' + st.cls : ' vide');
    s.textContent = st ? st.t : 'Ouvert ou fermé, en direct';
    $$('.jr').forEach(function (b) { var on = +b.getAttribute('data-j') === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  $$('.jr').forEach(function (b) { b.addEventListener('click', function () { majEnseigne(+b.getAttribute('data-j')); }); });
  majEnseigne(auj.getDay());

  /* ================= la pochette qu'on retourne (au toucher, ou en la tirant du doigt) ================= */
  $$('.pch').forEach(function (p) {
    var r = $('.pch-r', p), angle = 0, base = 0, x0 = null, bouge = false;
    function poser(a, vite) { r.style.transition = vite ? 'none' : ''; r.style.transform = 'rotateY(' + a + 'deg)'; p.classList.toggle('verso', Math.abs(((a % 360) + 360) % 360 - 180) < 90); }
    r.addEventListener('pointerdown', function (ev) { x0 = ev.clientX; base = angle; bouge = false; });
    window.addEventListener('pointermove', function (ev) {
      if (x0 == null) return;
      var dx = ev.clientX - x0;
      if (Math.abs(dx) > 6) { bouge = true; poser(base + dx * 0.6, true); }
    });
    window.addEventListener('pointerup', function (ev) {
      if (x0 == null) return;
      var dx = ev.clientX - x0; x0 = null;
      if (bouge) { angle = Math.round((base + dx * 0.6) / 180) * 180; poser(angle); }
    });
    r.addEventListener('click', function (ev) { if (bouge) { ev.preventDefault(); bouge = false; return; } angle += 180; poser(angle); p.classList.add('touchee'); });
  });

  /* ================= votre prochaine coupe ================= */
  var choix = { long: '', env: '', qui: QUI[0][0] };
  var PROPOSE = {
    couper: function (l, q) { return q === 'homme' ? ['Coupe homme', 'homme', 'Ciseaux ou tondeuse, une nuque nette : dites si vous voulez changer de ligne ou garder la vôtre en plus court.', [30, 45]] : q === 'enfant' ? ['Coupe enfant', 'enfant', 'Une coupe rapide et dans la bonne humeur, pour que le rendez-vous reste un bon moment.', [20, 30]] : ['Coupe et brushing', 'femme', l === 'courts' ? 'Une coupe courte se redessine au millimètre : on regarde vos épis et la nuque avant de commencer.' : 'On parle de la nouvelle longueur avant de couper, mèche en main, devant le miroir. Un grand changement se décide ensemble.', l === 'courts' ? [45, 60] : l === 'milongs' ? [60, 75] : [75, 90]]; },
    rafraichir: function (l, q) { return q === 'homme' ? ['Coupe d’entretien', 'homme', 'On garde votre coupe et on la remet au propre : contours, nuque, dessus égalisé.', [20, 30]] : q === 'enfant' ? ['Coupe enfant', 'enfant', 'Les pointes et la frange, vite fait bien fait.', [15, 25]] : ['Pointes et brushing', 'femme', 'On garde la longueur, on enlève ce qui est abîmé, et le brushing redonne du mouvement.', l === 'tlongs' ? [60, 75] : [45, 60]]; },
    couleur: function (l) { return ['Couleur', 'couleur', 'Un diagnostic d’abord, à la lumière du jour : couvrir les blancs, raviver ou changer. Un test de tolérance 48 h avant une première coloration.', l === 'courts' ? [75, 90] : l === 'milongs' ? [90, 120] : [120, 150]]; },
    reflets: function (l) { return l === 'courts' ? ['Mèches', 'meches', 'Quelques mèches posées au papier, autour du visage ou sur le dessus, pour éclairer une coupe courte.', [75, 105]] : ['Balayage', 'balayage', 'Des reflets peints à main levée, qui éclairent sans démarcation et repoussent en douceur.', l === 'milongs' ? [120, 150] : [150, 180]]; },
    boucler: function (l) { return l === 'courts' ? ['Brushing volume', 'boucles', 'Sur cheveux courts, un brushing à la brosse ronde donne du volume et du mouvement pour quelques jours.', [30, 45]] : ['Boucles et mise en plis', 'boucles', 'Brushing bouclé, mise en plis ou boucles au fer : on choisit selon la tenue voulue, pour un soir ou pour la semaine.', l === 'tlongs' ? [60, 90] : [45, 75]]; },
    soin: function (l) { return ['Soin profond et brushing', 'lissage', 'Un soin au bac qui nourrit la fibre, un massage du cuir chevelu, puis un brushing lissé. Le moment où l’on ne fait rien d’autre.', l === 'courts' ? [40, 50] : [50, 75]]; },
    chignon: function () { return ['Chignon et coiffure de fête', 'chignon', 'Pensé avec la tenue, essayé avant le jour pour une mariée, fait pour tenir toute la soirée. Venez avec une photo de la robe.', [45, 90]]; },
    barbe: function () { return ['Coupe et barbe', 'barbe', 'Taille aux ciseaux et à la tondeuse, contours au rasoir, serviette chaude : le rituel complet.', [40, 50]]; }
  };
  function duree(p) { var a = p[0], b = p[1]; var f = function (m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60 < 10 ? '0' : '') + (m % 60) : ''); }; return 'environ ' + f(a) + ' à ' + f(b) + ', indicatif'; }
  function lienSms(txt) { return 'sms:' + telUrl(mobile) + '?body=' + encodeURIComponent(txt); }
  var propActuelle = null;
  function majCoupe(defile) {
    var res = $('.res');
    $$('.eg').forEach(function (b) { var on = b.getAttribute('data-long') === choix.long; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.env').forEach(function (b) { var on = b.getAttribute('data-env') === choix.env; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.qui').forEach(function (b) { var on = b.getAttribute('data-qui') === choix.qui; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (!res) return;
    var lg = LONG.filter(function (l) { return l[0] === choix.long; })[0];
    if (!choix.long || !choix.env) {
      $('.res-t', res).textContent = choix.long ? 'Et votre envie ?' : 'Choisissez votre longueur';
      $('.res-p', res).textContent = choix.long ? 'Cheveux ' + lg[1].toLowerCase() + ' : dites maintenant ce qui vous ferait plaisir.' : 'Puis votre envie : la proposition s’écrit ici, avec ce qu’il faut prévoir.';
      res.classList.remove('pret'); propActuelle = null;
      return;
    }
    var p = PROPOSE[choix.env](choix.long, choix.qui);
    propActuelle = p;
    $('.res-t', res).textContent = p[0];
    $('.res-p', res).textContent = p[2];
    $('.res-temps', res).textContent = duree(p[3]);
    var cle = P[p[1]] ? p[1] : null;
    $('.res-c', res).innerHTML = cle ? '<b>Le conseil</b>' + P[cle].c : '<b>Le conseil</b>Venez avec une photo de ce qui vous plaît : c’est le plus sûr moyen de se comprendre.';
    var im = $('.res-arc img', res), slot = 'j-' + p[1];
    var s = PH[slot] ? '../_commun/photos/' + PH[slot] + '.webp' : (PH['p-' + p[1]] ? '../_commun/photos/' + PH['p-' + p[1]] + '.webp' : null);
    if (im && s && im.getAttribute('src') !== s) { im.removeAttribute('srcset'); im.src = s; im.alt = p[0]; }
    var msg = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', j’ai les cheveux ' + lg[1].toLowerCase() + (choix.qui === 'enfant' ? ' (pour mon enfant)' : '') + ' et j’aimerais : ' + p[0].toLowerCase() + ' (proposé par votre site). Quand pourriez-vous ' + (domicile ? 'passer' : 'me prendre') + ' ? Merci !';
    var sms = $('.res-sms', res); if (sms) sms.href = lienSms(msg);
    res.classList.remove('pret'); void res.offsetWidth; res.classList.add('pret');
    if (defile && window.innerWidth < 900) defilerVers(res);
  }
  $$('.eg').forEach(function (b) {
    b.addEventListener('click', function () {
      choix.long = b.getAttribute('data-long');
      if (b.closest('.ja-eg')) { naviguer('coupe', '.q2'); }
      majCoupe(false);
    });
  });
  $$('.env').forEach(function (b) { b.addEventListener('click', function () { choix.env = b.getAttribute('data-env'); majCoupe(true); }); });
  $$('.qui').forEach(function (b) { b.addEventListener('click', function () { choix.qui = b.getAttribute('data-qui'); majCoupe(false); }); });
  var resRdv = $('.res-rdv');
  if (resRdv) resRdv.addEventListener('click', function () { if (propActuelle) { var k = propActuelle[1]; if (P[k]) { rdv.quoi = [k]; } rdv.note = propActuelle[0]; majRdv(); } });
  majCoupe(false);

  /* ================= rendez-vous : la demande s'écrit au fil des choix ================= */
  var rdv = { qui: '', quoi: [], jour: '', moment: '', note: '' };
  function majRdv() {
    $$('.cmp .chips').forEach(function (g) {
      var nomG = g.getAttribute('data-g');
      $$('.chip', g).forEach(function (c) {
        var v = c.getAttribute('data-v'), on = nomG === 'quoi' ? rdv.quoi.indexOf(v) >= 0 : rdv[nomG] === v;
        c.classList.toggle('on', on); c.setAttribute('aria-pressed', on);
      });
    });
    var pn = ($('#rdv-nom') || {}).value || '', mot = ($('#rdv-mot') || {}).value || '';
    var qui = rdv.qui ? QUI.filter(function (q) { return q[0] === rdv.qui; })[0] : null;
    var quoi = rdv.quoi.map(function (k) { return P[k].t.toLowerCase(); });
    var j = JOURS_RDV.filter(function (x) { return x.k === rdv.jour; })[0];
    var mom = MOMENTS_J.filter(function (m) { return m[0] === rdv.moment; })[0];
    var s = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais ' + (domicile ? 'un passage' : 'un rendez-vous') +
      (quoi.length ? ' pour : ' + quoi.join(', ') : '') + (rdv.note && !quoi.length ? ' pour : ' + rdv.note.toLowerCase() : '') +
      (qui && qui[0] === 'enfant' ? ' (pour mon enfant)' : qui && qui[0] === 'homme' && aFemme ? ' (coupe homme)' : '') +
      (j ? ', ' + j.long : '') + (mom ? ', ' + min1(mom[1]) : '') + '.' + (mot ? ' ' + mot.trim() : '') + (pn ? ' ' + pn.trim() : '') + ' Merci !';
    var m = $('.tk-msg'); if (m) m.textContent = s;
    var a = $('.r-sms'); if (a) a.href = lienSms(s);
    var ml = $('.r-mail'); if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent((domicile ? 'Demande de passage' : 'Demande de rendez-vous') + ' (site)') + '&body=' + encodeURIComponent(s);
    var tk = $('.tk'); if (tk && !calme) { tk.classList.remove('bat'); void tk.offsetWidth; tk.classList.add('bat'); }
  }
  $$('.cmp .chips').forEach(function (g) {
    var nomG = g.getAttribute('data-g');
    g.addEventListener('click', function (ev) {
      var c = ev.target.closest('.chip'); if (!c) return;
      var v = c.getAttribute('data-v');
      if (nomG === 'quoi') { var i = rdv.quoi.indexOf(v); if (i >= 0) rdv.quoi.splice(i, 1); else rdv.quoi.push(v); rdv.note = ''; }
      else rdv[nomG] = rdv[nomG] === v ? '' : v;
      majRdv();
    });
  });
  ['#rdv-nom', '#rdv-mot'].forEach(function (s) { var x = $(s); if (x) x.addEventListener('input', majRdv); });
  majRdv();

  /* ================= le salon : la photo de gauche suit le morceau qu'on lit ================= */
  var ioM = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var m = en.target.getAttribute('data-m');
      $$('.mom-img').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-m') === m); });
      $$('.mo').forEach(function (x) { x.classList.toggle('on', x === en.target); });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('.mo').forEach(function (m) { ioM.observe(m); });

  /* ================= l'ouverture : l'arche se dessine bande après bande, le nom se compose, puis tout va à sa place ================= */
  function lancerOuverture(o) {
    var Q = location.search, m = Q.match(/[?&]ouverture=([\d.]+)/), fige = m ? Math.max(0, Math.min(2, +m[1])) : null;
    var lent = Math.max(1, +((Q.match(/[?&]lent=([\d.]+)/) || [])[1]) || 1);
    var MIN = 900 * lent, MAX = 2500 * lent, DB = o.duree * lent, pret = false, lance = false, finie = false;
    var attentes = (o.images || []).filter(Boolean).map(function (im) {
      return new Promise(function (ok) {
        function dec() { if (im.decode) im.decode().then(ok, ok); else ok(); }
        if (im.complete && im.naturalWidth) dec(); else { im.addEventListener('load', dec); im.addEventListener('error', ok); }
      });
    });
    if (document.fonts && document.fonts.ready) attentes.push(document.fonts.ready);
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
      var dt = Math.min(64, Math.max(0, now - avant)), tt = now - t0; avant = now;
      if (!tB) {
        var lin = tt / MIN, cible = (pret || tt > MAX) ? lin : Math.min(lin, 0.9 * (1 - Math.exp(-tt / (650 * lent))));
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
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function demarrerOuverture() {
    var OV = $('.ouv');
    var une = $('.une');
    if (!OV) { H.classList.add('ouvert'); return; }
    if (lenis) lenis.stop();
    var cibleArc = $('.une-arc'), oa = $('.ouv-arc', OV), oph = $('.ouv-ph', OV), onom = $('.ouv-nom', OV);
    var n = +(cibleArc && cibleArc.getAttribute('data-bandes')) || 5;
    oa.setAttribute('data-bandes', n);
    var ophi = $('i', oph); ophi.style.backgroundImage = 'url("' + src('une') + '")';
    var oArc = preparerArche(oa); oArc.vu = true; oArc.prog = 0;
    var lettres = $$('.lc', onom);
    var rc = null, ro = null;
    function mesures() {
      // le chargement pose son arche à la taille de celle de l'accueil, au centre ; puis elle glisse à sa place
      rc = cibleArc.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;
      var k = Math.min(1, (vh * 0.62) / rc.height, (vw * 0.8) / rc.width);
      oa.style.width = rc.width + 'px'; oa.style.height = rc.height + 'px';
      ro = { x: (vw - rc.width) / 2, y: vh * 0.5 - rc.height * k * 0.62, k: k };
      mesurerArche(oArc);
    }
    mesures();
    var images = [$('.une-arc img')];
    lancerOuverture({
      el: OV, duree: 1000, seuil: 0.62, images: images,
      rendu: function (a, b) {
        var eb = ease(b);
        oArc.prog = Math.min(1, a * 1.1);
        dessinerArche(oArc, performance.now());
        oph.style.transform = 'scale(' + (0.6 + 0.4 * ease(Math.min(1, a * 1.6))).toFixed(4) + ')'; ophi.style.opacity = Math.min(1, Math.max(0, (a - 0.5) / 0.4));
        var x = ro.x + (rc.left - ro.x) * eb, y = ro.y + (rc.top - ro.y) * eb, k = ro.k + (1 - ro.k) * eb;
        oa.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        lettres.forEach(function (l, i) {
          var p = Math.min(1, Math.max(0, a * (lettres.length + 6) / 6 - i / 6 * 1.2 + 0.2));
          var sortie = Math.min(1, Math.max(0, b * 2.2 - i * 0.04));
          l.style.transform = 'translateY(' + ((1 - ease(p)) * 110 - ease(sortie) * 120).toFixed(1) + '%)';
          l.style.opacity = p * (1 - sortie);
        });
        OV.style.setProperty('--fondu', b < 0.55 ? 1 : Math.max(0, 1 - (b - 0.55) / 0.45));
      },
      lance: function () { H.classList.add('ouvert'); une.classList.add('vu'); },
      fin: function () { if (lenis) lenis.start(); }
    });
  }

  /* ===== démarrage ===== */
  var depart = (location.hash || '').replace('#', '');
  montrer(ids.indexOf(depart) >= 0 ? depart : 'accueil');
  if (H.classList.contains('ouverture-active')) demarrerOuverture(); else { H.classList.add('ouvert'); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remesurer);
  window.addEventListener('load', remesurer);
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(function () { remesurer(); if (lenis) lenis.resize(); }, 150); });
  window.addEventListener('hashchange', function () { var id = location.hash.replace('#', ''); if (ids.indexOf(id) >= 0 && id !== courante) naviguer(id); });
  window.__retro = { naviguer: naviguer, choix: choix, majCoupe: majCoupe, majEnseigne: majEnseigne };
})();
