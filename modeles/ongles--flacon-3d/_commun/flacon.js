/* Famille « ongles », DA « Le flacon » (Kazura, 04/12/2026).
   Écrit toute la page à partir de window.FICHE, règle le défilement doux (Lenis), calcule le chapitre courant pour la
   scène 3D (window.FLACON.p, sans lecture de mise en page pendant le défilement), puis charge la scène (module ES
   flacon3d.js). Sans WebGL, ou ouverte depuis le disque (file://, où les modules ne se chargent pas), la page montre
   une vraie photo de flacons à la place de la scène et reste complète. */
(function () {
  'use strict';
  var D = window.FICHE || {};
  var H = document.documentElement;
  var CALME = H.classList.contains('calme');
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var P = '../_commun/photos/';
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------- le nuancier ---------- */
  var TEINTES = [
    ['opera', 'Rouge Opéra', '#a8152b'], ['grenat', 'Grenat', '#6b1426'], ['corail', 'Corail doux', '#e0705c'], ['sienne', 'Terre de Sienne', '#ad5839'],
    ['poudre', 'Poudre', '#dcae9f'], ['rose-the', 'Rose thé', '#c98b88'], ['amande', 'Lait d’amande', '#eee3d6'], ['champagne', 'Champagne', '#d2b88b'],
    ['glycine', 'Glycine', '#a891c3'], ['prune', 'Prune', '#5a2340'], ['sauge', 'Sauge', '#8ca386'], ['encre', 'Encre', '#1f2c4d'],
    ['moka', 'Moka', '#5b3a2e'], ['ebene', 'Ébène', '#171315']
  ];
  var PAR_CLE = {}; TEINTES.forEach(function (t) { PAR_CLE[t[0]] = t; });
  // la teinte « maison » de la prothésiste (empreinte du slug), ses deux voisines en vitrine, la couleur du bouchon
  var MAISONS = { opera: ['poudre', 'grenat', 'noir'], poudre: ['rose-the', 'opera', 'ivoire'], encre: ['glycine', 'amande', 'or'],
    sauge: ['amande', 'sienne', 'ivoire'], prune: ['rose-the', 'champagne', 'or'], ebene: ['opera', 'amande', 'or'] };
  var FINITIONS = [['brillant', 'Brillant'], ['mat', 'Mat'], ['paillete', 'Pailleté'], ['nacre', 'Nacré'], ['french', 'French']];

  /* ---------- couleurs ---------- */
  function rvb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function melange(a, b, t) { var x = rvb(a), y = rvb(b); return hex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; })); }
  function lum(h) { var c = rvb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function couleursDe(h) {
    var fond = melange('#f6f2ec', h, lum(h) < 0.02 ? 0.05 : 0.085);
    var fond2 = melange(fond, h, 0.09);
    var encre = melange(h, '#130f10', 0.84);
    var accent = h, k = 0;
    while (contraste(accent, fond) < 4.6 && k < 20) { accent = melange(accent, '#130f10', 0.12); k++; }
    var sur = contraste('#ffffff', accent) >= 4.5 ? '#ffffff' : encre;
    return { fond: fond, fond2: fond2, encre: encre, accent: accent, sur: sur, teinte: h, profond: melange(h, '#130f10', 0.55) };
  }
  function poserCouleurs(c) {
    var s = H.style;
    s.setProperty('--fond', c.fond); s.setProperty('--fond2', c.fond2); s.setProperty('--encre', c.encre);
    s.setProperty('--accent', c.accent); s.setProperty('--sur-accent', c.sur); s.setProperty('--teinte', c.teinte); s.setProperty('--profond', c.profond);
  }

  var maison = PAR_CLE[D.teinte] ? D.teinte : 'opera';
  var tMaison = PAR_CLE[maison];
  var COUL = couleursDe(tMaison[2]);
  poserCouleurs(COUL);
  var POLICES = { maison: ['Bodoni Moda', 'Jost'], atelier: ['Gloock', 'Archivo'], lumiere: ['Spectral', 'Jost'] }[H.getAttribute('data-polices')] || ['Bodoni Moda', 'Jost'];

  // l'état partagé avec la scène 3D
  var FL = window.FLACON = {
    p: 0, horsVue: false, pret: false, intro: { debut: 0 },
    nom: D.nom || '', ville: D.ville || '', policeTitre: POLICES[0], policeTexte: POLICES[1],
    teinte: { cle: maison, nom: tMaison[1], hex: tMaison[2], lum: lum(tMaison[2]) }, couleurs: COUL,
    finition: 'brillant', finitionChoisie: false, disposition: H.classList.contains('disp-b') ? 'b' : 'a',
    voisines: (MAISONS[maison] || MAISONS.opera).slice(0, 2).map(function (k) { return PAR_CLE[k][2]; }),
    bouchon: (MAISONS[maison] || MAISONS.opera)[2]
  };

  /* ---------- la fiche ---------- */
  var nom = D.nom || '', ville = D.ville || '', metier = D.metier || 'Prothésiste ongulaire';
  var metierBas = metier.charAt(0).toLowerCase() + metier.slice(1);
  var domicile = !!D.domicile || /domicile/i.test(metier);
  var prenom = D.prenom || '';
  var sexeF = D.sexe !== 'M';
  var mobile = D.mobile || D.fixe || '';
  var telLien = mobile ? 'tel:' + mobile.replace(/[^0-9+]/g, '') : '';
  var smsNum = (D.mobile || '').replace(/[^0-9+]/g, '');
  var vos = D.vos || [];
  var ph = D.ph || {};
  var prestaListe = (D.prestations && D.prestations.length) ? D.prestations :
    (domicile ? ['semi', 'gel', 'remplissage', 'manucure', 'depose'] : ['gel', 'semi', 'remplissage', 'nailart', 'manucure', 'depose']);
  if (/nail ?art/i.test(metier) && prestaListe.indexOf('nailart') < 0) prestaListe = prestaListe.concat('nailart');
  var a = function (k) { return prestaListe.indexOf(k) >= 0; };
  var lieuMet = metier.replace(/\s*à domicile\s*/i, ' ').trim();
  var pastille = '<b>' + e(lieuMet) + '</b>' + (domicile ? ' à domicile autour de ' : ' à ') + e(ville);

  // une photo : celle du prospect si elle existe pour cet emplacement, sinon la photo d'illustration
  var ORDRE_VOS = ['h1', 'g1', 'c1', 'g2', 'g3', 'l1', 'g4', 'c2', 'g5', 'g6', 'c3', 'g7', 'g8', 'c4', 'g9', 'g10'];
  var parVos = {};
  ORDRE_VOS.forEach(function (s, i) { if (vos[i]) parVos[s] = vos[i]; });
  function photo(slot, classe, alt) {
    var v = parVos[slot];
    if (v) return '<figure class="ph ' + (classe || '') + ' rv vos"><img src="' + e(v.f) + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async" width="' + v.l + '" height="' + v.h + '"></figure>';
    var k = ph[slot]; if (!k) return '';
    return '<figure class="ph ' + (classe || '') + ' rv"><img src="' + P + k + '-800.webp" srcset="' + P + k + '-800.webp 800w, ' + P + k + '.webp 1600w" sizes="(max-width: 700px) 90vw, 36vw" alt="' + e(alt || '') + '" loading="lazy" decoding="async"></figure>';
  }
  var illus = vos.length ? '' : '<p class="illus">Photos d’illustration, à remplacer par les vôtres</p>';

  /* ---------- les textes du métier (vrais de toute prothésiste, rien d'inventé sur elle) ---------- */
  var TARIF = '<span class="vide">Ici, vos tarifs</span>';
  function etiquette(lignes) {
    return '<dl class="etiq rv">' + lignes.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  var PR = {
    semi: { lab: 'Semi-permanent', titre: 'La couleur qui tient trois semaines', txt: 'Un vernis gel posé sur l’ongle naturel et durci sous la lampe : il brille en sortant, ne s’écaille pas et n’a pas besoin de sécher. L’ongle est préparé avec soin, puis viennent deux couches de couleur et une de finition.', tenue: '2 à 3 semaines, en général', duree: '45 min à 1 h environ' },
    gel: { lab: 'Gel', titre: 'Plus solide, sans rallonger', txt: 'Le gel gaine l’ongle naturel et le renforce, idéal pour les ongles fins ou qui cassent. Posé en couches fines, il se modèle puis se lime à la forme voulue.', tenue: '3 à 4 semaines avant remplissage', duree: '1 h 30 environ' },
    capsules: { lab: 'Capsules', titre: 'La longueur que vous voulez', txt: 'Une capsule au bout de l’ongle donne la longueur, le gel par-dessus la solidité. Forme et longueur se décident ensemble, selon vos mains et votre quotidien.', tenue: '3 à 4 semaines avant remplissage', duree: '2 h environ' },
    remplissage: { lab: 'Remplissage', titre: 'Combler la repousse', txt: 'L’ongle pousse, la pose avance : toutes les trois à quatre semaines, on comble l’espace près de la cuticule, on rééquilibre, et l’on change de couleur si l’envie vous prend.', duree: '1 h environ' },
    manucure: { lab: 'Soin des mains', titre: 'Des mains soignées, même sans couleur', txt: 'Cuticules repoussées en douceur, ongles limés à la forme, polissage, puis un massage à la crème : une manucure complète, avec ou sans vernis.', duree: '45 min environ' },
    pedicure: { lab: 'Beauté des pieds', titre: 'Les pieds aussi', txt: 'Bain tiède, ongles coupés et limés, cuticules soignées, peaux sèches adoucies, massage, puis la couleur si vous le souhaitez.', duree: '1 h environ' },
    depose: { lab: 'Dépose', titre: 'Une dépose qui respecte l’ongle', txt: 'Le produit est retiré doucement, sans arracher ni gratter l’ongle naturel, qui est ensuite nourri.' }
  };

  /* ---------- les chapitres ---------- */
  var CH = [];       // [id, titre du menu, html, côté du texte (g : texte à gauche, flacon à droite ; d : l'inverse ; c : centre)]

  // 0. Accueil
  var accroche = D.accroche || (domicile
    ? 'Semi-permanent, gel et manucure chez vous : des ongles nets et brillants, posés avec tout le matériel, sans bouger de chez vous.'
    : 'Semi-permanent, gel et nail art : des ongles nets, brillants, qui tiennent, dans un salon où l’on prend son temps.');
  var titreNom = nom.split(/\s+/).map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' ');
  CH.push(['accueil', 'Accueil',
    '<div class="contenu heros">' +
      '<p class="pastille rv">' + pastille + '</p>' +
      '<h1 class="nom rv">' + titreNom + '</h1>' +
      '<p class="accroche rv">' + e(accroche) + '</p>' +
      (D.description ? '<p class="dit rv">« ' + e(D.description) + ' »' + (prenom ? '<span>' + e(prenom) + '</span>' : '') + '</p>' : '') +
      '<p class="actions rv"><a class="bt plein" href="#rdv">Choisir ma teinte</a>' + (mobile ? '<a class="bt" href="' + telLien + '">' + e(mobile) + '</a>' : '') + '</p>' +
      '<p class="indice rv">Faites défiler : le flacon s’ouvre</p>' +
    '</div>' + '<div class="repli-heros">' + photo('h1', 'repli-ph', 'Mains aux ongles vernis') + '</div>', 'g']);

  // 1. Semi-permanent (ou ce qui le remplace)
  var k1 = a('semi') ? 'semi' : (a('manucure') ? 'manucure' : 'gel');
  var p1 = PR[k1];
  CH.push(['semi', 'La carte',
    '<div class="contenu">' +
      '<div class="texte"><p class="lab rv">' + p1.lab + '</p><h2 class="rv">' + p1.titre + '</h2><p class="rv">' + p1.txt + '</p>' +
      etiquette([].concat(p1.tenue ? [['Tenue', p1.tenue]] : [], p1.duree ? [['Séance', p1.duree]] : [], [['Tarif', TARIF]])) +
      (a('depose') && k1 === 'semi' ? '<p class="note rv"><b>Dépose :</b> douce, sans gratter l’ongle naturel.</p>' : '') + '</div>' +
      '<div class="photos">' + photo('c1', 'grand', 'Pose de vernis') + photo('c1b', 'petit', 'Ongles vernis') + '</div>' +
    '</div>', 'd']);

  // 2. Gel, capsules, remplissage
  var k2 = ['gel', 'capsules', 'remplissage'].filter(function (k) { return a(k) && k !== k1; });
  var t2;
  if (k2.length) {
    t2 = '<p class="lab rv">' + k2.map(function (k) { return PR[k].lab; }).join(', ') + '</p><h2 class="rv">' + PR[k2[0]].titre + '</h2><p class="rv">' + PR[k2[0]].txt + '</p>' +
      etiquette([].concat(PR[k2[0]].tenue ? [['Tenue', PR[k2[0]].tenue]] : [], [['Séance', PR[k2[0]].duree], ['Tarif', TARIF]])) +
      (k2.length > 1 ? '<div class="sous-grille">' + k2.slice(1).map(function (k) { return '<div class="sous rv"><h3>' + PR[k].lab + '</h3><p>' + PR[k].txt + '</p><p class="duree">' + PR[k].duree + ' · ' + TARIF + '</p></div>'; }).join('') + '</div>' : '');
  } else {
    t2 = '<p class="lab rv">La pose</p><h2 class="rv">Trois passages, de la cuticule à la pointe</h2><p class="rv">Un premier trait au centre, puis un de chaque côté, sans toucher la peau : c’est ce qui fait une couleur nette et qui tient. Entre chaque couche, quelques secondes sous la lampe.</p>' +
      etiquette([['Séance', 'selon la prestation'], ['Tarif', TARIF]]);
  }
  CH.push(['pose', 'La pose', '<div class="contenu"><div class="texte">' + t2 + '</div><div class="photos">' + photo('c2', 'grand', 'Pose de gel') + photo('c2b', 'petit', 'Ongles au gel') + '</div></div>', 'g']);

  // 3. Nail art, ou les finitions
  var tags = ['French couleur', 'Baby boomer', 'Chrome', 'Feuille d’or', 'Aura', 'Paillettes fines', 'Nacré', 'Dessins à main levée'];
  var t3 = a('nailart')
    ? '<p class="lab rv">Nail art</p><h2 class="rv">Une idée vue sur Instagram ? Apportez la photo</h2><p class="rv">French couleur, feuille d’or, effet chrome, dessins fins à main levée : le nail art se décide ongle par ongle, discret ou franc, sur un doigt ou sur les dix.</p>'
    : '<p class="lab rv">Les finitions</p><h2 class="rv">Brillant, mat, nacré ou french</h2><p class="rv">La même teinte change de caractère selon sa finition : un brillant miroir, un mat velouté, un nacré qui bouge avec la lumière, des paillettes fines ou une french toute simple.</p>';
  t3 += '<ul class="mots rv">' + (a('nailart') ? tags : ['Brillant', 'Mat', 'Nacré', 'Paillettes fines', 'French', 'French couleur']).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
    etiquette([['Séance', a('nailart') ? 'en plus de la pose, selon le décor' : 'comprise dans la pose'], ['Tarif', TARIF]]);
  CH.push(['nailart', a('nailart') ? 'Nail art' : 'Finitions', '<div class="contenu"><div class="texte">' + t3 + '</div><div class="photos">' + photo('c3', 'grand', 'Nail art') + photo('c3b', 'petit', 'Finitions') + '</div></div>', 'd']);

  // 4. Mains et pieds
  var k4 = ['manucure', 'pedicure'].filter(function (k) { return a(k) && k !== k1; });
  var t4;
  if (k4.length) {
    t4 = '<p class="lab rv">' + k4.map(function (k) { return PR[k].lab; }).join(' et ') + '</p><h2 class="rv">' + (k4.length > 1 ? 'Les mains, puis les pieds' : PR[k4[0]].titre) + '</h2>' +
      '<div class="sous-grille">' + k4.map(function (k) { return '<div class="sous rv">' + (k4.length > 1 ? '<h3>' + PR[k].lab + '</h3>' : '') + '<p>' + PR[k].txt + '</p><p class="duree">' + PR[k].duree + ' · ' + TARIF + '</p></div>'; }).join('') + '</div>';
  } else {
    t4 = '<p class="lab rv">La préparation</p><h2 class="rv">Avant la couleur, le soin</h2><p class="rv">Cuticules repoussées en douceur, forme limée, surface de l’ongle préparée : c’est le temps que l’on ne voit pas, et c’est lui qui fait tenir la couleur.</p>';
  }
  CH.push(['mains', a('pedicure') ? 'Mains et pieds' : 'Les mains', '<div class="contenu"><div class="texte">' + t4 + '</div><div class="photos">' + photo('c4', 'grand', 'Soin des mains') + photo(a('pedicure') ? 'c4p' : 'c4b', 'petit', a('pedicure') ? 'Beauté des pieds' : 'Mains') + '</div></div>', 'g']);

  // 5. Hygiène
  CH.push(['hygiene', 'L’hygiène', '<div class="contenu"><div class="texte">' +
    '<p class="lab rv">Hygiène et matériel</p><h2 class="rv">Propre, et cela se voit</h2>' +
    '<ul class="regles rv"><li><b>Limes et bâtonnets neufs</b> pour chaque cliente</li><li><b>Instruments nettoyés</b> puis stérilisés</li><li><b>Table et lampe désinfectées</b> entre deux rendez-vous</li><li><b>Mains lavées</b>, et des gants quand il le faut</li></ul>' +
    '<p class="rv petit-txt">Ce sont les règles du métier. Elles comptent autant que la couleur.</p></div>' +
    '<div class="photos">' + photo('c5', 'grand', 'Matériel stérilisé') + photo('c5b', 'petit', 'Gants et matériel') + '</div></div>', 'd']);

  // 6. La vitrine (galerie autour du flacon)
  var gal = [];
  for (var g = 1; g <= 10; g++) gal.push(photo('g' + g, 'gal gal-' + g, 'Ongles réalisés'));
  var insta = D.instagram ? (/^https?:/.test(D.instagram) ? D.instagram : 'https://www.instagram.com/' + D.instagram.replace(/^@/, '') + '/') : '';
  CH.push(['vitrine', 'La vitrine', '<div class="contenu vitrine">' +
    '<div class="vit-titre"><p class="lab rv">La vitrine</p><h2 class="rv">Des mains, des teintes,<br>des finitions</h2>' +
    (insta ? '<p class="rv"><a class="bt" href="' + e(insta) + '" target="_blank" rel="noopener">Toutes les poses sur Instagram</a></p>' : '') + illus + '</div>' +
    '<div class="vit-g">' + gal.slice(0, 5).join('') + '</div><div class="vit-d">' + gal.slice(5).join('') + '</div></div>', 'c']);

  // 7. Le salon, ou à domicile
  var horaires = (D.horaires && D.horaires.length) ? '<ul class="horaires">' + D.horaires.map(function (h) { var i = h.indexOf(':'); return '<li>' + (i > 0 ? '<b>' + e(h.slice(0, i)) + '</b>' + e(h.slice(i + 1)) : e(h)) + '</li>'; }).join('') + '</ul>' : '<p class="vide-bloc">Ici, vos horaires</p>';
  var t7;
  if (domicile) {
    var communes = (D.communes && D.communes.length) ? D.communes.map(e).join(', ') : '<span class="vide">vos communes ici</span>';
    t7 = '<p class="lab rv">À domicile</p><h2 class="rv">Chez vous, avec tout le matériel</h2>' +
      '<p class="rv">' + e(ville) + ' et alentours : ' + communes + '.</p>' +
      etiquette([['J’apporte', 'la lampe, des limes neuves, le matériel désinfecté, les teintes'], ['Il vous faut', 'une table, une prise, de la lumière'], ['Déplacement', '<span class="vide">Ici, vos conditions</span>']]) +
      '<div class="rv">' + horaires + '</div>';
  } else {
    t7 = '<p class="lab rv">Le salon</p><h2 class="rv">Venir au salon</h2>' +
      '<p class="adresse rv">' + (D.adresse ? e(D.adresse) + '<br>' : '<span class="vide">Ici, votre adresse</span><br>') + e((D.cp ? D.cp + ' ' : '') + ville) + '</p>' +
      '<div class="rv">' + horaires + '</div>' +
      (D.communes && D.communes.length ? '<p class="rv petit-txt">On vient aussi de ' + D.communes.map(e).join(', ') + '.</p>' : '') +
      '<p class="plan rv">Le plan d’accès s’affichera ici</p>';
  }
  CH.push(['lieu', domicile ? 'À domicile' : 'Le salon', '<div class="contenu"><div class="texte">' + t7 + (mobile ? '<p class="rv"><a class="bt plein" href="' + telLien + '">Appeler le ' + e(mobile) + '</a></p>' : '') + '</div>' +
    '<div class="photos">' + photo('l1', 'grand', domicile ? 'Le matériel' : 'Le salon') + photo('l2', 'petit', 'Flacons de vernis') + '</div></div>', 'g']);

  // 8. Rendez-vous : le nuancier, puis la demande
  var jours = [], moisN = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], joursN = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']; var joursL = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var d0 = new Date(); d0.setHours(12, 0, 0, 0);
  for (var j = 1; jours.length < 12 && j < 30; j++) { var dj = new Date(d0.getTime() + j * 86400000); if (dj.getDay() !== 0) jours.push([joursN[dj.getDay()], dj.getDate(), moisN[dj.getMonth()], joursL[dj.getDay()]]); }
  var nomsPresta = { semi: 'Semi-permanent', gel: 'Pose gel', capsules: 'Capsules', remplissage: 'Remplissage', nailart: 'Nail art', manucure: 'Manucure', pedicure: 'Beauté des pieds', depose: 'Dépose' };
  var rdv = '<div class="contenu rdv"><div class="texte">' +
    '<p class="lab rv">Rendez-vous</p><h2 class="rv">Choisissez votre teinte</h2>' +
    '<p class="rv">Touchez une teinte : la laque change dans le flacon. Votre choix part avec votre demande.</p>' +
    '<div class="nuancier rv" role="radiogroup" aria-label="Teinte">' + TEINTES.map(function (t) {
      return '<button type="button" class="tn" role="radio" aria-checked="' + (t[0] === maison) + '" data-t="' + t[0] + '" style="--c:' + t[2] + '"><i></i><span>' + t[1] + '</span></button>';
    }).join('') + '</div>' +
    '<div class="finitions rv" role="radiogroup" aria-label="Finition">' + FINITIONS.map(function (f, i) {
      return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" data-f="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div>' +
    '<p class="choix rv" aria-live="polite"><span class="choix-t">' + tMaison[1] + '</span>, <span class="choix-f">brillant</span></p>' +
    '<form class="demande rv" onsubmit="return false">' +
      '<fieldset><legend>La prestation</legend><div class="puces" data-champ="presta">' + prestaListe.map(function (k, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-v="' + nomsPresta[k] + '">' + nomsPresta[k] + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Le jour</legend><div class="puces jours" data-champ="jour">' + jours.map(function (x, i) { return '<button type="button" aria-pressed="false" aria-label="' + x[3] + ' ' + x[1] + ' ' + x[2] + '" data-v="' + x[3] + ' ' + x[1] + ' ' + x[2] + '"><small>' + x[0] + '</small>' + x[1] + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Le moment</legend><div class="puces" data-champ="moment">' + ['le matin', 'le midi', 'l’après-midi', 'en fin de journée'].map(function (m) { return '<button type="button" aria-pressed="false" data-v="' + m + '">' + m.charAt(0).toUpperCase() + m.slice(1) + '</button>'; }).join('') + '</div></fieldset>' +
      '<label class="champ"><span>Votre prénom</span><input name="prenom" autocomplete="given-name" maxlength="40"></label>' +
      '<label class="champ"><span>Un mot (forme, longueur, une photo vue sur Instagram...)</span><textarea name="mot" rows="2" maxlength="300"></textarea></label>' +
      '<p class="recap" aria-live="polite"></p>' +
      '<p class="envoi">' + (smsNum ? '<a class="bt plein" id="sms" href="#">Envoyer par SMS</a>' : '') + (D.mail ? '<a class="bt" id="mail" href="#">Par e-mail</a>' : '') + (!smsNum && mobile ? '<a class="bt plein" href="' + telLien + '">Appeler le ' + e(mobile) + '</a>' : '') + '</p>' +
      '<p class="petit-txt">Le message s’ouvre sur votre téléphone : rien ne part sans vous.</p>' +
    '</form>' +
    '<div class="faq rv"><h3>Questions fréquentes</h3>' + [
      ['Combien de temps tient la couleur ?', 'Deux à trois semaines en général pour un semi-permanent, trois à quatre avant le remplissage pour un gel. Cela dépend aussi de vos mains et de votre quotidien.'],
      ['Mes ongles sont fins et cassants, est-ce possible ?', 'Oui, c’est même pour cela que le gel existe : il gaine et renforce l’ongle naturel.'],
      ['Puis-je venir avec une photo ?', 'Bien sûr : une photo vue sur Instagram est la meilleure façon de dire ce que l’on veut.'],
      ['Comment se passe la dépose ?', 'En douceur, sans gratter l’ongle naturel, qui est ensuite nourri.']
    ].map(function (q) { return '<details><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>' +
    '</div></div>';
  CH.push(['rdv', 'Rendez-vous', rdv, 'g']);

  /* ---------- la page ---------- */
  var MENU = [0, 1, 4, 5, 6, 7, 8];
  var menuHtml = MENU.map(function (i) { return '<a href="#' + CH[i][0] + '" data-i="' + i + '">' + CH[i][1] + '</a>'; }).join('');
  var initiales = nom.split(/\s+/).filter(function (m) { return m.length > 2 || /^[A-ZÉ]/.test(m); }).map(function (m) { return m.charAt(0); }).join('').slice(0, 3);
  var credits = (D.credits || []).join(', ');
  var pages = ['Tarifs détaillés', 'Cartes cadeaux', 'Avant votre rendez-vous', 'Mariées', 'Fidélité', 'Les teintes de la saison'];
  var html =
    '<div id="scene" class="scene"><figure class="repli-scene"><img src="' + P + 'flacons-01.webp" alt=""></figure></div>' +
    '<p class="apercu">' + SCEAU + '<span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<header class="tete"><a class="marque" href="#accueil"><span class="m-nom">' + e(nom) + '</span><span class="m-met">' + e(metier) + '</span></a>' +
    '<nav class="menu" id="menu" aria-label="Pages">' + menuHtml + '</nav>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<a class="bt plein tete-rdv" href="#rdv">Rendez-vous</a>' +
    '<button class="burger" type="button" aria-expanded="false" aria-controls="volet">Menu</button></header>' +
    '<div class="volet" id="volet" hidden><button class="fermer" type="button">Fermer</button><nav aria-label="Pages">' + menuHtml + '</nav>' + (mobile ? '<a class="bt plein" href="' + telLien + '">' + e(mobile) + '</a>' : '') + '</div>' +
    '<main>' + CH.map(function (c, i) { return '<section id="' + c[0] + '" class="ch ch-' + c[0] + ' cote-' + c[3] + '" data-ch="' + i + '" aria-label="' + e(c[1]) + '"><div class="air" aria-hidden="true"></div>' + c[2] + '</section>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-haut">' +
      '<div><p class="pied-nom">' + e(nom) + '</p><p class="pied-met">' + e(metier) + (domicile ? ' autour de ' : ' à ') + e(ville) + '</p>' + (mobile ? '<p><a class="bt plein" href="' + telLien + '">' + e(mobile) + '</a></p>' : '') + '</div>' +
      '<nav aria-label="Pages">' + menuHtml + '</nav>' +
      '<div class="pages"><p>Ce site peut avoir autant de pages que vous le souhaitez, par exemple :</p><ul>' + pages.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div></div>' +
      '<p class="pied-mentions">Les durées et les tenues indiquées sont celles du métier, en général. ' + (credits ? 'Photos d’illustration : ' + e(credits) + ' (Pexels).' : '') + '</p>' +
      '<div class="pied-bas"><a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites pour les indépendants</small></span></a>' +
      '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>' +
    '<div class="passage" aria-hidden="true"><span></span></div>';
  if (H.classList.contains('bonjour-actif')) {
    html += '<div class="bonjour" aria-hidden="true"><div class="bj-in"><p class="bj-salut">Bonjour' + (prenom ? ' ' + e(prenom) : '') + ',</p>' +
      '<p class="bj-nom">' + nom.split('').map(function (c, i) { return c === ' ' ? ' ' : '<span style="--i:' + i + '">' + e(c) + '</span>'; }).join('') + '</p>' +
      '<p class="bj-met">' + e(metier) + (domicile ? ' autour de ' : ' à ') + e(ville) + '</p></div></div>';
  }
  document.body.insertAdjacentHTML('afterbegin', html);
  document.title = nom + ', ' + metierBas + ' à ' + ville;

  /* ---------- le défilement doux et le chapitre courant ---------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
  }
  var sections = [].slice.call(document.querySelectorAll('.ch'));
  var pied = document.querySelector('.pied');
  var mids = [], piedHaut = 1e9, vh = innerHeight;
  function mesurer() {
    vh = innerHeight;
    // le repère d'un chapitre : le milieu de son premier écran (la pose de la scène est atteinte quand le haut de la
    // section arrive en haut de l'écran, et tient pendant qu'on lit)
    mids = sections.map(function (s) {
      var r = s.getBoundingClientRect(), y = r.top + scrollY;
      return y + Math.min(r.height, vh) / 2;
    });
    piedHaut = pied.getBoundingClientRect().top + scrollY;
  }
  mesurer();
  addEventListener('resize', mesurer);
  if (window.ResizeObserver) new ResizeObserver(mesurer).observe(document.querySelector('main'));
  addEventListener('load', mesurer);
  function chapitre(y) {
    var c = y + vh / 2;
    if (c <= mids[0]) return 0;
    for (var i = 0; i < mids.length - 1; i++) if (c < mids[i + 1]) return i + (c - mids[i]) / (mids[i + 1] - mids[i]);
    return mids.length - 1;
  }
  var liens = [].slice.call(document.querySelectorAll('.menu a, .volet a'));
  var courant = -1;
  function majMenu(p) {
    var k = 0; MENU.forEach(function (i) { if (p >= i - 0.5) k = i; });
    if (k === courant) return; courant = k;
    liens.forEach(function (l) { l.classList.toggle('ici', +l.getAttribute('data-i') === k); });
  }
  var defile = 0;
  function surDefile(y) {
    defile = y;
    FL.p = chapitre(y);
    FL.horsVue = y + vh * 0.02 > piedHaut;
    majMenu(FL.p);
    H.classList.toggle('defile', y > 40);
  }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  } else addEventListener('scroll', function () { surDefile(scrollY); }, { passive: true });
  surDefile(scrollY);

  /* ---------- aller à une page : la caméra voyage, le nom de la page passe ---------- */
  var passage = document.querySelector('.passage'), passageTxt = passage.querySelector('span');
  function aller(id) {
    var cible = document.getElementById(id); if (!cible) return;
    var i = sections.indexOf(cible);
    var y = id === 'accueil' ? 0 : Math.max(0, mids[i] - vh / 2);
    var dist = Math.abs(y - defile) / vh;
    var duree = Math.min(2.6, 1 + dist * 0.12);
    var nomPage = (CH[i] || [0, ''])[1];
    if (!CALME && dist > 1.2) {
      passageTxt.textContent = nomPage;
      passage.classList.remove('va'); void passage.offsetWidth; passage.style.setProperty('--d', duree + 's'); passage.classList.add('va');
    }
    if (lenis) lenis.scrollTo(y, { duration: CALME ? 0 : duree, easing: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } });
    else scrollTo(0, y);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }
  FL.aller = aller;
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!l) return;
    var id = l.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    ev.preventDefault(); fermerVolet(); aller(id);
  });

  /* ---------- le menu du téléphone ---------- */
  var burger = document.querySelector('.burger'), volet = document.getElementById('volet');
  function fermerVolet() { if (volet.hidden) return; volet.hidden = true; burger.setAttribute('aria-expanded', 'false'); H.classList.remove('volet-ouvert'); lenis && lenis.start(); }
  burger.addEventListener('click', function () {
    if (!volet.hidden) return fermerVolet();
    volet.hidden = false; burger.setAttribute('aria-expanded', 'true'); H.classList.add('volet-ouvert'); lenis && lenis.stop();
  });
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerVolet(); });
  volet.querySelector('.fermer').addEventListener('click', fermerVolet);

  /* ---------- les apparitions ---------- */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !CALME) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    rvs.forEach(function (r) { io.observe(r); });
  } else rvs.forEach(function (r) { r.classList.add('vu'); });

  /* ---------- le nuancier et la demande ---------- */
  var choix = { presta: nomsPresta[prestaListe[0]], jour: '', moment: '' };
  var choixT = document.querySelector('.choix-t'), choixF = document.querySelector('.choix-f');
  [].forEach.call(document.querySelectorAll('.tn'), function (b) {
    b.addEventListener('click', function () {
      var t = PAR_CLE[b.getAttribute('data-t')];
      [].forEach.call(document.querySelectorAll('.tn'), function (x) { x.setAttribute('aria-checked', String(x === b)); });
      FL.teinte = { cle: t[0], nom: t[1], hex: t[2], lum: lum(t[2]) };
      FL.couleurs = couleursDe(t[2]); poserCouleurs(FL.couleurs);
      FL.finitionChoisie = true;
      choixT.textContent = t[1]; recap();
    });
  });
  [].forEach.call(document.querySelectorAll('.finitions button'), function (b) {
    b.addEventListener('click', function () {
      [].forEach.call(document.querySelectorAll('.finitions button'), function (x) { x.setAttribute('aria-checked', String(x === b)); });
      FL.finition = b.getAttribute('data-f'); FL.finitionChoisie = true;
      H.setAttribute('data-finition', FL.finition);
      choixF.textContent = b.textContent.toLowerCase(); recap();
    });
  });
  [].forEach.call(document.querySelectorAll('.puces'), function (grp) {
    var champ = grp.getAttribute('data-champ');
    grp.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var deja = b.getAttribute('aria-pressed') === 'true';
      [].forEach.call(grp.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); });
      if (!deja || champ === 'presta') { b.setAttribute('aria-pressed', 'true'); choix[champ] = b.getAttribute('data-v'); } else choix[champ] = '';
      recap();
    });
  });
  var form = document.querySelector('.demande'), recapEl = document.querySelector('.recap');
  form.addEventListener('input', recap);
  function message() {
    var pr = form.prenom.value.trim(), mot = form.mot.value.trim();
    var t = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais un rendez-vous pour : ' + choix.presta.toLowerCase() +
      ', teinte ' + FL.teinte.nom + ', ' + (document.querySelector('.choix-f').textContent) + '.';
    if (choix.jour) t += ' Le ' + choix.jour + (choix.moment ? ', ' + choix.moment : '') + ' si possible.';
    else if (choix.moment) t += ' Plutôt ' + choix.moment + '.';
    if (mot) t += ' ' + mot;
    if (pr) t += ' ' + pr;
    return t;
  }
  function recap() {
    var m = message();
    recapEl.textContent = m;
    var sms = document.getElementById('sms'), mail = document.getElementById('mail');
    if (sms) sms.href = 'sms:' + smsNum + '?&body=' + encodeURIComponent(m);
    if (mail) mail.href = 'mailto:' + D.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(m);
  }
  recap();

  /* ---------- l'ouverture « Bonjour » ---------- */
  var bonjour = document.querySelector('.bonjour'), tBonjour = performance.now();
  if (bonjour) {
    lenis && lenis.stop();
    H.classList.add('bj-0');
    // le fond s'efface dès que la scène est prête (au plus tôt à 1,3 s, au plus tard à 2,3 s) : derrière le « Bonjour »,
    // le pinceau rentre dans le flacon, le bouchon se revisse et la caméra recule jusqu'à l'accueil
    setTimeout(function () { if (FL.pret || H.classList.contains('sans-3d')) etape1(); }, 1300);
    setTimeout(etape1, 2300);
  }
  var bjFait = false;
  function etape1() {
    if (bjFait || !bonjour) return; bjFait = true;
    H.classList.add('bj-1');
    if (FL.pret) FL.intro.debut = performance.now();
    setTimeout(function () { H.classList.add('bj-2'); }, 1450);
    setTimeout(function () { bonjour.remove(); H.classList.remove('bonjour-actif', 'bj-0', 'bj-1', 'bj-2'); lenis && lenis.start(); }, 2150);
  }

  /* ---------- la scène 3D ---------- */
  var repli = function () { H.classList.add('sans-3d'); };
  FL.echec = repli;
  FL.surPret = function () {
    H.classList.add('a-3d');
    if (bonjour && performance.now() - tBonjour >= 1300) etape1();
  };
  var gl = null;
  try { var cv = document.createElement('canvas'); gl = cv.getContext('webgl2') || cv.getContext('webgl'); } catch (x) { gl = null; }
  if (!gl || location.protocol === 'file:' || /[?&]sans3d/.test(location.search)) repli();
  else {
    var s = document.createElement('script'); s.type = 'module'; s.src = '../_commun/flacon3d.js';
    s.onerror = repli; document.body.appendChild(s);
    setTimeout(function () { if (!FL.pret) repli(); }, 9000);
  }
})();
