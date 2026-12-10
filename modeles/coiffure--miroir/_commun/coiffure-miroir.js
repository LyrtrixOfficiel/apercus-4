/* Famille « coiffure », DA « Le miroir » (04/12/2026, Kazura).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Luxe éditorial en couleur : une couverture de magazine de beauté, des aplats tirés des nuances de cheveux
   (cuivre, chocolat, blond doré, prune, bleu nuit), une didone immense, une grotesque fine.
   Le fil : le miroir du salon. Les grands titres ont leur reflet, chaque prestation s'ouvre comme le volet d'un
   miroir de coiffeuse, un reflet glisse sur les photos, la transition de page est un miroir qui passe : le titre y
   est écrit à l'envers et se remet à l'endroit quand le reflet le traverse. Le nuancier montre de vraies mèches.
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

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre salon', metier = F.metier || 'Salon de coiffure', ville = F.ville || '';
  var prenom = F.prenom || '';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var barbier = /barbi|barber/i.test(metier);
  var femme = F.sexe === 'F' || (!F.sexe && /euse/i.test(metier));
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  var insta = String(F.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '');
  var adresse = F.adresse || '';
  var horaires = Array.isArray(F.horaires) ? F.horaires : (F.horaires ? [F.horaires] : []);
  var communes = F.communes || [];
  var je = domicile;
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var auj = new Date();
  var numero = maj(MOIS[auj.getMonth()]) + ' ' + auj.getFullYear();

  var P = {
    femme: { t: 'Coupe femme', ti: 'La *coupe*', p: 'Courte, mi-longue ou longue : elle se décide face au miroir, avec vous. Votre visage, la matière de vos cheveux, le temps que vous voulez y passer le matin. Puis le shampoing, la coupe, le brushing.',
      l: ['Coupe, shampoing et brushing, cheveux courts', 'Coupe, shampoing et brushing, cheveux mi-longs', 'Coupe, shampoing et brushing, cheveux longs', 'Brushing seul', 'Reprise de frange'],
      c: 'Une coupe se reprend toutes les six à dix semaines pour garder sa ligne.' },
    homme: { t: 'Coupe homme', ti: 'La coupe *homme*', p: 'Aux ciseaux, à la tondeuse ou les deux : une nuque nette, un dégradé propre, une coupe qui repousse bien et se coiffe en deux minutes.',
      l: ['Coupe aux ciseaux', 'Coupe tondeuse et dégradé', 'Coupe et shampoing', 'Contours et nuque'],
      c: 'Un dégradé court se rafraîchit toutes les trois à quatre semaines.' },
    enfant: { t: 'Coupe enfant', ti: 'Les *petits*', p: 'Une coupe rapide et dans le calme, pour les petits comme pour les ados. On prend le temps de rassurer avant de prendre les ciseaux.',
      l: ['Coupe enfant', 'Coupe junior'],
      c: 'Le matin, après une bonne nuit, est souvent le moment où les petits tiennent le mieux en place.' },
    couleur: { t: 'Couleur', ti: 'La *couleur*', p: 'Couvrir les cheveux blancs, raviver une teinte, changer franchement : la nuance se choisit à la lumière du jour, sur vos cheveux, après un vrai diagnostic.',
      l: ['Diagnostic couleur', 'Couleur racines', 'Couleur complète', 'Patine (gloss)'],
      c: 'Un test de tolérance est conseillé 48 h avant une première coloration.' },
    balayage: { t: 'Balayage', ti: 'Le *balayage*', p: 'Des reflets peints à main levée, qui éclairent sans démarcation et repoussent en douceur : la lumière là où le soleil la poserait.',
      l: ['Balayage', 'Ombré', 'Patine après éclaircissement'],
      c: 'Un balayage se reprend tous les trois à quatre mois ; une patine entre deux ravive le reflet.' },
    meches: { t: 'Mèches', ti: 'Les *mèches*', p: 'Fines ou plus marquées, posées au papier, pour éclaircir exactement où vous le voulez : autour du visage, sur le dessus, dans toute la chevelure.',
      l: ['Mèches, cheveux courts', 'Mèches, cheveux longs', 'Quelques mèches autour du visage'],
      c: 'Rincez à l’eau tiède : l’eau très chaude fait partir le reflet plus vite.' },
    lissage: { t: 'Soins et lissage', ti: 'Les *soins*', p: 'Un soin profond qui nourrit la fibre, un lissage qui discipline pour plusieurs semaines, un massage du cuir chevelu au bac : le moment où l’on ne fait rien d’autre.',
      l: ['Soin profond au bac', 'Lissage', 'Brushing lissé'],
      c: 'Après une couleur, un soin dans la semaine aide le reflet à tenir.' },
    chignon: { t: 'Chignons et mariées', ti: 'Le *chignon*', p: 'Le chignon de la mariée, celui des invitées, une attache pour un soir : pensé avec la robe et le voile, essayé avant le jour, fait pour tenir jusqu’au bout de la nuit.',
      l: ['Chignon ou attache', 'Coiffure de mariée, avec essai', 'Coiffure d’invitée'],
      c: 'L’essai se fait de préférence un à deux mois avant le mariage, avec une photo de la robe.' },
    barbe: { t: 'Barbier', ti: 'La *barbe*', p: 'Taillée à la tondeuse et aux ciseaux, contours nets au rasoir, serviette chaude : le rituel du barbier, sans se presser.',
      l: ['Taille de barbe', 'Contours au rasoir', 'Coupe et barbe'],
      c: 'Une barbe se reprend toutes les deux à trois semaines pour garder ses lignes.' }
  };
  var ORDRE_P = ['femme', 'homme', 'enfant', 'couleur', 'balayage', 'meches', 'lissage', 'chignon', 'barbe'];
  var presta = (F.prestations || []).filter(function (k) { return P[k]; });
  if (!presta.length) presta = barbier ? ['homme', 'barbe', 'enfant'] : domicile ? ['femme', 'homme', 'enfant', 'couleur'] : ['femme', 'homme', 'enfant', 'couleur', 'balayage'];
  presta = ORDRE_P.filter(function (k) { return presta.indexOf(k) >= 0; });
  var aCouleur = presta.some(function (k) { return k === 'couleur' || k === 'balayage' || k === 'meches'; });
  var aMariage = presta.indexOf('chignon') >= 0;

  /* ================= les photos ================= */
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var ORDRE_VOS = ['couv', 'sal1', 'edito', 'prat', 'fin', 'sal2', 'sal3', 'rdv'];
  var AUX_VOS = {};
  ORDRE_VOS.forEach(function (slot, i) { if (VOS[i]) AUX_VOS[slot] = VOS[i]; });
  function img(slot, tailles, alt, vite, cls) {
    var c = cls ? ' class="' + cls + '"' : '';
    if (AUX_VOS[slot]) return '<img' + c + ' src="' + AUX_VOS[slot].f + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
    var k = PH[slot] || 'mouvement-01';
    return '<img' + c + ' src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  /* un miroir : la photo dans un cadre (arche, rect, ovale) ; un reflet glisse dessus quand il arrive à l'écran */
  function miroir(slot, forme, cls, tailles, alt, vite) {
    return '<figure class="mir f-' + (forme || 'arche') + ' ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '"><div class="mir-in">' + img(slot, tailles, alt, vite) + '</div><i class="reflet" aria-hidden="true"></i></figure>';
  }

  /* les titres : mots insécables, *mot* en italique ; t() pose aussi le reflet sous le titre */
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
  function t(texte, niv, cls, reflet, attrs) {
    niv = niv || 2;
    var m = mots(texte);
    return '<h' + niv + ' class="tr ' + (cls || '') + '"' + (attrs || '') + '><span class="tr-l">' + m + '</span>' + (reflet === false ? '' : '<span class="tr-r" aria-hidden="true"><span class="tr-ri">' + m + '</span></span>') + '</h' + niv + '>';
  }
  function lab(x, cls) { return '<p class="lab rv ' + (cls || '') + '">' + x + '</p>'; }

  /* ================= les nuances du nuancier (repères généraux, codes usuels de la profession) ================= */
  var NUANCES = [
    { c: '1', n: 'Noir', f: 'Naturels', r: 'nat' },
    { c: '3', n: 'Châtain foncé', f: 'Naturels', r: 'nat' },
    { c: '5', n: 'Châtain clair', f: 'Naturels', r: 'nat' },
    { c: '6', n: 'Blond foncé', f: 'Naturels', r: 'nat' },
    { c: '4.35', n: 'Chocolat', f: 'Chocolats et prunes', r: 'cho' },
    { c: '4.26', n: 'Prune', f: 'Chocolats et prunes', r: 'rou' },
    { c: '5.5', n: 'Acajou', f: 'Chocolats et prunes', r: 'rou' },
    { c: '6.4', n: 'Cuivre foncé', f: 'Cuivres et rouges', r: 'rou' },
    { c: '7.44', n: 'Cuivre intense', f: 'Cuivres et rouges', r: 'rou' },
    { c: '6.66', n: 'Rouge intense', f: 'Cuivres et rouges', r: 'rou' },
    { c: '7.3', n: 'Blond miel', f: 'Blonds dorés', r: 'dor' },
    { c: '8.3', n: 'Blond doré', f: 'Blonds dorés', r: 'dor' },
    { c: '9.31', n: 'Blond beige', f: 'Blonds dorés', r: 'dor' },
    { c: '1.1', n: 'Noir bleuté', f: 'Froids', r: 'fro' },
    { c: '7.1', n: 'Blond cendré', f: 'Froids', r: 'fro' },
    { c: '10.1', n: 'Platine', f: 'Froids', r: 'pla' }
  ];
  NUANCES.forEach(function (x) { x.h = parseInt(x.c, 10); x.f2 = 'm-' + x.c.replace('.', '') + '.webp'; });
  function meche(x) { return '../_commun/meches/' + x.f2; }
  var DEPARTS = [['fonces', 'Foncés, naturels', 3], ['chatains', 'Châtains, naturels', 5], ['clairs', 'Blonds, naturels', 7], ['colores', 'Déjà colorés ou méchés', 0]];
  var LONGUEURS = [['courts', 'Courts'], ['milongs', 'Mi-longs'], ['longs', 'Longs']];
  var LUMIERES = [['jour', 'À la fenêtre'], ['salon', 'Sous les lampes'], ['soir', 'Le soir'], ['soleil', 'Au soleil']];

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil', 'La couverture'], ['prestations', 'Les prestations', 'La carte des reflets']];
  if (aCouleur) PAGES.push(['nuancier', 'Le nuancier', 'Choisir sa nuance']);
  PAGES.push(domicile ? ['salon', 'À domicile', 'Le salon vient chez vous'] : ['salon', 'Le salon', 'L’heure du miroir']);
  PAGES.push(['rendez-vous', 'Rendez-vous', 'Votre demande']);
  var ids = PAGES.map(function (p) { return p[0]; });
  var TEINTE = { accueil: 'a', prestations: 'd', nuancier: 'b', salon: 'c', 'rendez-vous': 'a' };

  var CTA = domicile ? 'Demander un passage' : 'Prendre rendez-vous';
  function aller(page, cls, txt, cible, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-aller="' + page + '"' + (cible ? ' data-cible="' + cible + '"' : '') + (extra || '') + '>' + txt + '</a>'; }
  var telLien = tel ? '<a class="bt ligne" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '';

  var accroche = F.accroche || (domicile ? 'Coupe, couleur, coiffage : le salon vient chez vous, avec tout le matériel et le temps qu’il faut.'
    : barbier ? 'Coupe femme et homme, barbe taillée net : un salon où chacun se retrouve dans le miroir, en mieux.'
    : aCouleur ? 'La coupe qui vous ressemble, la couleur qui vous éclaire : un salon où l’on prend le temps de vous regarder.'
    : 'La coupe qui vous ressemble, faite avec soin : un salon où l’on prend le temps de vous regarder.');
  var kicker = e(metier) + (ville ? ' <em>à&nbsp;' + e(ville) + '</em>' : '');

  /* --- la ligne pour le prospect et l'en-tête --- */
  function apercu() {
    return '<div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '</a><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>';
  }
  function entete() {
    return '<header class="tete"><a class="marque" href="#accueil" data-aller="accueil"><b>' + e(nom) + '</b><small>' + e(metier) + (ville ? ' à&nbsp;' + e(ville) : '') + '</small></a>' +
      '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      aller('rendez-vous', 'plein petit', 'Rendez-vous') + '<button class="menu-bt" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
      '<div class="menu s-b" id="menu" hidden><div class="menu-in">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '" style="--i:' + i + '"><small>' + p[2] + '</small><span>' + p[1] + '</span></a>'; }).join('') +
      '<div class="menu-bas">' + telLien + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div><i class="reflet" aria-hidden="true"></i></div>';
  }

  /* --- ACCUEIL --- */
  function couverture() {
    var disp = (H.className.match(/disp-([abc])/) || [])[1] || 'a';
    var lignes = [];
    if (aCouleur) lignes.push(['La couleur', 'Votre nuance, mèche à mèche', 'nuancier']);
    presta.filter(function (k) { return k !== 'couleur' && k !== 'balayage' && k !== 'meches'; }).slice(0, aCouleur ? 2 : 3).forEach(function (k) { lignes.push([P[k].t, { femme: 'Celle qui vous ressemble', homme: 'Nette, et qui repousse bien', enfant: 'Dans le calme', lissage: 'Le moment pour soi', chignon: 'Pensé avec la robe', barbe: 'Serviette chaude et rasoir' }[k], 'prestations', 'p-' + k]); });
    var cl = '<ul class="couv-lignes">' + lignes.map(function (l, i) { return '<li class="rv" style="--d:' + (0.15 + i * 0.1) + 's"><a href="#' + l[2] + '" data-aller="' + l[2] + '"' + (l[3] ? ' data-cible="' + l[3] + '"' : '') + '><small>' + e(l[0]) + '</small><span>' + e(l[1]) + '</span></a></li>'; }).join('') + '</ul>';
    var txt = '<div class="couv-txt"><p class="kick rv">' + kicker + '</p><p class="acc rv">' + e(accroche) + '</p><div class="bts rv">' + aller('rendez-vous', 'plein', CTA) + telLien + '</div></div>';
    var titre = t(nom, 1, 'manchette ajuste', true, ' data-max="' + (disp === 'a' ? 230 : 190) + '" data-lignes="' + (disp === 'a' ? 2 : 3) + '" data-h="' + (disp === 'a' ? 0.25 : disp === 'b' ? 0.33 : 0.36) + '"');
    if (disp === 'a') {
      return '<section class="couv couv-a s-a"><div class="couv-haut"><p class="numero rv"><span>N° ' + (auj.getMonth() + 1) + '</span><span>' + numero + '</span></p>' + titre + '</div>' +
        '<div class="couv-grille">' + cl + miroir('couv', 'arche', 'couv-ph', '(max-width: 900px) 90vw, 34vw', 'Cheveux en mouvement', true) + txt + '</div></section>';
    }
    if (disp === 'b') {
      return '<section class="couv couv-b s-a"><div class="couv-g"><p class="numero rv"><span>N° ' + (auj.getMonth() + 1) + '</span><span>' + numero + '</span></p>' + titre + txt + '</div>' +
        '<div class="couv-d"><div class="coiffeuse">' + miroir('couv', 'rect', 'couv-ph', '(max-width: 900px) 92vw, 50vw', 'Cheveux en mouvement', true) + '</div><div class="tablette s-d">' + cl + '</div></div></section>';
    }
    return '<section class="couv couv-c s-a"><div class="reflet-duo"><figure class="duo duo-1">' + img('couv', '(max-width: 900px) 100vw, 40vw', 'Cheveux en mouvement', true) + '</figure>' +
      '<div class="duo-milieu"><p class="numero rv"><span>N° ' + (auj.getMonth() + 1) + '</span><span>' + numero + '</span></p>' + titre + txt + '</div>' +
      '<figure class="duo duo-2" aria-hidden="true">' + img('couv', '(max-width: 900px) 100vw, 40vw', '', true) + '<i class="reflet"></i></figure></div>' +
      '<div class="couv-bas s-b">' + cl + '</div></section>';
  }
  function edito() {
    var depuis = F.creation ? '<p class="depuis rv">Depuis ' + e(F.creation) + '</p>' : '';
    var mot = F.description ? '<blockquote class="citation rv">« ' + e(F.description) + ' »' + (prenom ? '<cite>' + e(prenom) + (je ? '' : ', pour l’équipe') + '</cite>' : '') + '</blockquote>'
      : '<p class="chapo rv">' + (je ? 'Je commence toujours par vous regarder : vos cheveux, leur matière, la façon dont vous les portez. Puis on en parle, face au miroir, avant de prendre les ciseaux ou le pinceau.'
        : 'Ici, tout commence par un regard dans le miroir : vos cheveux, leur matière, la façon dont vous les portez. On en parle, puis on prend les ciseaux ou le pinceau.') + '</p>';
    return '<section class="edito s-c"><div class="edito-g">' + miroir('edito', 'arche', 'px', '(max-width: 900px) 80vw, 30vw', 'Le miroir du salon') + '</div>' +
      '<div class="edito-d">' + lab('L’édito' + (prenom ? ' de ' + e(prenom) : '')) + t('Prendre le temps de *vous regarder*', 2, 'gt') + mot + depuis +
      '<p class="rv">' + (je ? 'Un rendez-vous, c’est une personne à la fois : pas de chaise qui attend, pas de séchoir qui tourne pour rien. Juste le temps qu’il faut.' : 'Un rendez-vous, c’est le temps qu’il faut : ni chrono, ni chaise qui attend. Vous repartez avec une coupe et une couleur qui vous ressemblent, et les gestes pour les garder.') + '</p></div></section>';
  }
  function mur() {
    var lst = presta.slice(0, 7);
    return '<section class="mur s-b"><div class="mur-tete">' + lab('Les prestations') + t('Un *reflet* pour chacun', 2, 'gt') + '<p class="rv">' + (lst.length > 1 ? 'Passez devant les miroirs : chacun ouvre une page de la carte.' : 'Le miroir ouvre la page de la carte.') + '</p></div>' +
      '<div class="mur-rang n' + lst.length + '">' + lst.map(function (k, i) {
        return '<a class="mur-m rv" style="--d:' + (i * 0.08) + 's" href="#prestations" data-aller="prestations" data-cible="p-' + k + '">' + miroir('p-' + k, i % 2 ? 'rect' : 'arche', 'mur-ph', '(max-width: 900px) 45vw, 16vw', P[k].t) + '<span class="mur-t">' + e(P[k].t) + '</span></a>';
      }).join('') + '</div></section>';
  }
  function apercuNuancier() {
    if (!aCouleur) return '';
    var choix = [0, 4, 5, 8, 10, 11, 14, 15];
    return '<section class="nap s-d"><div class="nap-txt">' + lab('Le nuancier') + t('La couleur se choisit *mèche à mèche*', 2, 'gt') +
      '<p class="rv">Passez la main sur les mèches, puis choisissez-en une : le site vous dit ce qu’il faut prévoir pour l’avoir, et vous pouvez nous l’envoyer.</p>' + aller('nuancier', 'plein', 'Ouvrir le nuancier') + '</div>' +
      '<div class="nap-carte carte-m" role="list">' + choix.map(function (i) { var x = NUANCES[i]; return '<a class="m" role="listitem" href="#nuancier" data-aller="nuancier" data-nuance="' + i + '" aria-label="' + e(x.c + ' ' + x.n) + '"><span class="m-num">' + x.c + '</span><span class="m-corps"><img src="' + meche(x) + '" alt="" loading="lazy" decoding="async"></span></a>'; }).join('') + '</div></section>';
  }
  function horairesHtml() {
    return horaires.length ? '<ul class="hor">' + horaires.map(function (h) { var p = String(h).split(/\s*:\s*/); return '<li><span>' + e(p[0]) + '</span><b>' + e(p.slice(1).join(' : ')) + '</b></li>'; }).join('') + '</ul>' : '<p>' + ici('Ici, vos horaires') + '</p>';
  }
  function lieuHtml() {
    if (domicile) return '<p>' + (communes.length ? e(ville) + ', ' + communes.map(e).join(', ') : (ville ? e(ville) + ' et alentours' : '') + '<br>' + ici('Ici, vos communes')) + '</p>';
    return '<p>' + (adresse ? e(adresse) + '<br>' : ici('Ici, votre adresse') + '<br>') + e(F.cp || '') + ' ' + e(ville) + '</p>' + (adresse ? '<a class="lien" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse + ' ' + ville) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a>' : '');
  }
  function contactHtml() {
    return '<p>' + (tel ? '<a class="lien gros" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : ici('Ici, votre numéro')) + (mail ? '<br><a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</p>' +
      (insta ? '<a class="insta" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener"><small>Sur Instagram</small>@' + e(insta) + '</a>' : '<p class="insta-ici">' + ici('Ici, votre Instagram') + '</p>');
  }
  function pratique() {
    return '<section class="prat s-c"><div class="prat-tete">' + lab('En pratique') + t(domicile ? 'Où je *passe*' : 'Où nous *trouver*', 2, 'gt') + '</div>' +
      '<div class="prat-grille"><div class="prat-b rv"><h3>' + (domicile ? 'La tournée' : 'L’adresse') + '</h3>' + lieuHtml() + '</div><div class="prat-b rv"><h3>Les horaires</h3>' + horairesHtml() + '</div>' +
      '<div class="prat-b rv"><h3>Nous joindre</h3>' + contactHtml() + '</div>' + miroir('prat', 'ovale', 'prat-ph', '(max-width: 900px) 70vw, 22vw', 'Le salon') + '</div></section>';
  }
  function appel(slot, titre) {
    return '<section class="appel s-b"><div class="appel-txt">' + t(titre || 'Votre prochain *reflet*', 2, 'gt geant') + '<p class="rv">' + (je ? 'Dites-moi ce dont vous avez envie : je vous rappelle pour fixer le moment.' : 'Dites-nous ce dont vous avez envie : on vous répond pour fixer le moment.') + '</p><div class="bts rv">' + aller('rendez-vous', 'plein', CTA) + telLien + '</div></div>' +
      miroir(slot || 'fin', 'arche', 'appel-ph px', '(max-width: 900px) 80vw, 30vw', 'Cheveux en mouvement') + '</section>';
  }
  function pageAccueil() { return couverture() + edito() + mur() + apercuNuancier() + pratique() + appel('fin'); }

  /* --- PRESTATIONS : chaque prestation s'ouvre comme le volet d'un miroir de coiffeuse --- */
  var AP = ['a', 'c', 'd', 'b'];
  function pagePrestations() {
    var h = '<section class="ptete s-d"><div>' + lab('Les prestations') + t('La carte des *reflets*', 1, 'gt geant ajuste', true, ' data-max="200" data-lignes="2"') +
      '<p class="rv">' + (je ? 'Tout ce que je fais, chez vous, avec le matériel du salon.' : 'Tout ce que nous faisons au salon, de la coupe au chignon.') + ' Chaque miroir s’ouvre sur une prestation.</p></div>' +
      '<nav class="sommaire rv" aria-label="Prestations">' + presta.map(function (k) { return '<a href="#prestations" data-aller="prestations" data-cible="p-' + k + '">' + e(P[k].t) + '</a>'; }).join('') + '</nav></section>';
    presta.forEach(function (k, i) {
      var p = P[k], sens = i % 2 ? 'd' : 'g';
      var extra = '';
      if (k === 'chignon') extra = '<div class="mariee">' + miroir('mar1', 'ovale', '', '(max-width: 900px) 45vw, 14vw', 'Chignon') + miroir('mar2', 'arche', '', '(max-width: 900px) 45vw, 14vw', 'Chignon') + miroir('mar3', 'ovale', '', '(max-width: 900px) 45vw, 14vw', 'Chignon') +
        '<p>L’essai : on teste le chignon avec vos accessoires, on le photographie de dos et de profil, on l’ajuste. Le jour J, il ne reste plus qu’à le refaire, à l’heure.</p></div>';
      if (k === 'couleur' && ids.indexOf('nuancier') >= 0) extra = '<p class="rv">' + aller('nuancier', 'ligne', 'Ouvrir le nuancier') + '</p>';
      h += '<article class="pr s-' + AP[i % 4] + ' sens-' + sens + '" id="p-' + k + '">' + miroir('p-' + k, i % 3 === 1 ? 'rect' : 'arche', 'pr-ph px', '(max-width: 900px) 92vw, 42vw', p.t) +
        '<div class="volet"><div class="volet-in">' + lab(p.t) + t(p.ti, 2, 'gt') + '<p class="rv">' + p.p + '</p>' +
        '<ul class="lignes rv">' + p.l.map(function (l) { return '<li><span>' + e(l) + '</span>' + ici('Ici, votre tarif') + '</li>'; }).join('') + '</ul>' +
        '<p class="conseil rv"><b>Le conseil du miroir</b>' + p.c + '</p>' + extra +
        '<p class="rv">' + aller('rendez-vous', 'plein', 'Demander : ' + p.t.toLowerCase(), '', ' data-presta="' + k + '"') + '</p></div></div></article>';
    });
    h += '<section class="tarifs s-c"><div>' + lab('Les tarifs') + t('Ici, *vos tarifs*', 2, 'gt') + '<p class="rv">La carte complète, prestation par prestation, selon la longueur des cheveux. Elle s’écrit avec vous.</p></div>' + aller('rendez-vous', 'plein', CTA) + '</section>';
    return h;
  }

  /* --- LE NUANCIER --- */
  function pageNuancier() {
    if (!aCouleur) return '';
    var fams = [];
    NUANCES.forEach(function (x, i) { var f = fams[fams.length - 1]; if (!f || f.n !== x.f) fams.push(f = { n: x.f, l: [] }); f.l.push(i); });
    return '<section class="ntete s-b">' + lab('Le nuancier') + t('Choisissez *votre nuance*', 1, 'gt geant ajuste', true, ' data-max="200" data-lignes="2"') +
      '<p class="rv">Sur un nuancier de salon, chaque mèche porte un numéro. Le premier chiffre dit la hauteur de ton, de 1 (noir) à 10 (blond très très clair) ; ceux après le point disent le reflet : 1 cendré, 3 doré, 4 cuivré, 5 acajou, 6 rouge.</p></section>' +
      '<section class="nuancier s-b" id="nuancier-jeu"><div class="carte-n" role="radiogroup" aria-label="Les nuances">' + fams.map(function (f) {
        return '<div class="fam"><p class="fam-n">' + e(f.n) + '</p><div class="fam-m carte-m">' + f.l.map(function (i) { var x = NUANCES[i]; return '<button type="button" class="m" role="radio" aria-checked="false" data-nuance="' + i + '" aria-label="' + e(x.c + ', ' + x.n) + '"><span class="m-num">' + x.c + '</span><span class="m-corps"><img src="' + meche(x) + '" alt="" decoding="async"></span></button>'; }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="n-scene"><div class="n-miroir lum-jour"><div class="n-fond" aria-hidden="true"></div><div class="n-meche"><img class="n-img" src="' + meche(NUANCES[8]) + '" alt=""><img class="n-brille" src="' + meche(NUANCES[8]) + '" alt=""></div><i class="reflet" aria-hidden="true"></i>' +
      '<p class="n-nom"><b class="n-code">7.44</b><span class="n-n">Cuivre intense</span></p></div>' +
      '<div class="n-info"><p class="lab">Ce qu’il faut prévoir</p><dl class="prevoir">' +
      '<div><dt>Le diagnostic</dt><dd data-p="diag"></dd></div><div><dt>Le temps</dt><dd data-p="temps"></dd></div><div><dt>L’entretien</dt><dd data-p="entretien"></dd></div><div><dt>Le prochain passage</dt><dd data-p="suite"></dd></div></dl>' +
      '<p class="n-note">Repères indicatifs : la nuance, la technique et le temps se décident au diagnostic, sur vos cheveux. ' + ici('Ici, vos tarifs couleur') + '</p></div>' +
      '<div class="n-choix"><fieldset><legend>Vos cheveux aujourd’hui</legend><div class="puces">' + DEPARTS.map(function (d, i) { return '<button type="button" class="puce" data-depart="' + d[0] + '" aria-pressed="' + (i === 1) + '">' + d[1] + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Leur longueur</legend><div class="puces">' + LONGUEURS.map(function (d, i) { return '<button type="button" class="puce" data-longueur="' + d[0] + '" aria-pressed="' + (i === 1) + '">' + d[1] + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Regardez-la</legend><div class="puces">' + LUMIERES.map(function (d, i) { return '<button type="button" class="puce" data-lumiere="' + d[0] + '" aria-pressed="' + (i === 0) + '">' + d[1] + '</button>'; }).join('') + '</div><p class="petit">Le même reflet change d’éclat selon la lumière : c’est pour ça qu’une couleur se choisit près d’une fenêtre.</p></fieldset>' +
      '<div class="bts">' + (mobile ? '<a class="bt plein n-sms" href="#">Envoyer cette nuance par SMS</a>' : '') + aller('rendez-vous', mobile ? 'ligne' : 'plein', 'L’ajouter à ma demande', '', ' data-garde-nuance="1"') + '</div></div></div></section>' +
      '<section class="nphotos s-c"><div class="np-txt">' + lab('Au bac à couleur') + t('Un vrai *diagnostic*', 2, 'gt') +
      '<p class="rv">Avant toute couleur, on regarde vos racines et vos longueurs à la lumière du jour, on vous demande ce qu’elles ont déjà reçu (henné, couleur maison, décoloration), on vérifie l’état de la fibre. Le reflet se décide là, pas sur un écran.</p>' +
      '<p class="rv">Une nuance très éloignée de la vôtre se construit parfois en deux rendez-vous : c’est ce qui garde les cheveux beaux.</p></div>' +
      miroir('n1', 'arche', 'px', '(max-width: 900px) 46vw, 24vw', 'Le bol de couleur') + miroir('n2', 'rect', '', '(max-width: 900px) 46vw, 20vw', 'Une couleur cuivrée') + '</section>' + appel('rdv', 'Votre nuance, *pour de vrai*');
  }

  /* --- LE SALON ou À DOMICILE --- */
  function pageSalon() {
    var h = '<section class="stete s-c">' + lab(domicile ? 'À domicile' : 'Le salon') + t(domicile ? 'Le salon vient *chez vous*' : 'L’heure du *miroir*', 1, 'gt geant ajuste', true, ' data-max="200" data-lignes="2"') + '</section>';
    if (domicile) {
      h += '<section class="moments s-a">' + miroir('dom1', 'arche', 'px', '(max-width: 900px) 90vw, 36vw', 'Une coiffure à la maison') +
        '<div class="moments-l"><div class="moment rv"><h3>Tout le matériel</h3><p>Ciseaux, tondeuse, peignes, séchoir, cape, serviettes, produits : j’arrive avec le salon dans ma valise, et je repars en laissant la pièce propre.</p></div>' +
        '<div class="moment rv"><h3>Chez vous, il faut</h3><p>Une chaise, un point d’eau pas trop loin et, pour une couleur, une fenêtre : la lumière du jour, c’est là que se voit le vrai reflet.</p></div>' +
        '<div class="moment rv"><h3>Pour toute la maison</h3><p>Une coupe pour vous, les enfants à la suite, une mise en beauté avant une fête : on regroupe, et personne ne se déplace.</p></div></div></section>' +
        '<section class="zone s-d">' + lab('La tournée') + '<p class="zone-l">' + (communes.length ? [ville].concat(communes).map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') : '<span>' + e(ville) + '</span><span class="ici">Ici, vos communes</span>') + '</p></section>';
    } else {
      h += '<section class="moments s-a">' + miroir('sal1', 'arche', 'px', '(max-width: 900px) 90vw, 36vw', 'Le salon') +
        '<div class="moments-l"><div class="moment rv"><h3>Le regard</h3><p>Avant le peigne, une conversation face au miroir : ce que vous aimez, ce qui vous agace le matin, la photo que vous avez gardée.</p></div>' +
        '<div class="moment rv"><h3>Le bac</h3><p>Le shampoing, le soin, le massage du cuir chevelu : le moment où l’on ne fait rien d’autre.</p></div>' +
        '<div class="moment rv"><h3>Le geste</h3><p>La coupe, la couleur, le coiffage, et les explications pour refaire la même chose chez vous.</p></div>' +
        '<div class="moment rv"><h3>Le miroir de dos</h3><p>À la fin, on vous tend le miroir pour voir la nuque et les longueurs. Rien n’est fini tant que ce reflet-là ne vous plaît pas.</p></div></div></section>' +
        '<section class="duo-ph s-b">' + miroir('sal2', 'rect', 'px', '(max-width: 900px) 92vw, 40vw', 'Le coiffage') + '<blockquote class="rv">« On ne coiffe pas une photo : on coiffe <em>vous</em>, avec vos épis, votre matière, vos matins. »</blockquote>' + miroir('sal3', 'ovale', '', '(max-width: 900px) 60vw, 20vw', 'Le bac') + '</section>';
    }
    h += '<section class="galerie s-c"><div class="gal-tete">' + lab(VOS.length ? 'En images' : 'Vos photos') + t(VOS.length ? (domicile ? 'Mon travail, *en images*' : 'Le salon, *en images*') : 'Ici, *vos photos*', 2, 'gt') + '</div>' +
      (VOS.length ? '<div class="gal">' + VOS.map(function (v, i) { return '<figure class="mir f-rect rv' + (v.h > v.l ? ' haut' : '') + '" style="--d:' + (i % 4) * 0.06 + 's"><div class="mir-in"><img src="' + v.f + '" alt="Photo de ' + e(nom) + '" loading="lazy" decoding="async"></div><i class="reflet" aria-hidden="true"></i></figure>'; }).join('') + '</div>'
        : '<div class="gal vide">' + ['Le salon', 'Vos réalisations couleur', 'L’équipe au travail'].map(function (x, i) { return '<div class="cadre rv f-' + (i === 1 ? 'arche' : 'rect') + '"><span>' + x + '</span><small>Ici, vos photos</small></div>'; }).join('') + '</div>') +
      '<div class="avis rv"><p class="lab">Les avis</p><p class="avis-t">' + ici('Ici, les mots de vos clientes et clients') + '</p></div>' +
      (insta ? '<a class="insta grand rv" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener"><small>Toutes les réalisations sur Instagram</small>@' + e(insta) + '</a>' : '') + '</section>';
    h += appel('sal4' in PH || AUX_VOS.sal4 ? 'sal4' : 'fin', domicile ? 'Votre salon, *à la maison*' : 'Votre place *au miroir*');
    return h;
  }

  /* --- RENDEZ-VOUS --- */
  function pageRdv() {
    var qui = [['moi', 'Pour moi']];
    if (presta.indexOf('homme') >= 0 && femme !== null) qui.push(['homme', 'Pour un homme']);
    if (presta.indexOf('enfant') >= 0) qui.push(['enfant', 'Pour un enfant']);
    var h = '<section class="rtete s-a">' + lab('Votre demande') + t(domicile ? 'Votre *passage*' : 'Votre place *au miroir*', 1, 'gt geant ajuste', true, ' data-max="200" data-lignes="2"') +
      '<p class="rv">Dites ce que vous voulez et quand : la demande part par SMS' + (mail ? ' ou par e-mail' : '') + ', ' + (je ? 'je vous réponds' : 'on vous répond') + ' pour confirmer l’heure.</p>' + miroir('rdv', 'arche', 'px', '(max-width: 900px) 90vw, 26vw', 'Cheveux en mouvement') + '</section>' +
      '<section class="rdv s-c"><form class="rdv-f" onsubmit="return false">' +
      '<fieldset><legend>Pour qui</legend><div class="puces" data-champ="qui">' + qui.map(function (q, i) { return '<button type="button" class="puce" data-v="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + q[1] + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Quoi</legend><div class="puces multi" data-champ="quoi">' + presta.map(function (k) { return '<button type="button" class="puce" data-v="' + k + '" aria-pressed="false">' + e(P[k].t) + '</button>'; }).join('') + '</div></fieldset>' +
      (aCouleur ? '<fieldset class="f-nuance"><legend>Votre nuance</legend><div class="rdv-nuance"><span class="rn-vide">Aucune pour l’instant. ' + aller('nuancier', 'lien', 'Ouvrir le nuancier') + '</span></div></fieldset>' : '') +
      '<fieldset><legend>Longueur des cheveux</legend><div class="puces" data-champ="long">' + [['', 'Peu importe'], ['courts', 'Courts'], ['mi-longs', 'Mi-longs'], ['longs', 'Longs']].map(function (q, i) { return '<button type="button" class="puce" data-v="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + q[1] + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Quand</legend><div class="puces" data-champ="quand">' + [['cette semaine', 'Cette semaine'], ['la semaine prochaine', 'La semaine prochaine'], ['dans le mois', 'Dans le mois'], ['quand vous pouvez', 'Je suis souple']].map(function (q, i) { return '<button type="button" class="puce" data-v="' + q[0] + '" aria-pressed="' + (i === 1) + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      '<div class="puces" data-champ="moment">' + [['', 'À tout moment'], ['le matin', 'Le matin'], ['à midi', 'À midi'], ['l’après-midi', 'L’après-midi'], ['en fin de journée', 'En fin de journée'], ['le samedi', 'Le samedi']].map(function (q, i) { return '<button type="button" class="puce" data-v="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + q[1] + '</button>'; }).join('') + '</div></fieldset>' +
      (domicile ? '<label class="champ"><span>Votre commune</span><input type="text" data-champ="commune" autocomplete="address-level2" placeholder="' + e(ville || 'Votre commune') + '"></label>' : '') +
      '<label class="champ"><span>Votre prénom</span><input type="text" data-champ="prenom" autocomplete="given-name"></label>' +
      '<label class="champ"><span>Un mot en plus</span><textarea data-champ="note" rows="2" placeholder="Une photo à vous montrer, une date de mariage, une allergie..."></textarea></label></form>' +
      '<div class="rdv-msg"><div class="msg-miroir"><p class="lab">Votre message</p><p class="msg" aria-live="polite"></p><i class="reflet" aria-hidden="true"></i></div><div class="bts">' +
      (mobile ? '<a class="bt plein r-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt ' + (mobile ? 'ligne' : 'plein') + ' r-mail" href="#">Par e-mail</a>' : '') + (tel ? '<a class="bt ligne" href="tel:' + telUrl(tel) + '">Appeler</a>' : '') +
      (!mobile && !mail && !tel ? ici('Ici, votre numéro') : '') + '</div><p class="petit">Le message s’ouvre dans votre application, prêt à partir : vous le relisez et vous l’envoyez vous-même.</p></div></section>' +
      '<section class="faq s-d">' + lab('Les questions') + t('Avant de *venir*', 2, 'gt') + '<div class="faq-l">' + [
        ['Combien de temps dure une couleur ?', 'Une couleur sur racines prend environ une heure et demie ; un balayage ou un grand changement, deux heures et demie à quatre heures, parfois en deux rendez-vous. Le diagnostic donne le vrai temps.'],
        ['Faut-il un rendez-vous pour un diagnostic ?', 'C’est le mieux : quelques minutes face au miroir, à la lumière du jour, pour regarder vos cheveux et parler de ce que vous voulez.'],
        ['Que dire avant une couleur ?', 'Tout ce que vos cheveux ont reçu : henné, couleur maison, décoloration, lissage. Cela change la technique, et le résultat.'],
        ['Et les tarifs ?', 'Ils dépendent de la longueur et de la technique. ' + ici('Ici, vos tarifs')],
        [domicile ? 'Jusqu’où vous déplacez-vous ?' : 'Peut-on venir sans rendez-vous ?', domicile ? ici('Ici, votre zone et vos frais de déplacement éventuels') : ici('Ici, votre réponse : sans rendez-vous, ou seulement sur rendez-vous')]
      ].map(function (q) { return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>' + pratique();
    return h;
  }

  /* --- le pied de page --- */
  function pied() {
    var credits = (F.credits || []).join(', ');
    return '<footer class="pied s-b"><div class="pied-haut">' + t(nom, 2, 'pied-nom ajuste', true, ' data-max="170" data-lignes="2"') + '<p class="pied-k">' + kicker + '</p></div>' +
      '<div class="pied-grille"><div><p class="lab">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-aller="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><p class="lab">Nous joindre</p>' + contactHtml() + '</div>' +
      '<div class="pied-plus"><p class="lab">Et d’autres pages</p><p>Ce site peut avoir autant de pages que vous voulez. Par exemple :</p><p class="pages-plus"><span>Vos réalisations couleur</span><span>La carte cadeau</span><span>Les produits du salon</span>' + (aMariage ? '<span>Le carnet des mariées</span>' : '<span>Le coin des enfants</span>') + '<span>On recrute</span></p></div></div>' +
      '<div class="pied-bas"><p class="credits">Photos d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + e(credits) + ' (Pexels)' : '') + '.</p>' +
      '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites</small></span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* --- l'ouverture (07/12) : un miroir dont le cadre se dore pendant le chargement, puis le reflet passe et le miroir s'agrandit sur le site --- */
  var ouvActive = H.classList.contains('ouverture-active');
  function ouvertureHtml() {
    if (!ouvActive) return '';
    return '<div id="ouv" class="ouv s-a" aria-hidden="true"><canvas class="ouv-cv"></canvas><div class="ouv-nom"><p class="ouv-t">' + e(nom) + '</p><p class="ouv-k">' + e(metier) + (ville ? ' à&nbsp;' + e(ville) : '') + '</p></div></div>';
  }
  /* --- le miroir qui passe entre deux pages --- */
  function passe() {
    return '<div class="passe" aria-hidden="true"><div class="passe-in"><p class="passe-t"><span class="p-envers"></span><span class="p-endroit"></span></p><p class="passe-k"></p></div><i class="reflet"></i></div>';
  }

  /* ================= écriture de la page ================= */
  var illu = Object.keys(PH).length > 0;
  document.body.innerHTML = ouvertureHtml() + apercu() + entete() + '<main id="haut">' +
    PAGES.map(function (p) {
      var c = { accueil: pageAccueil, prestations: pagePrestations, nuancier: pageNuancier, salon: pageSalon, 'rendez-vous': pageRdv }[p[0]]();
      return '<div class="page" data-page="' + p[0] + '" hidden>' + c + '</div>';
    }).join('') + '</main>' + pied() + passe();
  if (!illu) $$('.credits').forEach(function (x) { x.textContent = ''; });

  /* ================= le comportement ================= */
  var lenis = null;
  if (!calme && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 0.9 });
    var boucle = function (tps) { lenis.raf(tps); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function hautDePage(y) { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); }
  function defilerVers(y) { if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: calme ? 'auto' : 'smooth' }); }

  /* les titres ajustés à leur boîte (mesurés au chargement et au redimensionnement, jamais au défilement) */
  function ajuster(el) {
    var max = +el.getAttribute('data-max') || 200, lignes = +el.getAttribute('data-lignes') || 2, l = $('.tr-l', el);
    var hl = +el.getAttribute('data-h') || 0, hmax = hl && innerWidth > 900 ? Math.max(260, innerHeight) * hl : 1e5;
    if (!l || !el.offsetParent) return;
    var w = el.clientWidth, lo = 30, hi = Math.min(max, w * 0.5);
    var mn = Math.min(lo, hi);
    for (var i = 0; i < 11; i++) {
      var m = (lo + hi) / 2;
      el.style.fontSize = m + 'px';
      var ok = l.scrollWidth <= w + 1 && l.offsetHeight <= lignes * m * 1.02 + 2 && l.offsetHeight <= hmax;
      if (ok) lo = m; else hi = m;
    }
    el.style.fontSize = Math.max(mn, Math.floor(lo)) + 'px';
  }
  function ajusterTout() { $$('.ajuste').forEach(ajuster); }

  /* les apparitions */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -3% 0px', threshold: 0.01 }) : null;
  $$('.rv, .tr, .mir, .volet, .cadre').forEach(function (x) { if (io && !calme) io.observe(x); else x.classList.add('vu'); });
  /* la couverture arrive d'un coup, même ce qui touche le bas d'un écran bas */
  $$('.couv .rv, .couv .tr, .couv .mir').forEach(function (x) { if (io) io.unobserve(x); });
  function lancerCouv() { $$('.couv .rv, .couv .tr, .couv .mir').forEach(function (x) { x.classList.add('vu'); }); }
  if (!ouvActive) setTimeout(lancerCouv, 60);
  /* les reflets qui reviennent de temps en temps : seulement à l'écran */
  var ioEcran = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('ecran', x.isIntersecting); });
  }, { threshold: 0 }) : null;
  if (ioEcran) $$('.mir, .duo-2, .msg-miroir, .n-miroir, .carte-m').forEach(function (x) { ioEcran.observe(x); });

  /* parallaxe douce dans les miroirs et mur des reflets : positions mesurées une fois, rien n'est relu au défilement */
  var PX = [], MUR = null, DUO = null, hautEcran = innerHeight;
  function mesurer() {
    hautEcran = innerHeight;
    var y0 = window.scrollY || 0;
    PX = $$('.page:not([hidden]) .mir.px').map(function (f) { var r = f.getBoundingClientRect(); return { im: $('img', f), c: r.top + y0 + r.height / 2, h: r.height }; });
    var m = $('.page:not([hidden]) .mur-rang');
    MUR = null;
    if (m) {
      var r = m.getBoundingClientRect(), mx = r.left;
      MUR = { top: r.top + y0, h: r.height, w: r.width, l: $$('.mur-m', m).map(function (a) { var b = a.querySelector('.mir').getBoundingClientRect(); return { el: a.querySelector('.reflet'), x: b.left - mx, w: b.width }; }) };
    }
    var d = $('.page:not([hidden]) .reflet-duo');
    DUO = d ? { a: $('.duo-1 img', d), b: $('.duo-2 img', d), h: d.getBoundingClientRect().height } : null;
    ajusterTout();
  }
  function auDefilement(y) {
    if (calme) return;
    for (var i = 0; i < PX.length; i++) {
      var p = PX[i], d = (y + hautEcran / 2 - p.c) / hautEcran;
      if (d > -1.3 && d < 1.3) p.im.style.transform = 'translate3d(0,' + (d * -6).toFixed(2) + '%,0) scale(1.14)';
    }
    if (MUR) {
      var k = (y + hautEcran - MUR.top) / (hautEcran + MUR.h);
      if (k > -0.2 && k < 1.2) {
        var bx = -0.3 * MUR.w + k * MUR.w * 1.6;
        for (var j = 0; j < MUR.l.length; j++) { var o = MUR.l[j]; o.el.style.transform = 'translate3d(' + ((bx - o.x) / o.w * 100 - 50).toFixed(1) + '%,0,0) skewX(-16deg)'; }
      }
    }
    if (DUO && y < DUO.h * 1.2) {
      var s = (y / DUO.h) * 7;
      DUO.a.style.transform = 'translate3d(' + (-s).toFixed(2) + '%,0,0) scale(1.08)';
      DUO.b.style.transform = 'scaleX(-1) translate3d(' + (-s).toFixed(2) + '%,0,0) scale(1.08)';
    }
  }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); });
  else window.addEventListener('scroll', function () { auDefilement(window.scrollY); }, { passive: true });

  /* ===== le routeur : le miroir qui passe ===== */
  var courante = null, enCours = false;
  var PS = $('.passe'), PST = $('.p-envers', PS), PSE = $('.p-endroit', PS), PSK = $('.passe-k', PS);
  function montrer(id, cible) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (a) { if (a.closest('.nav, .menu-in, .pied')) a.classList.toggle('ici-page', a.getAttribute('data-aller') === id); });
    courante = id;
    hautDePage(0);
    mesurer();
    if (lenis) lenis.resize();
    if (cible) {
      var el = document.getElementById(cible);
      if (el) setTimeout(function () { var hd = $('.tete').offsetHeight; hautDePage(el.getBoundingClientRect().top + window.scrollY - hd); auDefilement(window.scrollY); }, 30);
    } else auDefilement(0);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }
  function naviguer(id, cible) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (cible) { var el = document.getElementById(cible); if (el) defilerVers(el.getBoundingClientRect().top + window.scrollY - $('.tete').offsetHeight); } else defilerVers(0); return; }
    if (calme || enCours || !PS.animate) { montrer(id, cible); return; }
    enCours = true;
    var p = PAGES[ids.indexOf(id)];
    PS.className = 'passe s-' + TEINTE[id];
    /* 10/12 : le miroir porte le nom du salon (plus le mot de l'onglet qu'on vient de cliquer), à sa taille */ PST.textContent = nom; PSE.textContent = nom; PSK.textContent = ''; $('.passe-t', PS).style.fontSize = Math.round(Math.max(30, Math.min(200, innerWidth * 0.84 / (nom.length * 0.56)))) + 'px';
    PS.style.visibility = 'visible';
    var ease = 'cubic-bezier(.7,0,.2,1)';
    PS.animate([{ transform: 'translate3d(101%,0,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: 520, easing: ease, fill: 'forwards' });
    PSE.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 100% 0 0)', offset: 0.35 }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1000, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    PST.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 0)', offset: 0.35 }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 1000, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    $('.reflet', PS).animate([{ transform: 'translate3d(-60%,0,0) skewX(-16deg)' }, { transform: 'translate3d(-60%,0,0) skewX(-16deg)', offset: 0.3 }, { transform: 'translate3d(160%,0,0) skewX(-16deg)' }], { duration: 1050, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    PSK.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 0, offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { montrer(id, cible); }, 760);
    setTimeout(function () {
      var a = PS.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-101%,0,0)' }], { duration: 560, easing: ease, fill: 'forwards' });
      a.onfinish = function () { PS.style.visibility = 'hidden'; PS.getAnimations().forEach(function (x) { x.cancel(); }); $$('.passe *').forEach(function (x) { x.getAnimations().forEach(function (y) { y.cancel(); }); }); enCours = false; };
    }, 1160);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (!a) return;
    ev.preventDefault();
    if (a.hasAttribute('data-presta')) choisirPresta(a.getAttribute('data-presta'));
    if (a.hasAttribute('data-nuance') && a.closest('.nap')) { choisirNuance(+a.getAttribute('data-nuance')); }
    naviguer(a.getAttribute('data-aller'), a.getAttribute('data-cible'));
  });

  /* ===== le menu du téléphone ===== */
  var MENU = $('#menu'), MBT = $('.menu-bt');
  function fermerMenu() { if (!MENU.hidden) { MENU.classList.remove('ouvert'); MBT.setAttribute('aria-expanded', 'false'); MBT.textContent = 'Menu'; setTimeout(function () { if (!MENU.classList.contains('ouvert')) MENU.hidden = true; }, calme ? 0 : 420); if (lenis) lenis.start(); } }
  MBT.addEventListener('click', function () {
    if (MENU.hidden) { MENU.hidden = false; void MENU.offsetWidth; MENU.classList.add('ouvert'); MBT.setAttribute('aria-expanded', 'true'); MBT.textContent = 'Fermer'; if (lenis) lenis.stop(); }
    else fermerMenu();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ===== les mèches qui se balancent quand la main passe ===== */
  var MECHES = [], anime = false;
  $$('.carte-m .m').forEach(function (m) {
    var o = { el: m.querySelector('.m-corps'), a: 0, v: 0, x: null };
    MECHES.push(o);
    m.addEventListener('pointermove', function (ev) {
      if (calme) return;
      if (o.x != null) { o.v += Math.max(-3, Math.min(3, (ev.clientX - o.x) * 0.22)); lancer(); }
      o.x = ev.clientX;
    });
    m.addEventListener('pointerleave', function () { o.x = null; });
    m.addEventListener('pointerenter', function (ev) { o.x = ev.clientX; });
  });
  function lancer() { if (!anime) { anime = true; requestAnimationFrame(pas); } }
  function pas() {
    var encore = false;
    for (var i = 0; i < MECHES.length; i++) {
      var o = MECHES[i];
      if (Math.abs(o.a) < 0.02 && Math.abs(o.v) < 0.02) { if (o.a) { o.a = 0; o.v = 0; o.el.style.transform = ''; } continue; }
      o.v += -o.a * 0.06; o.v *= 0.93; o.a += o.v; o.a = Math.max(-16, Math.min(16, o.a));
      o.el.style.transform = 'rotate(' + o.a.toFixed(2) + 'deg)';
      encore = true;
    }
    if (encore) requestAnimationFrame(pas); else anime = false;
  }

  /* ===== le nuancier ===== */
  var N = { i: 8, depart: 'chatains', longueur: 'milongs', lumiere: 'jour', choisie: false };
  function semaines(w) { var d = new Date(auj.getTime() + w * 7 * 864e5); return JOURS[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()]; }
  function prevoir() {
    var x = NUANCES[N.i], dep = DEPARTS.filter(function (d) { return d[0] === N.depart; })[0], ecart = dep[2] ? x.h - dep[2] : null;
    var diag, temps, tech, sem;
    var long = N.longueur === 'longs' ? ' Comptez un peu plus sur cheveux longs.' : N.longueur === 'courts' ? ' Un peu moins sur cheveux courts.' : '';
    if (ecart === null) {
      diag = 'Indispensable : une couleur n’en éclaircit pas une autre. Selon ce qu’il reste dans vos longueurs, un démaquillage de couleur peut précéder la nuance.';
      temps = 'De 2 h à 4 h, parfois en deux rendez-vous.' + long; tech = 'eclair'; sem = 8;
    } else if (ecart <= 0) {
      diag = ecart <= -3 ? 'Foncer va vite ; revenir en arrière ensuite prend du temps. On en parle avant, face au miroir.' : 'Un regard sur vos racines et vos cheveux blancs, à la lumière du jour, et le test de tolérance conseillé 48 h avant.';
      temps = 'Environ 1 h 30 à 2 h, en une séance.' + long; tech = 'ton'; sem = 5;
    } else if (ecart <= 2) {
      diag = 'Une coloration éclaircissante suffit souvent. Test de tolérance conseillé 48 h avant une première couleur.';
      temps = 'Environ 2 h à 2 h 30.' + long; tech = 'eclair'; sem = 6;
    } else if (ecart <= 4) {
      diag = 'Il faut d’abord éclaircir (balayage ou éclaircissement doux), puis poser le reflet avec une patine.';
      temps = 'De 2 h 30 à 4 h.' + long; tech = 'balayage'; sem = 12;
    } else {
      diag = 'Une décoloration progressive puis une patine : souvent en deux rendez-vous, pour garder une fibre belle.';
      temps = '4 h et plus, souvent en deux fois.' + long; tech = 'deco'; sem = 6;
    }
    var ent = { rou: 'Les rouges, les cuivres et les acajous sont les reflets qui partent le plus vite : une patine toutes les six à huit semaines, un shampoing doux, de l’eau tiède.',
      fro: 'Les reflets froids se réchauffent avec le temps : une patine régulière et un soin déjaunissant une fois par semaine.',
      pla: 'Le platine demande des racines régulières et un soin déjaunissant chaque semaine ; c’est la nuance la plus exigeante.',
      dor: 'Les dorés vieillissent bien : un soin brillance et une protection avant le séchoir gardent la lumière.',
      cho: 'Un chocolat garde sa profondeur avec un shampoing doux et une patine de temps en temps.',
      nat: 'Si la couleur couvre des cheveux blancs, la repousse se voit vers quatre à six semaines.' }[x.r];
    if (x.r === 'rou') sem = Math.min(sem, 7);
    if (x.r === 'pla') sem = 5;
    var suite = (tech === 'balayage' ? 'Pour un balayage, vers le ' : 'Pour les racines ou le reflet, vers le ') + semaines(sem) + ', si vous la faites cette semaine.';
    return { diag: diag, temps: temps, entretien: ent, suite: suite };
  }
  function msgNuance() {
    var x = NUANCES[N.i], dep = DEPARTS.filter(function (d) { return d[0] === N.depart; })[0][1].toLowerCase(), lg = LONGUEURS.filter(function (d) { return d[0] === N.longueur; })[0][1].toLowerCase();
    return 'Bonjour' + (prenom ? ' ' + prenom : '') + ', j’aimerais une couleur proche de la nuance ' + x.c + ' (' + x.n.toLowerCase() + ') vue sur le nuancier de votre site. Mes cheveux aujourd’hui : ' + dep + ', ' + lg + '. Pourriez-vous me proposer un diagnostic ? Merci !';
  }
  function smsLien(txt) { return 'sms:' + telUrl(mobile) + '?body=' + encodeURIComponent(txt); }
  function rendreNuance(anime2) {
    var sc = $('.n-scene'); if (!sc) return;
    var x = NUANCES[N.i];
    $$('.carte-n .m').forEach(function (b) { var on = +b.getAttribute('data-nuance') === N.i; b.classList.toggle('choisie', on); b.setAttribute('aria-checked', on); });
    var m = $('.n-miroir', sc);
    $('.n-img', sc).src = meche(x); $('.n-brille', sc).src = meche(x);
    $('.n-code', sc).textContent = x.c; $('.n-n', sc).textContent = x.n;
    m.className = 'n-miroir lum-' + N.lumiere + (m.classList.contains('ecran') ? ' ecran' : '');
    var p = prevoir();
    $$('.prevoir dd', sc).forEach(function (d) { d.textContent = p[d.getAttribute('data-p')]; });
    var s = $('.n-sms', sc); if (s) s.href = smsLien(msgNuance());
    if (anime2 && !calme) {
      var r = $('.reflet', m);
      r.animate([{ transform: 'translate3d(-80%,0,0) skewX(-16deg)' }, { transform: 'translate3d(180%,0,0) skewX(-16deg)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' });
      $('.n-meche', sc).animate([{ transform: 'translateY(-6%) scaleY(.9)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    majRdv();
  }
  function choisirNuance(i) { N.i = i; N.choisie = true; rendreNuance(true); }
  $$('.carte-n .m').forEach(function (b) { b.addEventListener('click', function () { choisirNuance(+b.getAttribute('data-nuance')); }); });
  $$('.carte-n').forEach(function (c) {
    c.addEventListener('keydown', function (ev) {
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].indexOf(ev.key) < 0) return;
      ev.preventDefault();
      var i = (N.i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : NUANCES.length - 1)) % NUANCES.length;
      choisirNuance(i); var b = $('.carte-n .m[data-nuance="' + i + '"]'); if (b) b.focus();
    });
  });
  function puces(sel, champ, cb) {
    $$(sel).forEach(function (b) { b.addEventListener('click', function () { $$(sel).forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); cb(b.getAttribute(champ)); }); });
  }
  puces('[data-depart]', 'data-depart', function (v) { N.depart = v; rendreNuance(false); });
  puces('[data-longueur]', 'data-longueur', function (v) { N.longueur = v; rendreNuance(false); });
  puces('[data-lumiere]', 'data-lumiere', function (v) { N.lumiere = v; rendreNuance(true); });
  $$('[data-garde-nuance]').forEach(function (a) { a.addEventListener('click', function () { N.choisie = true; majRdv(); }); });

  /* ===== la demande de rendez-vous ===== */
  var R = { qui: 'moi', quoi: [], long: '', quand: 'la semaine prochaine', moment: '' };
  function choisirPresta(k) { if (R.quoi.indexOf(k) < 0) R.quoi.push(k); $$('[data-champ="quoi"] .puce').forEach(function (b) { b.setAttribute('aria-pressed', R.quoi.indexOf(b.getAttribute('data-v')) >= 0); }); majRdv(); }
  $$('.rdv-f .puces').forEach(function (g) {
    var champ = g.getAttribute('data-champ'), multi = g.classList.contains('multi');
    $$('.puce', g).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (multi) { var i = R.quoi.indexOf(v); if (i < 0) R.quoi.push(v); else R.quoi.splice(i, 1); b.setAttribute('aria-pressed', i < 0); }
        else { $$('.puce', g).forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); R[champ] = v; }
        majRdv(true);
      });
    });
  });
  $$('.rdv-f input, .rdv-f textarea').forEach(function (x) { x.addEventListener('input', function () { majRdv(false); }); });
  function val(ch) { var x = $('.rdv-f [data-champ="' + ch + '"]'); return x ? x.value.trim() : ''; }
  function texteRdv() {
    var quoi = R.quoi.map(function (k) { return P[k].t.toLowerCase(); });
    var pour = { moi: '', homme: ' pour un homme', enfant: ' pour mon enfant' }[R.qui] || '';
    var s = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je souhaiterais ' + (domicile ? 'un passage à domicile' : 'un rendez-vous') + pour + (quoi.length ? ' : ' + quoi.join(', ') : '') + '.';
    if (N.choisie && aCouleur) s += ' Nuance souhaitée : ' + NUANCES[N.i].c + ' (' + NUANCES[N.i].n.toLowerCase() + '), repérée sur le nuancier de votre site.';
    if (R.long) s += ' Cheveux ' + R.long + '.';
    s += ' Plutôt ' + R.quand + (R.moment ? ', ' + R.moment : '') + '.';
    if (domicile && val('commune')) s += ' C’est à ' + val('commune') + '.';
    if (val('note')) s += ' ' + val('note');
    s += ' Merci !' + (val('prenom') ? ' ' + val('prenom') : '');
    return s;
  }
  var dernier = '';
  function majRdv(reflet) {
    var m = $('.msg'); if (!m) return;
    var s = texteRdv();
    m.textContent = s;
    var nb = $('.rdv-nuance');
    if (nb && N.choisie) { var x = NUANCES[N.i]; nb.innerHTML = '<img src="' + meche(x) + '" alt=""><span><b>' + x.c + '</b> ' + e(x.n) + '</span>' + aller('nuancier', 'lien', 'Changer'); }
    var sm = $('.r-sms'); if (sm) sm.href = smsLien(s);
    var ml = $('.r-mail'); if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent((domicile ? 'Demande de passage' : 'Demande de rendez-vous') + ' (site)') + '&body=' + encodeURIComponent(s);
    if (reflet && !calme && s !== dernier) { var r = $('.msg-miroir .reflet'); if (r && r.animate) r.animate([{ transform: 'translate3d(-80%,0,0) skewX(-16deg)' }, { transform: 'translate3d(200%,0,0) skewX(-16deg)' }], { duration: 800, easing: 'ease-out' }); }
    dernier = s;
  }

  /* ===== l'ouverture ===== */
  /* Le miroir : un aplat de la couleur de la couverture, percé d'un miroir en arche. Pendant le chargement, son cadre
     se dore d'un bout à l'autre ; quand tout est prêt, le reflet balaie la glace, la glace devient transparente
     (on voit la couverture à travers) et le miroir s'agrandit jusqu'à disparaître : on est dans le site. */
  function lancerMiroir() {
    var o = $('#ouv');
    if (!o) return;
    if (lenis) lenis.stop();
    var cv = $('.ouv-cv', o), cx = cv.getContext('2d'), nm = $('.ouv-nom', o);
    var W = innerWidth, Hh = innerHeight, r = Math.min(2, window.devicePixelRatio || 1), petit = W <= 760;
    cv.width = Math.round(W * r); cv.height = Math.round(Hh * r);
    var st = getComputedStyle(o);
    var C = { fond: st.getPropertyValue('--a').trim() || '#a9471f', or: st.getPropertyValue('--d').trim() || '#e3a845', glace: st.getPropertyValue('--c').trim() || '#f4e4d1', ombre: st.getPropertyValue('--b').trim() || '#2a120c' };
    var rgba = function (hex, al) { var h = hex.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + al + ')'; };
    // le miroir : une arche (demi-cercle sur un rectangle), centrée un peu au-dessus du milieu
    var aw = petit ? Math.min(W * 0.6, 300) : Math.min(W * 0.2, Hh * 0.42, 330), ah = Math.min(aw * 1.55, Hh * (petit ? 0.5 : 0.6));
    var acx = W / 2, acy = Hh * (petit ? 0.42 : 0.43);
    var ep = petit ? 8 : 10;
    nm.style.top = Math.round(acy + ah / 2 + (petit ? 26 : 30)) + 'px';
    function arche(s) {
      var w = aw * s, h = ah * s, x0 = acx - w / 2, y0 = acy - h / 2, rr = w / 2;
      cx.moveTo(x0, y0 + h); cx.lineTo(x0, y0 + rr); cx.arc(acx, y0 + rr, rr, Math.PI, 0); cx.lineTo(x0 + w, y0 + h); cx.closePath();
    }
    // le tracé du cadre, du pied gauche au pied droit en passant par le sommet (pour le dorer petit à petit)
    var lg = 2 * (ah - aw / 2) + Math.PI * aw / 2;
    function cadre(s) {
      var w = aw * s, h = ah * s, x0 = acx - w / 2, y0 = acy - h / 2, rr = w / 2;
      cx.moveTo(x0, y0 + h); cx.lineTo(x0, y0 + rr); cx.arc(acx, y0 + rr, rr, Math.PI, 0); cx.lineTo(x0 + w, y0 + h);
    }
    var eDeux = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var eSort = function (x) { return 1 - Math.pow(1 - x, 3); };
    var borne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    // l'échelle qui fait sortir l'arche de l'écran (ses coins compris)
    var sFin = 1.25 * Math.max(Math.hypot(W, Hh) / aw * 1.15, (Hh + acy) / (ah - aw / 2));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { o.classList.add('ouv-polices'); }); else o.classList.add('ouv-polices');
    lancerOuverture({
      el: o, duree: 1050, seuil: 0.3,
      images: $$('.page:not([hidden]) .couv img').slice(0, 2),
      rendu: function (a, b) {
        var g = eDeux(borne((b - 0.22) / 0.78)), s = Math.exp(Math.log(sFin) * g);
        cx.setTransform(r, 0, 0, r, 0, 0);
        cx.clearRect(0, 0, W, Hh);
        // l'aplat, percé du miroir
        cx.beginPath(); cx.rect(0, 0, W, Hh); arche(s); cx.fillStyle = C.fond; cx.fill('evenodd');
        // la glace : claire et ombrée pendant le chargement, elle devient transparente au passage du reflet et laisse voir le site
        var clair = borne((b - 0.12) / 0.3);
        cx.save(); cx.beginPath(); arche(s); cx.clip();
        if (clair < 1) {
          cx.globalAlpha = 1 - eSort(clair);
          cx.fillStyle = C.glace; cx.fillRect(0, 0, W, Hh);
          var gr = cx.createLinearGradient(acx - aw * s / 2, acy - ah * s / 2, acx + aw * s / 2, acy + ah * s / 2);
          gr.addColorStop(0, rgba(C.fond, 0)); gr.addColorStop(0.5, rgba(C.fond, 0.16)); gr.addColorStop(1, rgba(C.ombre, 0.42));
          cx.fillStyle = gr; cx.fillRect(0, 0, W, Hh);
          cx.globalAlpha = 1;
        }
        // le reflet : une bande de lumière en biais, lente pendant le chargement, vive à l'ouverture
        var pos = b > 0 ? -0.2 + 1.7 * eDeux(borne(b / 0.5)) : -0.75 + 0.55 * a, force = b > 0 ? 0.75 * (1 - borne((b - 0.4) / 0.2)) : 0.5;
        if (force > 0.005) {
          var bw = aw * s * 0.55, bx = acx - aw * s / 2 + pos * aw * s * 1.3;
          cx.translate(bx, acy); cx.transform(1, 0, -0.32, 1, 0, 0);
          var rg = cx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
          rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(0.42, 'rgba(255,255,255,' + force + ')'); rg.addColorStop(0.55, 'rgba(255,255,255,' + force * 0.25 + ')');
          rg.addColorStop(0.66, 'rgba(255,255,255,' + force * 0.6 + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)');
          cx.fillStyle = rg; cx.fillRect(-bw / 2, -Hh * 2, bw, Hh * 4);
          cx.setTransform(r, 0, 0, r, 0, 0);
        }
        cx.restore();
        // le cadre doré : la trace pâle, puis l'or qui la parcourt pendant le chargement
        cx.lineWidth = ep * (1 + (s - 1) * 0.35); cx.lineCap = 'butt'; cx.lineJoin = 'round';
        cx.beginPath(); cadre(s); cx.strokeStyle = 'rgba(0,0,0,.16)'; cx.setLineDash([]); cx.stroke();
        var p = a;
        if (p > 0.001) { cx.beginPath(); cadre(s); cx.strokeStyle = C.or; cx.setLineDash([lg * s * p, lg * s * 2]); cx.stroke(); cx.setLineDash([]); }
        // le nom, sous le miroir : il descend et s'efface quand le miroir grandit
        var sn = borne(b / 0.35);
        nm.style.transform = 'translate3d(0,' + (sn * sn * 40).toFixed(2) + 'px,0)';
        nm.style.opacity = (1 - sn).toFixed(3);
      },
      lance: lancerCouv,
      fin: function () { if (lenis) lenis.start(); }
    });
  }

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

  /* ===== démarrage ===== */
  var depart = (location.hash || '').replace('#', '');
  montrer(ids.indexOf(depart) >= 0 ? depart : 'accueil');
  rendreNuance(false);
  majRdv(false);
  lancerMiroir();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mesurer(); auDefilement(window.scrollY); });
  window.addEventListener('load', function () { mesurer(); auDefilement(window.scrollY); });
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(function () { mesurer(); auDefilement(window.scrollY); }, 150); });
  window.addEventListener('hashchange', function () { var id = location.hash.replace('#', ''); if (ids.indexOf(id) >= 0 && id !== courante) naviguer(id); });
  window.__miroir = { naviguer: naviguer, choisirNuance: choisirNuance };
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

/* 10/12 passe qualité : le nom et le métier tiennent dans l'en-tête du téléphone (plus de « ... ») */
(function () {
  function fit(el, min) {
    if (!el) return; el.style.fontSize = '';
    var f = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && f > min) { f -= .5; el.style.fontSize = f + 'px'; }
  }
  function ajuste() { fit(document.querySelector('.marque b'), 16); fit(document.querySelector('.marque small'), 9); }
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
