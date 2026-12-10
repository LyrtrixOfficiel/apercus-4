/* Famille « coiffure », DA « L'atelier noir » (02/12/2026, Kazura).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Un magazine de mode : photos de cheveux en noir et blanc, une seule couleur d'accent, typographie immense.
   Le mouvement suit le geste du coiffeur : une coupe franche à l'ouverture, des photos dévoilées par masques,
   une mèche (vraie photo en bandes) qui ondule au passage de la main, la couleur qui n'arrive qu'à la page du geste.
   Ne lit jamais prefers-reduced-motion : tout bouge toujours, sauf avec ?calme=1. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var tactile = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, '').replace(/^33/, '0'); }
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }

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
  var aVille = ville ? 'à ' + ville : '';
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  var insta = String(F.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '');
  var adresse = F.adresse || '';
  var horaires = Array.isArray(F.horaires) ? F.horaires : (F.horaires ? [F.horaires] : []);
  var communes = F.communes || [];
  var nous = domicile ? 'je' : 'nous';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var auj = new Date();
  var edition = MOIS[auj.getMonth()].charAt(0).toUpperCase() + MOIS[auj.getMonth()].slice(1) + ' ' + auj.getFullYear();

  /* les prestations : la fiche choisit les rubriques */
  var P = {
    femme: { t: 'Femme', titre: 'Coupe femme', p: 'Courte, mi-longue ou longue : la coupe se décide avec vous, selon votre visage, la matière de vos cheveux et le temps que vous voulez y passer le matin.',
      l: ['Coupe, shampoing et brushing, cheveux courts', 'Coupe, shampoing et brushing, cheveux mi-longs', 'Coupe, shampoing et brushing, cheveux longs', 'Brushing seul', 'Reprise de frange'] },
    homme: { t: 'Homme', titre: 'Coupe homme', p: 'Aux ciseaux, à la tondeuse ou les deux : un dégradé net, une nuque propre, une coupe qui repousse bien.',
      l: ['Coupe aux ciseaux', 'Coupe tondeuse et dégradé', 'Coupe et shampoing', 'Contours et nuque'] },
    enfant: { t: 'Enfant', titre: 'Coupe enfant', p: 'Une coupe rapide, dans le calme, pour les petits comme pour les ados.',
      l: ['Coupe enfant', 'Coupe junior'] },
    couleur: { t: 'Couleur', titre: 'Couleur', p: 'Couvrir les cheveux blancs, raviver une teinte, changer franchement : la couleur se choisit à la lumière du jour, sur vos cheveux.',
      l: ['Couleur racines', 'Couleur complète', 'Patine (gloss)'] },
    balayage: { t: 'Balayage', titre: 'Balayage', p: 'Des reflets peints à main levée, qui éclairent sans démarcation et repoussent en douceur.',
      l: ['Balayage', 'Ombré', 'Patine après éclaircissement'] },
    meches: { t: 'Mèches', titre: 'Mèches', p: 'Des mèches fines ou plus marquées, posées au papier, pour de la lumière là où vous la voulez.',
      l: ['Mèches, cheveux courts', 'Mèches, cheveux longs', 'Quelques mèches autour du visage'] },
    lissage: { t: 'Lissage', titre: 'Lissage et soin', p: 'Des cheveux disciplinés pour plusieurs semaines, et un soin qui nourrit la fibre en profondeur.',
      l: ['Lissage', 'Soin profond', 'Brushing lissé'] },
    chignon: { t: 'Chignon', titre: 'Chignon et mariage', p: 'Le chignon de la mariée, celui des invitées, une attache pour un soir : essayé avant, tenu toute la journée.',
      l: ['Chignon ou attache', 'Coiffure de mariée, avec essai', 'Coiffure d’invitée'] },
    barbe: { t: 'Barbe', titre: 'Barbe', p: 'Taillée à la tondeuse et aux ciseaux, avec des contours nets au rasoir.',
      l: ['Taille de barbe', 'Contours au rasoir', 'Coupe et barbe'] }
  };
  var ORDRE_P = ['femme', 'homme', 'enfant', 'couleur', 'balayage', 'meches', 'lissage', 'chignon', 'barbe'];
  var presta = (F.prestations || []).filter(function (k) { return P[k]; });
  if (!presta.length) presta = barbier ? ['homme', 'barbe', 'enfant'] : domicile ? ['femme', 'homme', 'enfant', 'couleur'] : ['femme', 'homme', 'enfant', 'couleur', 'balayage'];
  presta = ORDRE_P.filter(function (k) { return presta.indexOf(k) >= 0; });
  var aCouleur = presta.some(function (k) { return k === 'couleur' || k === 'balayage' || k === 'meches'; });
  var aMariage = presta.indexOf('chignon') >= 0;
  var aBarbe = presta.indexOf('barbe') >= 0;

  /* les photos : celles du prospect d'abord, dans cet ordre d'emplacements */
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var ORDRE_VOS = ['couv', 'sal1', 'edito', 'couv2', 'g-coupe', 'couv3', 'tz', 'dom1'];
  var AUX_VOS = {};
  ORDRE_VOS.forEach(function (slot, i) { if (VOS[i]) AUX_VOS[slot] = VOS[i]; });
  function src(slot, petit) {
    if (AUX_VOS[slot]) return AUX_VOS[slot].f;
    var k = PH[slot] || 'meche-01';
    return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp';
  }
  function img(slot, tailles, alt, vite) {
    if (AUX_VOS[slot]) return '<img src="' + AUX_VOS[slot].f + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
    var k = PH[slot] || 'meche-01';
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '50vw') + '" alt="' + e(alt || '') + '"' + (vite ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  /* une photo qui se dévoile par masque : m = g (de la gauche), b (du bas), d (en diagonale), h (du haut) */
  function photo(slot, cls, tailles, alt, m, vite) {
    return '<figure class="ph masque m-' + (m || 'b') + ' ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '">' + img(slot, tailles, alt, vite) + '</figure>';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil', 'La couverture'], ['carte', 'La carte', 'Les prestations'], ['geste', 'Le geste', 'Le savoir-faire']];
  if (aMariage) PAGES.push(['mariage', 'Le jour J', 'Mariages et chignons']);
  PAGES.push(domicile ? ['salon', 'À domicile', 'Où et comment'] : ['salon', 'Le salon', 'Adresse et horaires']);
  PAGES.push(['rendez-vous', 'Rendez-vous', 'Votre demande']);
  var ids = PAGES.map(function (p) { return p[0]; });
  function num(id) { var i = ids.indexOf(id) + 1; return (i < 10 ? '0' : '') + i; }

  function titre(h, cls, niv) { niv = niv || 2; return '<h' + niv + ' class="t ' + (cls || '') + '">' + h + '</h' + niv + '>'; }
  function lab(t, cls) { return '<p class="lab rv ' + (cls || '') + '">' + t + '</p>'; }
  function bt(t, page, cls, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-page-lien="' + page + '"' + (extra || '') + '>' + t + '</a>'; }
  var telLien = tel ? '<a class="bt ligne" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '';
  var CTA = domicile ? 'Demander un passage' : 'Prendre rendez-vous';

  /* les lignes de couverture du numéro */
  var accroche = F.accroche || (domicile
    ? 'Coupe, couleur, coiffage : le salon vient chez vous, avec tout le matériel, pour vous ou pour toute la famille.'
    : barbier
      ? 'Coupe, dégradé, barbe taillée net : le geste précis, dans un fauteuil où l’on prend le temps.'
      : 'Coupe, couleur, coiffage : on regarde vos cheveux avant d’y toucher, et vous repartez avec une coupe qui tient.');

  var nomLignes = (function () {
    var m = nom.split(/\s+/);
    if (nom.length < 13 || m.length < 2 || (/disp-b/.test(H.className) && window.innerWidth > 760 && nom.length < 34)) return [nom];
    var best = 1, ecart = 1e9;
    for (var i = 1; i < m.length; i++) { var a = m.slice(0, i).join(' ').length, b = m.slice(i).join(' ').length, d = Math.abs(a - b); if (d < ecart) { ecart = d; best = i; } }
    return [m.slice(0, best).join(' '), m.slice(best).join(' ')];
  })();
  var nomH = '<span class="nom-l">' + nomLignes.map(function (l) { return '<span class="nl"><span class="nli">' + e(l) + '</span></span>'; }).join('') + '</span>';

  var metierClair = '<p class="metier-clair"><b>' + e(metier) + '</b>' + (ville ? ' <span>' + e(aVille) + '</span>' : '') + '</p>';
  var numero = '<p class="numero"><span>N° 01</span><span>' + edition + '</span>' + (F.creation ? '<span>Depuis ' + e(F.creation) + '</span>' : '') + '</p>';

  var lignesCouv = '<ul class="couv-l">' +
    '<li><a href="#carte" data-page-lien="carte"><b>La carte</b> ' + presta.slice(0, 4).map(function (k) { return P[k].t.toLowerCase(); }).join(', ') + (presta.length > 4 ? '…' : '') + '</a></li>' +
    '<li><a href="#geste" data-page-lien="geste"><b>Le geste</b> pourquoi tout commence par un regard</a></li>' +
    (aMariage ? '<li><a href="#mariage" data-page-lien="mariage"><b>Le jour J</b> le chignon, essayé avant</a></li>' : '') +
    '<li><a href="#rendez-vous" data-page-lien="rendez-vous"><b>Rendez-vous</b> composé en quatre choix</a></li></ul>';

  var disp = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
  var heros;
  var boutons = '<div class="bts rv">' + bt(CTA, 'rendez-vous', 'plein') + telLien + '</div>';
  if (disp === 'b') {
    heros = '<section class="heros h-b dom" aria-label="Couverture">' +
      '<div class="hb-haut">' + numero + metierClair + '</div>' +
      '<h1 class="nom ajuste">' + nomH + '</h1>' +
      '<div class="hb-bas"><div class="hb-txt"><p class="accroche rv">' + e(accroche) + '</p>' + boutons + lignesCouv + '</div>' +
      '<div class="hb-mos">' + photo('couv', 'hm1', '(max-width: 760px) 60vw, 22vw', '', 'b', true) + photo('couv2', 'hm2', '(max-width: 760px) 40vw, 18vw', '', 'h', true) + photo('couv3', 'hm3', '(max-width: 760px) 50vw, 22vw', '', 'g', true) + '</div></div>' +
      '</section>';
  } else if (disp === 'c') {
    heros = '<section class="heros h-c dom" aria-label="Couverture">' +
      '<div class="hc-txt">' + numero + metierClair + '<h1 class="nom ajuste">' + nomH + '</h1><p class="accroche rv">' + e(accroche) + '</p>' + boutons + '</div>' +
      '<div class="hc-meche">' + mecheHtml('meche', 'grand') + '<p class="meche-aide">' + (tactile ? 'Passez le doigt sur la photo' : 'Passez la souris dans les cheveux') + '</p></div>' +
      '</section>';
  } else {
    heros = '<section class="heros h-a dom" aria-label="Couverture">' +
      '<div class="ha-txt">' + numero + metierClair + '<h1 class="nom ajuste">' + nomH + '</h1><p class="accroche rv">' + e(accroche) + '</p>' + boutons + '</div>' +
      '<div class="ha-ph">' + photo('couv', 'ha-1', '(max-width: 760px) 100vw, 44vw', '', 'd', true) + '<div class="ha-cote">' + lignesCouv + '</div></div>' +
      '</section>';
  }

  /* la mèche : une vraie photo coupée en bandes horizontales qui ondulent */
  function mecheHtml(slot, cls) {
    var n = window.innerWidth < 760 ? 22 : 34;
    var s = '';
    for (var i = 0; i < n; i++) s += '<span class="bd" style="top:' + (i * 100 / n).toFixed(4) + '%;height:' + (100 / n + 0.35).toFixed(4) + '%"><img src="' + src(slot, window.innerWidth < 760) + '" alt="" style="top:-' + (i * 100).toFixed(2) + '%;height:' + (n * 100) + '%"></span>';
    return '<div class="meche ' + (cls || '') + '" data-n="' + n + '" role="img" aria-label="Photo de cheveux longs qui ondulent au passage de la main">' + s + '</div>';
  }

  /* l'édito */
  var edito = F.description
    ? '<blockquote class="edito-q rv"><p>« ' + e(F.description) + ' »</p><footer>' + e(prenom || nom) + '</footer></blockquote>'
    : (domicile
      ? '<div class="edito-q rv"><p class="edito-t">Le salon, c’est chez vous.</p><p>Pas de trajet, pas d’attente, personne à faire garder. J’arrive avec tout ce qu’il faut, je m’installe près d’une fenêtre, et je repars en laissant la pièce comme je l’ai trouvée. Pour vous, pour toute la famille le même jour, et pour celles et ceux qui ne se déplacent plus facilement.</p></div>'
      : barbier
        ? '<div class="edito-q rv"><p class="edito-t">Net, précis, sans chichis.</p><p>Un dégradé se joue au millimètre, une barbe se dessine avant de se tailler. On regarde la forme de votre tête, la pousse, les épis, et on vous dit franchement ce qui vous ira. Vous ressortez propre, et ça tient jusqu’à la prochaine fois.</p></div>'
        : '<div class="edito-q rv"><p class="edito-t">Une coupe, ça commence par une conversation.</p><p>Avant les ciseaux, il y a vos habitudes : le temps que vous passez le matin, vos épis, ce que vous aimez et ce que vous ne voulez plus. Nous regardons la matière et le mouvement de vos cheveux, puis nous proposons. Vous repartez avec une coupe qui tient sans effort, et les gestes pour la refaire chez vous.</p></div>');

  var sommaire = '<section class="som dom" id="sommaire"><div class="som-tete">' + lab('Au sommaire de ce numéro') + titre('La carte du ' + (domicile ? 'passage' : barbier ? 'fauteuil' : 'salon') + ', <em>en ' + presta.length + ' prestations.</em>') + '</div>' +
    '<div class="som-g"><ol class="som-l">' + presta.map(function (k, i) {
      return '<li><a href="#carte" data-page-lien="carte" data-cible="c-' + k + '" data-i="' + i + '"><span class="som-n">' + num('carte') + '.' + (i + 1) + '</span><span class="som-t">' + P[k].t + '</span><span class="som-p">' + P[k].p.split(':')[0].split(',')[0] + '</span></a></li>';
    }).join('') + '</ol>' +
    '<div class="som-ph" aria-hidden="true">' + presta.map(function (k, i) { return '<figure class="sp' + (i === 0 ? ' on' : '') + '">' + img('p-' + k, '(max-width: 900px) 1px, 34vw', '') + '</figure>'; }).join('') + '</div></div></section>';

  var pratique = '<section class="prat acc" id="pratique"><div class="prat-g">' +
    '<div class="prat-b"><p class="lab">' + (domicile ? 'Où je me déplace' : 'L’adresse') + '</p><p class="prat-v">' +
    (domicile ? (communes.length ? e([ville].concat(communes).join(', ')) : e(ville) + ' et alentours') : (adresse ? e(adresse) : ici('Ici, votre adresse')) + (ville ? '<br>' + e(ville) : '')) + '</p></div>' +
    '<div class="prat-b"><p class="lab">Les horaires</p><div class="prat-v">' + (horaires.length ? horaires.map(function (h) { return '<p>' + e(h) + '</p>'; }).join('') : '<p>' + ici('Ici, vos horaires') + '</p>') + '</div></div>' +
    '<div class="prat-b"><p class="lab">Joindre ' + (domicile ? (femme ? 'votre coiffeuse' : 'votre coiffeur') : 'le salon') + '</p><p class="prat-v">' + (tel ? '<a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : ici('Ici, votre numéro')) + (mail ? '<br><a class="petit" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</p></div>' +
    '<div class="prat-b"><p class="lab">Instagram</p><p class="prat-v">' + (insta ? '<a href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">@' + e(insta) + '</a>' : ici('Ici, votre compte')) + '</p></div>' +
    '</div></section>';

  var mecheSection = disp === 'c' ? '' :
    '<section class="ms inv" aria-label="La mèche"><div class="ms-g">' +
    '<div class="ms-txt">' + lab('Le mouvement') + titre(tactile ? 'Passez le doigt <em>sur la mèche.</em>' : 'Passez la main <em>dans les cheveux.</em>') +
    '<p class="rv">Une coupe réussie se voit au mouvement : les cheveux tombent juste, reviennent en place et bougent avec vous. C’est ce qu’on regarde en dernier, avant que vous vous leviez du fauteuil.</p></div>' +
    '<div class="ms-ph">' + mecheHtml('meche', '') + '</div></div></section>';

  var rdvTeaser = '<section class="teaser dom"><div class="tz-g">' + photo('tz', 'tz-ph', '(max-width: 760px) 100vw, 40vw', '', 'g') +
    '<div class="tz-txt">' + lab(num('rendez-vous') + ', rendez-vous') + titre('Votre prochaine coupe <em>se décide en quatre choix.</em>') +
    '<p class="rv">La prestation, la longueur de vos cheveux, le jour et le moment qui vous arrangent. Le message part de votre téléphone, ' + (domicile ? 'je vous réponds' : 'le salon vous répond') + ' pour fixer l’heure.</p>' +
    '<div class="bts rv">' + bt('Composer ma demande', 'rendez-vous', 'plein') + '</div></div></div></section>';

  var ACCUEIL = heros +
    '<section class="edito inv"><div class="ed-g">' + photo('edito', 'ed-ph', '(max-width: 760px) 100vw, 30vw', '', 'h') +
    '<div class="ed-txt">' + lab('L’édito') + edito + '</div><p class="ed-geant" aria-hidden="true">' + (barbier ? 'Net.' : domicile ? 'Chez vous.' : 'Le regard.') + '</p></div></section>' +
    mecheSection + sommaire + pratique + rdvTeaser;

  /* ---------------- la carte ---------------- */
  var CARTE = '<section class="p-tete dom"><div class="pt-g">' + lab('N° ' + num('carte') + ', les prestations') + titre('Sur mesure', 'geant', 1) +
    '<p class="pt-intro rv">' + (domicile ? 'Tout ce que je fais chez vous.' : 'Tout ce que le salon propose.') + ' Les tarifs dépendent de la longueur et de l’épaisseur des cheveux : ils s’afficheront ici, ligne par ligne.</p></div>' +
    '<nav class="ct-nav rv" aria-label="Les rubriques">' + presta.map(function (k) { return '<a href="#carte" data-cible="c-' + k + '">' + P[k].t + '</a>'; }).join('') + '</nav></section>' +
    '<section class="ct dom"><div class="ct-g"><div class="ct-l">' + presta.map(function (k, i) {
      return '<article class="ct-r" id="c-' + k + '" data-i="' + i + '"><header class="ct-h"><h2 class="ct-t">' + P[k].t + '</h2><p class="ct-n">' + num('carte') + '.' + (i + 1) + '</p></header>' +
        photo('p-' + k, 'ct-ph-m', '100vw', '', 'g') +
        '<p class="ct-p">' + P[k].p + '</p><dl class="ct-lignes">' + P[k].l.map(function (l, j) { return '<div><dt>' + l + '</dt><dd>' + (j === 0 ? ici('Ici, vos tarifs') : '<i class="vide" aria-label="tarif à venir"></i>') + '</dd></div>'; }).join('') + '</dl>' +
        '<a class="ct-go" href="#rendez-vous" data-page-lien="rendez-vous" data-presta="' + k + '">Demander ' + (k === 'chignon' ? 'un essai' : 'un rendez-vous') + '</a></article>';
    }).join('') + '</div>' +
    '<div class="ct-cadre" aria-hidden="true"><div class="ct-stick">' + presta.map(function (k, i) { return '<figure class="cf' + (i === 0 ? ' on' : '') + '" data-i="' + i + '">' + img('p-' + k, '(max-width: 900px) 1px, 38vw', '') + '<figcaption>' + P[k].titre + '</figcaption></figure>'; }).join('') + '</div></div></div></section>' +
    '<section class="ct-bas inv"><div class="cb-g"><p class="cb-t rv">' + ici('Ici, vos conditions') + ' : forfaits, tarifs étudiants, carte de fidélité, cartes cadeaux.</p>' + bt(CTA, 'rendez-vous', 'plein') + '</div></section>';

  /* ---------------- le geste ---------------- */
  var GESTES = [
    { v: 'Regarder', t: 'Le diagnostic', ph: 'g-diag', p: 'Avant de couper, on regarde : la nature du cheveu, son épaisseur, ses épis, la façon dont il tombe quand il sèche seul. On vous demande comment vous vous coiffez le matin et combien de temps vous voulez y passer. Une coupe réussie part de là.', c: 'Venez avec vos cheveux de tous les jours : c’est la meilleure information.' },
    { v: 'Couper', t: 'La coupe', ph: 'g-coupe', p: 'Les cheveux sont travaillés par sections, aux ciseaux, au rasoir ou à la tondeuse selon l’effet voulu : une ligne nette pour un carré, de la légèreté pour des boucles, un dégradé progressif pour une nuque dégagée. On vérifie à sec, parce que c’est comme ça que vous les porterez.', c: 'Pour garder la forme, une coupe toutes les six à huit semaines sur cheveux courts, un peu plus sur cheveux longs.' }
  ];
  if (aCouleur) GESTES.push({ v: 'Colorer', t: 'La couleur', ph: 'g-couleur', coul: true, p: 'La couleur se choisit sur vos cheveux, à la lumière du jour, en tenant compte de votre teint et de votre base. Racines, couleur complète, balayage ou mèches : on vous dit franchement ce qui est possible en une séance, et ce qui demandera deux étapes.', c: 'Un test de tolérance 48 heures avant une première coloration est recommandé.' });
  if (aBarbe) GESTES.push({ v: 'Tailler', t: 'La barbe', ph: 'g-barbe', p: 'Une barbe se taille comme une coupe : on dessine la ligne des joues et du cou, on égalise à la tondeuse, puis on finit aux ciseaux et au rasoir pour des contours nets.', c: 'Entre deux passages, un peigne et quelques gouttes d’huile suffisent.' });
  GESTES.push({ v: 'Coiffer', t: 'Le coiffage', ph: 'g-coiffage', p: 'Brushing, ondulations, cheveux lissés ou laissés au naturel : on finit toujours par le coiffage, et on vous montre les gestes pour le refaire chez vous, avec ce que vous avez déjà dans la salle de bain.', c: 'Demandez quel produit utiliser, et surtout quelle quantité : c’est souvent là que tout se joue.' });

  var GESTE = '<section class="p-tete g-tete inv"><div class="pt-g">' + lab('N° ' + num('geste') + ', le savoir-faire') + titre('Au fauteuil', 'geant', 1) +
    '<p class="pt-intro rv">' + GESTES.map(function (g, i) { return i ? g.v.toLowerCase() : g.v; }).join(', ').replace(/, ([^,]*)$/, ' et $1') + '. ' + (domicile ? 'Le même métier qu’au salon, chez vous.' : 'Ce qui se passe dans le fauteuil, sans le jargon.') + '</p></div></section>' +
    GESTES.map(function (g, i) {
      var coul = g.coul ? '<figure class="ph g-ph coul-ph masque m-g"><img class="nb" src="' + src(g.ph, window.innerWidth < 760) + '" alt="" loading="lazy" decoding="async"><img class="cl" src="' + src(g.ph, window.innerWidth < 760) + '" alt="Coloration en cours" loading="lazy" decoding="async"><figcaption>Sur ce site, la couleur n’arrive qu’ici.</figcaption></figure>' : photo(g.ph, 'g-ph', '(max-width: 760px) 100vw, 46vw', '', i % 2 ? 'g' : 'd');
      return '<section class="gs ' + (i % 2 ? 'inv gs-droite' : 'dom gs-gauche') + (g.coul ? ' gs-coul' : '') + '"><div class="gs-g">' +
        '<p class="gs-v" aria-hidden="true">' + g.v + '</p>' + coul +
        '<div class="gs-txt"><p class="lab rv">' + (i + 1) + ' sur ' + GESTES.length + '</p>' + titre(g.t) + '<p class="rv">' + g.p + '</p><p class="gs-c rv"><b>Le conseil</b> ' + g.c + '</p></div></div></section>';
    }).join('') +
    '<section class="ct-bas acc"><div class="cb-g"><p class="cb-t rv">Une question avant de vous lancer ? Posez-la dans votre demande.</p>' + bt(CTA, 'rendez-vous', 'noir') + '</div></section>';

  /* ---------------- le jour J ---------------- */
  var MARIAGE = !aMariage ? '' :
    '<section class="mj-tete dom"><div class="mj-g">' + photo('mar1', 'mj-ph', '(max-width: 760px) 100vw, 50vw', '', 'h', false) +
    '<div class="mj-txt">' + lab('N° ' + num('mariage') + ', mariages et chignons') + titre('Le grand jour', 'geant', 1) +
    '<p class="pt-intro rv">Chignons, attaches, coiffures de mariée et d’invitées. Essayés avant, tenus jusqu’à la dernière danse.</p></div></div></section>' +
    '<section class="mj-trio inv"><div class="mt-g">' +
    [['L’essai', 'mar2', 'Quelques semaines avant, on essaie la coiffure ensemble, avec vos accessoires et une photo de la robe. On teste deux versions s’il le faut, et on note tout pour le jour J.'],
      ['Le matin', 'mar3', domicile ? 'Le matin du mariage, je viens là où vous vous préparez, avec tout le matériel. Les invitées passent d’abord, la mariée en dernier, pour que tout tienne jusqu’au soir.' : 'Le matin du mariage, au salon ou sur le lieu des préparatifs : on en parle à l’essai. Les invitées passent d’abord, la mariée en dernier, pour que tout tienne jusqu’au soir.'],
      ['Les invitées', 'mar4', 'Mère, témoins, demoiselles d’honneur : on organise le passage de chacune pour que personne ne soit pressé, et que les photos du matin soient belles aussi.']].map(function (b, i) {
      return '<article class="mt-b mt-' + i + '">' + photo(b[1], 'mt-ph', '(max-width: 760px) 100vw, 30vw', '', ['b', 'h', 'g'][i]) + '<h2 class="mt-t rv">' + b[0] + '</h2><p class="rv">' + b[2] + '</p></article>';
    }).join('') + '</div></section>' +
    '<section class="mj-liste dom"><div class="ml-g">' + titre('Dans votre sac <em>pour l’essai.</em>') + '<ul class="ml-l">' +
    ['Deux ou trois photos de coiffures qui vous plaisent', 'Vos accessoires : peigne, fleurs, voile, épingles', 'Une photo de la robe, de dos surtout', 'Des cheveux lavés la veille, sauf avis contraire'].map(function (t, i) { return '<li class="rv"><span></span>' + t + '</li>'; }).join('') + '</ul>' +
    photo('mar5', 'ml-ph', '(max-width: 760px) 100vw, 30vw', '', 'd') + '</div></section>' +
    '<section class="ct-bas acc"><div class="cb-g"><p class="cb-t rv">Les dates de mariage partent vite au printemps et en été.</p>' + bt('Demander un essai', 'rendez-vous', 'noir', ' data-presta="chignon"') + '</div></section>';

  /* ---------------- le salon, ou à domicile ---------------- */
  var semaine = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  var horairesBloc = horaires.length
    ? '<ul class="hor-l">' + horaires.map(function (h) { var m = String(h).split(/\s*:\s+/); return '<li class="rv"><b>' + e(m[0]) + '</b><span>' + e(m.slice(1).join(' : ')) + '</span></li>'; }).join('') + '</ul>'
    : '<div class="sem">' + semaine.map(function (j) { return '<div class="sem-j rv"><b>' + j + '</b><i></i></div>'; }).join('') + '</div><p class="sem-n rv">' + ici('Ici, vos horaires') + ', jour par jour.</p>';
  var gal = VOS.length ? '<section class="gal-s dom"><div class="gal-tete">' + lab((domicile ? 'Mes' : 'Nos') + ' photos') + titre(domicile ? 'Mes coupes, <em>en images.</em>' : 'Le salon, <em>en images.</em>') + '</div>' +
    '<div class="gal g' + Math.min(VOS.length, 9) + '">' + VOS.slice(0, 12).map(function (v, i) {
      return '<figure class="ph masque m-' + ['b', 'g', 'h', 'd'][i % 4] + ' vos" style="aspect-ratio:' + v.l + ' / ' + v.h + '"><img src="' + v.f + '" alt="" loading="lazy" decoding="async"></figure>';
    }).join('') + '</div></section>' : '';
  var instaBloc = '<section class="ig acc"><div class="ig-g"><p class="lab rv">Instagram</p>' + (insta
    ? '<a class="ig-h" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener"><span class="ig-a">@</span>' + e(insta) + '</a><p class="rv">Les dernières coupes, les couleurs de la semaine, les coulisses : tout est sur le compte ' + (domicile ? '' : 'du salon') + '.</p>'
    : '<p class="ig-h">' + ici('@votre.compte') + '</p><p class="rv">Si vous avez un compte Instagram, il s’affichera ici, en grand, avec un lien direct.</p>') + '</div></section>';

  var SALON = domicile
    ? '<section class="p-tete dom"><div class="pt-g">' + lab('N° ' + num('salon') + ', où et comment') + titre('Chez vous', 'geant', 1) +
      '<p class="pt-intro rv">' + (communes.length ? 'À ' + e(ville) + ' et à ' + e(communes.slice(0, 6).join(', ').replace(/, ([^,]*)$/, ' et $1')) + '.' : 'À ' + e(ville) + ' et dans les communes autour.') + ' Le même travail qu’au salon, sans bouger de chez vous.</p></div></section>' +
      '<section class="dm inv"><div class="dm-g">' + photo('dom1', 'dm-ph', '(max-width: 760px) 100vw, 44vw', '', 'g') +
      '<div class="dm-txt">' + titre('J’apporte <em>tout le salon.</em>') + '<ul class="dm-l">' +
      ['Ciseaux, peignes et tondeuse', 'Sèche-cheveux et brosses', 'Cape, serviettes et protection pour le sol', 'Les couleurs et les soins'].map(function (t) { return '<li class="rv">' + t + '</li>'; }).join('') + '</ul></div></div></section>' +
      '<section class="dm dom dm-2"><div class="dm-g">' +
      '<div class="dm-txt">' + titre('Il me faut <em>presque rien.</em>') + '<ul class="dm-l">' +
      ['Une chaise, près d’une fenêtre si possible', 'Une prise électrique', 'Un point d’eau pas trop loin, pour une couleur'].map(function (t) { return '<li class="rv">' + t + '</li>'; }).join('') + '</ul>' +
      '<p class="rv">Pour vous seule, pour toute la famille le même jour, pour une personne âgée ou alitée, pour une mariée et ses invitées.</p></div>' + photo('dom2', 'dm-ph', '(max-width: 760px) 100vw, 44vw', '', 'd') + '</div></section>' +
      '<section class="hor inv"><div class="hor-g">' + titre('Mes jours <em>de passage.</em>') + horairesBloc + '</div></section>' + gal + instaBloc
    : '<section class="sl-tete dom"><div class="sl-g"><div class="sl-txt">' + lab('N° ' + num('salon') + ', adresse et horaires') + titre('L’adresse', 'geant', 1) +
      '<p class="sl-adr rv">' + (adresse ? e(adresse) : ici('Ici, votre adresse')) + '<br><b>' + e(ville) + '</b></p>' +
      '<div class="bts rv">' + (adresse ? '<a class="bt ligne" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(adresse + ' ' + ville) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a>' : '') + telLien + '</div></div>' +
      photo('sal1', 'sl-ph', '(max-width: 760px) 100vw, 50vw', '', 'd', false) + '</div></section>' +
      '<section class="hor inv"><div class="hor-g">' + titre('Les horaires <em>du salon.</em>') + horairesBloc + '</div></section>' +
      '<section class="amb dom"><div class="amb-g">' + titre('Un fauteuil, un miroir, <em>et le temps qu’il faut.</em>') +
      photo('sal2', 'amb-1', '(max-width: 760px) 100vw, 40vw', '', 'b') + photo('sal3', 'amb-2', '(max-width: 760px) 100vw, 26vw', '', 'h') + photo('sal4', 'amb-3', '(max-width: 760px) 100vw, 26vw', '', 'g') +
      '<p class="amb-p rv">' + ici('Ici, l’ambiance du salon') + ' : la musique, le café, le bac où l’on ferme les yeux. Quelques mots à vous, et vos propres photos.</p></div></section>' + gal + instaBloc;

  /* ---------------- rendez-vous ---------------- */
  var LONGUEURS = [['courts', 'Courts', 0.26], ['mi-longs', 'Mi-longs', 0.47], ['longs', 'Longs', 0.68], ['tres-longs', 'Très longs', 0.9]];
  var MOMENTS = ['Le matin', 'Le midi', 'L’après-midi', 'En fin de journée'];
  var jours = [];
  for (var d = 1; jours.length < 12 && d < 30; d++) {
    var dt = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + d);
    if (dt.getDay() === 0 && !domicile) continue;
    jours.push(dt);
  }
  var RDV = '<section class="rv-tete dom"><div class="pt-g">' + lab('N° ' + num('rendez-vous') + ', votre demande') + titre('Votre heure', 'geant', 1) +
    '<p class="pt-intro rv">Quatre choix, et le message part de votre téléphone. ' + (domicile ? 'Je vous réponds' : 'Le salon vous répond') + ' pour fixer l’heure exacte.</p></div></section>' +
    '<section class="rdv inv"><div class="rdv-g"><form class="rdv-f" id="rdv" novalidate onsubmit="return false">' +
    '<fieldset class="q"><legend>La prestation <small>une ou plusieurs</small></legend><div class="puces">' + presta.map(function (k) { return '<button type="button" class="pu" data-presta="' + k + '" aria-pressed="false">' + P[k].titre + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q q-long"><legend>La longueur de vos cheveux <small>faites glisser le trait</small></legend>' +
    '<div class="lg"><div class="lg-ph" id="lg-ph"><img src="' + src('rdv', window.innerWidth < 760) + '" alt="" loading="lazy" decoding="async"><div class="lg-sous" id="lg-sous"></div><div class="lg-trait" id="lg-trait"><span id="lg-nom">Mi-longs</span></div></div>' +
    '<div class="lg-c"><input type="range" id="lg-in" min="0" max="3" step="1" value="1" aria-label="Longueur des cheveux" aria-valuetext="Mi-longs">' +
    '<div class="lg-n">' + LONGUEURS.map(function (l, i) { return '<button type="button" data-l="' + i + '">' + l[1] + '</button>'; }).join('') + '</div>' +
    '<p class="lg-aide">La longueur change le temps et le prix d’une couleur ou d’un brushing : c’est pour ça qu’on la demande.</p></div></div></fieldset>' +
    '<fieldset class="q"><legend>Le jour souhaité</legend><div class="jours">' + jours.map(function (j, i) {
      return '<button type="button" class="jr" data-j="' + i + '" aria-pressed="false"><small>' + JOURS[j.getDay()].slice(0, 3) + '</small><b>' + j.getDate() + '</b><small>' + MOIS_C[j.getMonth()] + '</small></button>';
    }).join('') + '<button type="button" class="jr jr-l" data-j="-1" aria-pressed="true"><b>Peu importe</b></button></div></fieldset>' +
    '<fieldset class="q"><legend>Le moment de la journée</legend><div class="puces">' + MOMENTS.map(function (m, i) { return '<button type="button" class="pu pm" data-m="' + i + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q q-vous"><legend>Vous</legend><label class="ch"><span>Votre prénom</span><input type="text" id="rdv-prenom" autocomplete="given-name"></label>' +
    '<label class="ch"><span>Un mot, une photo à montrer, une question</span><textarea id="rdv-mot" rows="3"></textarea></label></fieldset></form>' +
    '<aside class="ticket" aria-live="polite"><div class="tk"><p class="tk-tete"><b>' + e(nom) + '</b><span>Demande de rendez-vous</span></p>' +
    '<p class="tk-msg" id="tk-msg"></p><div class="tk-bts">' +
    (mobile ? '<a class="bt plein" id="tk-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt ' + (mobile ? 'ligne' : 'plein') + '" id="tk-mail" href="#">Envoyer par e-mail</a>' : '') +
    (!mobile && !mail && fixe ? '<a class="bt plein" href="tel:' + telUrl(fixe) + '">Appeler le ' + telFr(fixe) + '</a>' : '') + '</div>' +
    '<p class="tk-n">Rien ne part tout seul : le message s’ouvre dans votre téléphone, vous le relisez, vous l’envoyez.</p></div></aside></div></section>' +
    '<section class="faq dom"><div class="faq-g">' + titre('Les questions <em>qu’on nous pose.</em>') + '<div class="faq-l">' +
    [['Dois-je venir les cheveux lavés ?', domicile ? 'Pas besoin pour une coupe : je les humidifie sur place. Pour un chignon, je vous dirai s’il vaut mieux les laver la veille.' : 'Venez comme vous êtes : le shampoing fait partie du rendez-vous. Pour un chignon, on vous dira à la réservation s’il vaut mieux les laver la veille.'],
      ['Je veux changer de tête. Comment s’y prendre ?', 'Apportez deux ou trois photos de coupes qui vous plaisent, et une qui ne vous plaît pas : c’est souvent la plus utile. On en parle avant de couper, et on avance par étapes si vous hésitez.'],
      aCouleur ? ['Combien de temps dure une couleur ?', 'Cela dépend de la longueur, de la technique et de votre couleur de départ : un balayage prend plus de temps qu’une couleur racines. Le temps exact vous est donné au moment de réserver.'] : ['Combien de temps dure une coupe ?', 'Cela dépend de la coupe et de la longueur : le temps exact vous est donné au moment de réserver.'],
      aCouleur ? ['Faut-il un test avant une coloration ?', 'Un test de tolérance, 48 heures avant, est recommandé pour une première coloration ou si vous avez déjà réagi à une teinture. Demandez-le en réservant.'] : ['Et pour les enfants ?', 'Prévenez en réservant : on prévoit un moment calme, et la coupe va vite.'],
      ['Et si je dois annuler ?', 'Prévenez dès que possible, par message ou par téléphone : le créneau pourra servir à quelqu’un d’autre.']].map(function (q) {
      return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>';
    }).join('') + '</div></div></section>';

  var CONTENUS = { accueil: ACCUEIL, carte: CARTE, geste: GESTE, mariage: MARIAGE, salon: SALON, 'rendez-vous': RDV };

  /* ================= l'ouverture : le nom se remplit, puis la coupe ================= */
  var ouvActive = H.classList.contains('ouverture-active');
  var ouvLignes = nomLignes.map(function (l) { return '<span class="ouv-li">' + e(l) + '</span>'; }).join('');
  var ouvContenu = '<div class="ouv-c"><p class="ouv-n"><span class="ouv-fond">' + ouvLignes + '</span><span class="ouv-plein">' + ouvLignes + '</span></p><p class="ouv-l">' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</p></div>';
  var ouvHtml = ouvActive ? '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-m ouv-a">' + ouvContenu + '</div><div class="ouv-m ouv-b">' + ouvContenu + '</div><i class="ouv-trait"></i></div>' : '';

  var PLUS = domicile
    ? ['Le lookbook des coupes', 'Les mariages', 'Zones et frais de déplacement', 'Les cartes cadeaux', 'Les produits conseillés']
    : barbier
      ? ['Le lookbook des dégradés', 'Les produits barbe', 'L’équipe', 'Les cartes cadeaux', 'Le salon recrute']
      : ['Le lookbook des coupes', 'Les produits du salon', 'L’équipe', 'Les cartes cadeaux', 'Le salon recrute'];

  function insecables(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  document.body.innerHTML = insecables('<a class="evite" href="#contenu">Aller au contenu</a>' + ouvHtml +
    '<p class="prepare"><a href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil" data-page-lien="accueil"><b>' + e(nom) + '</b><small>' + e(metier) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<a class="bt plein petit" href="#rendez-vous" data-page-lien="rendez-vous">Rendez-vous</a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false"><span>Menu</span></button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-l">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '"><small>' + num(p[0]) + '</small><b>' + p[1] + '</b></a>'; }).join('') + '</div>' +
    '<div class="menu-bas">' + (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '') + '<button class="bt ligne" id="fermer-menu" type="button">Fermer</button></div></nav>' +
    '<div class="volet" id="volet" aria-hidden="true"><div class="volet-c"><p class="volet-n" id="volet-n"></p><p class="volet-t" id="volet-t"></p><p class="volet-s" id="volet-s"></p></div></div>' +
    '<main id="contenu" tabindex="-1">' + ids.map(function (id) { return '<div class="page" data-page="' + id + '">' + CONTENUS[id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied">' +
    '<div class="pied-g"><div class="pied-a"><p class="pied-nom">' + e(nom) + '</p><p class="pied-m">' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</p>' +
    (insta ? '<p class="pied-ig"><a href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">@' + e(insta) + '</a></p>' : '') + '</div>' +
    '<div class="pied-pages"><p class="lab">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-plus"><p class="lab">Votre site peut avoir autant de pages que vous voulez</p><ul>' + PLUS.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div></div>' +
    '<p class="pied-note">Maquette privée préparée pour ' + e(nom) + (ville ? ', ' + e(aVille) : '') + '. Rien n’est en ligne, rien n’est figé. Les passages soulignés (« Ici, … ») attendent vos mots, vos photos et vos tarifs.</p>' +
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
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && !c.classList.contains('ici')) couper(c);
        else if (c.nodeType === 1 && c.classList.contains('ici')) { var m = document.createElement('span'); m.className = 'mot'; var i = document.createElement('span'); i.className = 'mi'; i.style.transitionDelay = (n++ * 0.06) + 's'; c.parentNode.replaceChild(m, c); i.appendChild(c); m.appendChild(i); }
      });
    })(el);
    el.classList.add('rv');
  });

  /* le nom de la couverture : à la plus grande taille qui tient dans sa colonne */
  function ajuster() {
    $$('.ajuste').forEach(function (h) {
      var lignes = $$('.nli', h);
      h.style.fontSize = '100px';
      var w = h.clientWidth, max = 0;
      lignes.forEach(function (l) { max = Math.max(max, l.scrollWidth); });
      if (!max || !w) return;
      var vh = window.innerHeight, vw = window.innerWidth;
      var parLigne = h.closest('.h-b') ? (vw < 760 ? 0.1 : 0.32) : (vw < 760 ? 0.1 : (lignes.length > 1 ? 0.17 : 0.24));
      var plafond = vh * parLigne / parseFloat(getComputedStyle(h).getPropertyValue('--lh') || 0.9);
      var taille = Math.min(100 * w / max * 0.98, plafond);
      h.style.fontSize = Math.max(28, taille).toFixed(1) + 'px';
    });
  }

  /* les très grands mots ne débordent jamais de leur colonne : on réduit la taille s'il le faut */
  function contenir() {
    $$('.page.active .t.geant, .page.active .gs-v, .page.active .ed-geant, .page.active .ig-h').forEach(function (el) {
      el.style.fontSize = '';
      var w = el.clientWidth, s = el.scrollWidth;
      if (w && s > w + 1) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * w / s * 0.97).toFixed(1) + 'px';
    });
  }

  /* apparitions */
  var vigie = null, veille = null;
  if ('IntersectionObserver' in window) {
    vigie = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); if (x.isIntersecting && x.target._entre) x.target._entre(); }); }, { rootMargin: '120px 0px' });
  }
  function observer() {
    $$('.rv:not(.vu), .masque:not(.vu), .gs:not(.vu), .ct-r:not(.vu)').filter(function (el) { return !el.closest('.heros'); }).forEach(function (el) { if (vigie && !calme) vigie.observe(el); else el.classList.add('vu'); });
  }
  observer();
  function lancerHeros() { $$('.page.active .heros, .page.active .heros .rv, .page.active .heros .masque').forEach(function (el) { el.classList.add('vu'); }); }

  /* ---------------- la mèche : bandes de photo couplées comme des ressorts ---------------- */
  var meches = $$('.meche').map(function (m) {
    var bandes = $$('.bd img', m), n = bandes.length;
    var o = { el: m, b: bandes, x: new Float32Array(n), v: new Float32Array(n), vit: false, dernier: null, ecrit: new Array(n) };
    function boucle() {
      var energie = 0, x = o.x, v = o.v;
      for (var i = 0; i < n; i++) {
        var g = i > 0 ? x[i - 1] : x[i], d = i < n - 1 ? x[i + 1] : x[i];
        v[i] += -0.018 * x[i] + 0.22 * (g + d - 2 * x[i]);
        v[i] *= 0.955;
      }
      for (var j = 0; j < n; j++) {
        x[j] += v[j]; if (x[j] > 46) x[j] = 46; else if (x[j] < -46) x[j] = -46;
        energie += Math.abs(x[j]) + Math.abs(v[j]);
        var t = Math.round(x[j] * 4) / 4;
        if (t !== o.ecrit[j]) { o.ecrit[j] = t; bandes[j].style.transform = 'translate3d(' + t + 'px,0,0)'; }
      }
      if (energie > 0.6 && !m.classList.contains('hors')) requestAnimationFrame(boucle);
      else { o.vit = false; }
    }
    o.reveil = function () { if (!o.vit) { o.vit = true; requestAnimationFrame(boucle); } };
    o.pousser = function (yRel, force) {
      var c = Math.max(0, Math.min(n - 1, Math.round(yRel * (n - 1))));
      for (var k = -3; k <= 3; k++) { var i = c + k; if (i < 0 || i >= n) continue; o.v[i] += force * (1 - Math.abs(k) / 4); }
      o.reveil();
    };
    function bouge(cx, cy) {
      var r = m.getBoundingClientRect();
      var y = (cy - r.top) / r.height;
      if (o.dernier) {
        var dx = cx - o.dernier[0];
        if (Math.abs(dx) > 0.5) o.pousser(y, Math.max(-9, Math.min(9, dx * 0.32)));
      }
      o.dernier = [cx, cy];
    }
    m.addEventListener('pointermove', function (ev) { bouge(ev.clientX, ev.clientY); });
    m.addEventListener('pointerleave', function () { o.dernier = null; });
    m.addEventListener('touchmove', function (ev) { var t = ev.touches[0]; if (t) bouge(t.clientX, t.clientY); }, { passive: true });
    m.addEventListener('touchend', function () { o.dernier = null; });
    /* en entrant dans l'écran, une vague traverse la mèche une fois, pour qu'on comprenne qu'elle bouge */
    var vague = 0;
    m._entre = function () {
      if (calme || Date.now() - vague < 6000) return;
      vague = Date.now();
      var k = 0;
      (function passe() { o.pousser(k / 10, 6 - k * 0.25); k++; if (k <= 10) setTimeout(passe, 55); })();
    };
    if (veille) veille.observe(m);
    return o;
  });

  /* ---------------- le sommaire et la carte : la photo change par masque ---------------- */
  function bascule(groupe, i) { groupe.forEach(function (g, j) { g.classList.toggle('on', j === i); }); }
  var spGr = $$('.som-ph .sp');
  $$('.som-l a').forEach(function (a) {
    function v() { bascule(spGr, +a.dataset.i); }
    a.addEventListener('mouseenter', v); a.addEventListener('focus', v);
  });
  var cfGr = $$('.ct-cadre .cf');
  var carteVigie = null;
  if ('IntersectionObserver' in window) {
    carteVigie = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) bascule(cfGr, +x.target.dataset.i); }); }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.ct-r').forEach(function (r) { carteVigie.observe(r); r.addEventListener('mouseenter', function () { bascule(cfGr, +r.dataset.i); }); });
  }

  /* ---------------- défilement ---------------- */
  var tete = $('#tete'), colle = false;
  function surDefile(sy) { var c = sy > 30; if (c !== colle) { colle = c; tete.classList.toggle('colle', c); } }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else {
    var attendu = false;
    window.addEventListener('scroll', function () { if (attendu) return; attendu = true; requestAnimationFrame(function () { attendu = false; surDefile(window.scrollY); }); }, { passive: true });
  }

  /* ---------------- les pages, et le volet entre deux pages ---------------- */
  var volet = $('#volet'), voletN = $('#volet-n'), voletT = $('#volet-t'), voletS = $('#volet-s'), enCours = false, pageActive = null;
  function activer(id, cible) {
    pageActive = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-page-lien]').forEach(function (a) { var on = a.dataset.pageLien === id && !a.closest('.page'); a.classList.toggle('ici-page', on); if (on && a.closest('.nav')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var pg = PAGES[ids.indexOf(id)];
    document.title = (id === 'accueil' ? '' : pg[1] + ', ') + nom + ', ' + metier.charAt(0).toLowerCase() + metier.slice(1) + (ville ? ' ' + aVille : '');
    var y = 0;
    if (cible) { var c = document.getElementById(cible); if (c) y = c.getBoundingClientRect().top + window.scrollY - 84; }
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    surDefile(y);
    ajuster();
    contenir();
    if (id === 'accueil' && !H.classList.contains('ouverture-active')) setTimeout(lancerHeros, 60);
    if (lenis) lenis.resize();
  }
  function aller(id, cible, sansVolet) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === pageActive) {
      if (cible) { var c = document.getElementById(cible); if (c) versY(c.getBoundingClientRect().top + window.scrollY - 84); }
      else versY(0);
      return;
    }
    if (enCours) return;
    if (sansVolet || calme) { activer(id, cible); return; }
    enCours = true;
    var p = PAGES[ids.indexOf(id)];
    /* 10/12 : le volet porte le nom du salon (plus le mot de l'onglet qu'on vient de cliquer), réduit s'il dépasse */ voletN.textContent = 'N° ' + num(id) + ', ' + p[2].charAt(0).toLowerCase() + p[2].slice(1); voletT.textContent = nom; voletS.textContent = ''; voletT.style.fontSize = ''; var lv = voletT.scrollWidth, dispo = window.innerWidth * 0.88; if (lv > dispo) voletT.style.fontSize = (parseFloat(getComputedStyle(voletT).fontSize) * dispo / lv) + 'px';
    volet.classList.remove('sort'); volet.classList.add('entre');
    setTimeout(function () {
      activer(id, cible);
      volet.classList.add('sort');
      setTimeout(function () { volet.classList.remove('entre', 'sort'); enCours = false; }, 900);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page-lien], a[data-cible]');
    if (!a) return;
    ev.preventDefault();
    var id = a.dataset.pageLien || pageActive, cible = a.dataset.cible || '';
    if (a.dataset.presta) choisirPresta(a.dataset.presta, true);
    if (id !== pageActive) { try { history.pushState(null, '', '#' + id); } catch (x) {} }
    aller(id, cible);
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* menu du téléphone */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 450); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (!menu.hidden) { fermerMenu(); return; }
    menu.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    var a = $('a', menu); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 50);
  });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- la demande de rendez-vous ---------------- */
  var S = { presta: [], l: 1, j: -1, m: -1 };
  function choisirPresta(k, seul) {
    if (seul) S.presta = [k];
    else { var i = S.presta.indexOf(k); if (i >= 0) S.presta.splice(i, 1); else S.presta.push(k); }
    $$('.pu[data-presta]').forEach(function (b) { b.setAttribute('aria-pressed', S.presta.indexOf(b.dataset.presta) >= 0 ? 'true' : 'false'); });
    composer();
  }
  $$('.pu[data-presta]').forEach(function (b) { b.addEventListener('click', function () { choisirPresta(b.dataset.presta); }); });
  $$('.jr').forEach(function (b) {
    b.addEventListener('click', function () { S.j = +b.dataset.j; $$('.jr').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); composer(); });
  });
  $$('.pm').forEach(function (b) {
    b.addEventListener('click', function () { var m = +b.dataset.m; S.m = S.m === m ? -1 : m; $$('.pm').forEach(function (x) { x.setAttribute('aria-pressed', +x.dataset.m === S.m ? 'true' : 'false'); }); composer(); });
  });
  var lgIn = $('#lg-in'), lgTrait = $('#lg-trait'), lgSous = $('#lg-sous'), lgNom = $('#lg-nom'), lgPh = $('#lg-ph');
  function longueur(i, glisse) {
    S.l = i; lgIn.value = i;
    var L = LONGUEURS[i];
    lgIn.setAttribute('aria-valuetext', L[1]);
    lgNom.textContent = L[1];
    var y = glisse != null ? glisse : L[2];
    lgTrait.style.transform = 'translate3d(0,' + (y * 100).toFixed(2) + '%,0)';
    lgSous.style.transform = 'translate3d(0,' + (y * 100).toFixed(2) + '%,0)';
    lgPh.classList.toggle('glisse', glisse != null);
    $$('.lg-n button').forEach(function (b) { b.classList.toggle('on', +b.dataset.l === i); });
    composer();
  }
  lgIn.addEventListener('input', function () { longueur(+lgIn.value); });
  $$('.lg-n button').forEach(function (b) { b.addEventListener('click', function () { longueur(+b.dataset.l); }); });
  (function () {
    var tient = false;
    function pos(ev) {
      var r = lgPh.getBoundingClientRect();
      var y = Math.max(0.12, Math.min(0.94, (ev.clientY - r.top) / r.height));
      var best = 0;
      LONGUEURS.forEach(function (l, i) { if (Math.abs(l[2] - y) < Math.abs(LONGUEURS[best][2] - y)) best = i; });
      return [best, y];
    }
    lgPh.addEventListener('pointerdown', function (ev) { tient = true; try { lgPh.setPointerCapture(ev.pointerId); } catch (x) {} var p = pos(ev); longueur(p[0], p[1]); ev.preventDefault(); });
    lgPh.addEventListener('pointermove', function (ev) { if (!tient) return; var p = pos(ev); longueur(p[0], p[1]); });
    function lacher(ev) { if (!tient) return; tient = false; longueur(pos(ev)[0]); }
    lgPh.addEventListener('pointerup', lacher); lgPh.addEventListener('pointercancel', lacher);
  })();
  $('#rdv-prenom').addEventListener('input', composer);
  $('#rdv-mot').addEventListener('input', composer);

  function composer() {
    var liste = S.presta.map(function (k) { return P[k].titre.toLowerCase(); });
    var quoi = liste.length ? liste.join(', ').replace(/, ([^,]*)$/, ' et $1') : 'une prestation (à préciser)';
    var jour = S.j >= 0 ? JOURS[jours[S.j].getDay()] + ' ' + jours[S.j].getDate() + ' ' + MOIS[jours[S.j].getMonth()] : 'peu importe le jour';
    var moment = S.m >= 0 ? MOMENTS[S.m].toLowerCase().replace('le ', '').replace('l’', 'l’') : '';
    var pr = ($('#rdv-prenom').value || '').trim(), mot = ($('#rdv-mot').value || '').trim();
    var txt = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je souhaite ' + (domicile ? 'un passage à domicile' : 'prendre rendez-vous') + ' pour : ' + quoi + '. Cheveux ' + LONGUEURS[S.l][1].toLowerCase() + '. ' +
      (S.j >= 0 ? 'Jour souhaité : ' + jour : 'Jour : peu importe') + (moment ? ', plutôt ' + (S.m === 0 ? 'le matin' : S.m === 1 ? 'le midi' : S.m === 2 ? 'l’après-midi' : 'en fin de journée') : '') + '.' +
      (mot ? ' ' + mot : '') + (pr ? ' ' + pr + '.' : '');
    txt = txt.replace(/ ([?!:;])/g, ' $1');
    var el = $('#tk-msg');
    el.innerHTML = '<span class="tk-l"><b>Pour</b> ' + e(quoi) + '</span><span class="tk-l"><b>Cheveux</b> ' + e(LONGUEURS[S.l][1].toLowerCase()) + '</span><span class="tk-l"><b>Quand</b> ' + e(S.j >= 0 ? jour : 'peu importe') + (S.m >= 0 ? ', ' + e(MOMENTS[S.m].toLowerCase()) : '') + '</span>' +
      (pr ? '<span class="tk-l"><b>De</b> ' + e(pr) + '</span>' : '') + '<span class="tk-txt">' + e(txt) + '</span>';
    var sms = $('#tk-sms'), ml = $('#tk-mail');
    if (sms) sms.href = 'sms:' + telUrl(mobile) + '?body=' + encodeURIComponent(txt);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(txt);
  }

  /* ---------------- l'ouverture ---------------- */
  var depart = (location.hash || '#accueil').slice(1);
  activer(ids.indexOf(depart) >= 0 ? depart : 'accueil');
  longueur(1);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuster(); contenir(); if (lenis) lenis.resize(); });
  var tAj;
  window.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(function () { ajuster(); contenir(); }, 150); });

  var ouv = $('#ouv');
  if (ouv) {
    if (lenis) lenis.stop();
    H.classList.add('ouv-nom-tient');
    var oA = $('.ouv-a', ouv), oB = $('.ouv-b', ouv), oTrait = $('.ouv-trait', ouv), oPlein = $$('.ouv-plein', ouv);
    var oW = window.innerWidth, oH = window.innerHeight, oPetit = oW <= 760;
    var oG = (oPetit ? 0.46 : 0.43) * oH, oD = (oPetit ? 0.54 : 0.57) * oH;
    var oL = oW * 1.24; // les moitiés débordent de 12 vw de chaque côté : rien ne se découvre quand elles glissent
    oTrait.style.width = Math.ceil(Math.sqrt(oL * oL + (oD - oG) * (oD - oG)) + 12) + 'px';
    oTrait.style.top = oD + 'px';
    oTrait.style.setProperty('--ouv-angle', (-Math.atan2(oD - oG, oL) * 180 / Math.PI).toFixed(3) + 'deg');
    // le nom à la plus grande taille qui tient (80 à 86 % de la largeur, 30 à 50 % de la hauteur), une fois les polices là
    var oAjuste = function () {
      $$('.ouv-n', ouv).forEach(function (n) {
        n.style.fontSize = '100px';
        var w = 0; $$('.ouv-fond .ouv-li', n).forEach(function (l) { w = Math.max(w, l.scrollWidth); });
        var lh = n.offsetHeight || 100;
        if (w) n.style.fontSize = Math.min(100 * oW * (oPetit ? 0.86 : 0.8) / w, 100 * oH * (oPetit ? 0.3 : 0.5) / lh).toFixed(1) + 'px';
      });
      ouv.classList.add('ouv-polices');
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(oAjuste); else oAjuste();
    var eDeux = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var eSort = function (x) { return 1 - Math.pow(1 - x, 3); };
    var borne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    lancerOuverture({
      el: ouv, duree: 950, seuil: 0.42,
      images: $$('.page.active .heros img').slice(0, 3),
      rendu: function (a, b) {
        // le chargement : le nom se remplit de blanc, de la gauche vers la droite
        var r = (100 - a * 100).toFixed(2);
        oPlein.forEach(function (p) { p.style.clipPath = 'inset(-10% ' + r + '% -10% 0)'; });
        // la coupe : le trait traverse l'écran d'un coup sec, puis s'efface
        var tc = borne(b / 0.2);
        oTrait.style.transform = 'rotate(var(--ouv-angle)) scaleX(' + eSort(tc).toFixed(4) + ')';
        oTrait.style.opacity = (1 - borne((b - 0.3) / 0.25)).toFixed(3);
        // les deux moitiés glissent l'une contre l'autre le long de la coupe, puis s'écartent
        var g = eDeux(borne((b - 0.17) / 0.83)), gl = eSort(borne((b - 0.17) / 0.4));
        oA.style.transform = 'translate3d(' + (-6 * gl - 2 * g).toFixed(3) + 'vw,' + (-66 * g).toFixed(3) + 'vh,0)';
        oB.style.transform = 'translate3d(' + (6 * gl + 2 * g).toFixed(3) + 'vw,' + (66 * g).toFixed(3) + 'vh,0)';
        // le titre de l'accueil reste caché tant que les moitiés du nom passent dessus (pas de nom en double)
        H.classList.toggle('ouv-nom-tient', b < 0.7);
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
