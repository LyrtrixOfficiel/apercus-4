/* Tapissiers, DA 3D « Le fauteuil » (04/12/2026). Écrit toute la page à partir de window.FICHE (script classique).
   Un cabriolet Louis XV en 3D (scene.js, module ES : la page doit être servie en http ; en file:// ou sans WebGL, une
   photo prend le relais) est le fil du site : au défilement de l'accueil il se défait couche par couche, puis se refait ;
   le savoir-faire le montre en coupe ; le nuancier lui pose un tissu ; la demande part avec ce tissu.
   Adresse : ?sansbonjour, ?calme=1 (aucun mouvement), ?fixe=1 (captures), ?sans3d. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, F = W.FICHE || {}, Q = location.search;
  var CALME = H.classList.contains('calme'), FIXE = /[?&]fixe=1/.test(Q);
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture')) H.classList.add('ouv-tient');
  if (FIXE) H.classList.add('fixe');
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PAL = H.getAttribute('data-palette') || 'chaux', DISP = (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
  var SPE = F.specialites || [];
  var a = function (k) { return SPE.indexOf(k) >= 0; };
  var PRENOM = F.prenom || '', ELLE = F.sexe === 'F';
  var VILLE = F.ville || '', NOM = F.nom || '';
  var metierMin = (F.metier || 'Tapissier').charAt(0).toLowerCase() + (F.metier || 'Tapissier').slice(1);

  /* ---------- l'atelier en 3D selon la palette ---------- */
  var AMB = {
    chaux: { mur: '#e2d9ca', fond: '#d9cfbf', sol: '#8c7458', bois: '#6e4a2e', lumiere: '#fff3e2', tissu: { m: 0, c1: '#2f4a3a', c2: '#d9cdb4', n: 'Velours vert bouteille' } },
    ardoise: { mur: '#c5ccca', fond: '#b9bfbd', sol: '#7d6c59', bois: '#5e4029', lumiere: '#f1f4fa', tissu: { m: 2, c1: '#26344a', c2: '#e4dccb', n: 'Rayures bleu et crème' } },
    ocre: { mur: '#d9bf93', fond: '#cdb48c', sol: '#8a6a48', bois: '#6a4329', lumiere: '#ffe8c8', tissu: { m: 0, c1: '#5b2433', c2: '#d9cdb4', n: 'Velours bordeaux' } },
    noyer: { mur: '#8d7a64', fond: '#5a4d40', sol: '#5e4a36', bois: '#5a3a22', lumiere: '#ffdfb4', jour: 2.6, expo: 0.95, tissu: { m: 4, c1: '#8a4a24', c2: '#d9cdb4', n: 'Cuir cognac' } },
  };
  var amb = AMB[PAL] || AMB.chaux;

  /* ---------- le nuancier ---------- */
  var MATIERES = [
    { k: 'velours', n: 'Velours', m: 0, c: [['vert bouteille', '#2f4a3a', '#d9cdb4'], ['bordeaux', '#5b2433', '#d9cdb4'], ['bleu nuit', '#1f2c4a', '#d9cdb4'], ['moutarde', '#b8862b', '#d9cdb4'], ['vieux rose', '#b0736b', '#d9cdb4']],
      car: 'Profond et doux, il accroche la lumière et change de teinte selon l’angle.', va: 'Bergères, cabriolets, fauteuils de salon, têtes de lit.', sav: 'Il marque un peu au début, là où l’on s’assoit : il se détend ensuite.' },
    { k: 'lin', n: 'Lin', m: 1, c: [['naturel', '#cdbf9f', '#e6dfcf'], ['blanc cassé', '#e4ddcd', '#f1ece2'], ['gris perle', '#a9a69e', '#d8d4cb'], ['sauge', '#8d9a7e', '#d6d9c8'], ['terracotta', '#b5683f', '#e2c2a6']],
      car: 'Mat et frais, avec les petites irrégularités du fil qui font sa vie.', va: 'Chaises, fauteuils légers, coussins, rideaux.', sav: 'Il se froisse un peu : c’est son charme. Mêlé de coton, il bouge moins.' },
    { k: 'rayures', n: 'Rayures', m: 2, c: [['bleu et crème', '#26344a', '#e4dccb'], ['vert et crème', '#2f5a43', '#e8e0cc'], ['rouge et écru', '#8e2c26', '#efe6d2'], ['noir et lin', '#26231f', '#d8cfbd']],
      car: 'Une large bande et deux filets : le grand classique des sièges de style.', va: 'Cabriolets, chaises de salle à manger, banquettes.', sav: 'Les bandes se centrent sur le dossier et tombent droit sur l’assise : il faut un peu plus de métrage.' },
    { k: 'bouclette', n: 'Bouclette', m: 3, c: [['écru', '#e7dfcf', '#a99d86'], ['grège', '#c4b8a2', '#8c806c'], ['anthracite', '#4a4744', '#8a8580'], ['rouille', '#a8562c', '#d9b08c']],
      car: 'Des boucles serrées, en relief, très douces sous la main.', va: 'Fauteuils des années 50 à 70, chauffeuses, poufs.', sav: 'Les griffes d’un chat s’y accrochent : on en parle avant de choisir.' },
    { k: 'cuir', n: 'Cuir', m: 4, c: [['cognac', '#8a4a24', '#d9cdb4'], ['havane', '#5a3420', '#d9cdb4'], ['noir', '#221e1b', '#d9cdb4'], ['vert anglais', '#2c3f30', '#d9cdb4'], ['naturel', '#b07a48', '#d9cdb4']],
      car: 'Il se patine et prend la forme de celui qui s’y assoit, année après année.', va: 'Fauteuils club, Chesterfield, sièges de bureau, banquettes.', sav: 'Il se nourrit une ou deux fois par an, loin des radiateurs.' },
    { k: 'jouy', n: 'Toile de Jouy', m: 5, c: [['rouge', '#8a2f2a', '#efe6d2'], ['bleu', '#2a4a7a', '#efe6d2'], ['vert', '#3b5a44', '#ece4d0'], ['sépia', '#5a4030', '#efe6d2']],
      car: 'Des scènes champêtres d’une seule couleur sur fond écru, un dessin français du XVIIIe siècle.', va: 'Chaises, têtes de lit, rideaux, une chambre entière.', sav: 'Le dessin est grand : on choisit ensemble la scène qui tombe au milieu du dossier.' },
  ];
  var FINITIONS = [['laiton', 'Clous laiton', '#c8a050'], ['bronze', 'Clous vieux bronze', '#6b4c2c'], ['argent', 'Clous argentés', '#b9b6ae'], ['galon', 'Galon', ''], ['sans', 'Sans clous', '']];
  // le tissu de départ : celui de la palette
  var choix = { mi: 0, ci: 0, fin: 'laiton' };
  MATIERES.forEach(function (mt, i) { mt.c.forEach(function (c, j) { if (mt.m === amb.tissu.m && c[1] === amb.tissu.c1) { choix.mi = i; choix.ci = j; } }); });
  if (PAL === 'noyer') choix.fin = 'bronze';
  function nomTissu() { var mt = MATIERES[choix.mi]; return mt.n + ' ' + mt.c[choix.ci][0]; }
  function nomFinition() { for (var i = 0; i < FINITIONS.length; i++) if (FINITIONS[i][0] === choix.fin) return FINITIONS[i][1].toLowerCase(); return ''; }

  /* ---------- l'état partagé avec la scène ---------- */
  var S = W.FAUTEUIL = { ambiance: amb, cible: {}, defait: 0, coupe: 0, garniture: 'crin', tissu: {}, tissuV: 0, defaitForce: null, auto: 0, glisser: false };
  function poserTissu() {
    var mt = MATIERES[choix.mi], c = mt.c[choix.ci];
    S.tissu = { m: mt.m, c1: c[1], c2: c[2], fin: choix.fin }; S.tissuV++;
  }
  poserTissu();

  /* ---------- photos ---------- */
  var PH = F.ph || {};
  var PRO = (F.photosPro || []).slice();
  function src(k, petit) { return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  // une photo pour un emplacement : opts.pro = rang de la photo du professionnel à mettre à la place (si la fiche en a)
  function photo(k, opts) {
    opts = opts || {};
    var pro = typeof opts.pro === 'number' && opts.pro < PRO.length ? PRO[opts.pro] : null;
    var s = pro ? pro.replace(/\.webp$/, '-800.webp') : src(k, true), g = pro ? pro : src(k);
    var alt = opts.alt || '';
    return '<figure class="' + (opts.cls || '') + ' app-ph"><img src="' + e(s) + '" srcset="' + e(s) + ' 800w, ' + e(g) + ' 1600w" sizes="(max-width: 1023px) 90vw, 40vw" alt="' + e(alt) + '" loading="lazy" decoding="async">' +
      (!pro && opts.illus !== false ? '<span class="illus">photo d’illustration</span>' : '') + (opts.leg ? '<figcaption>' + opts.leg + '</figcaption>' : '') + '</figure>';
  }
  var telBrut = function (t) { return String(t || '').replace(/[^0-9+]/g, ''); };
  var MOB = F.mobile || '', FIXE_T = F.fixe || '', MAIL = F.mail || '';
  var TEL = MOB || FIXE_T;
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<span class="fl" aria-hidden="true">→</span>';
  // un titre dont les mots ne se coupent jamais
  function mots(t) { return e(t).split(' ').map(function (m) { return '<span class="mot">' + m + '</span>'; }).join(' '); }

  /* ---------- les prises de vue (la caméra et l'état du fauteuil) ---------- */
  // az, el en degrés ; dist en mètres ; x, y, z : le point visé ; dx, dy : décalage du cadre (fraction de l'écran) ;
  // defait : couches retirées (0 à 5) ; coupe : 1 pour le fauteuil en coupe ; auto : rotation lente (degrés par seconde).
  var POSES = {
    heros: { az: 24, el: 9, dist: 1.95, y: 0.5, dx: 0.2 },
    herosB: { az: 30, el: 7, dist: 3.5, y: 0.46, dx: 0, dy: 0.21 },
    tissu: { az: 4, el: 15, dist: 1.8, y: 0.5, dx: 0.2, defait: 0 },
    toile: { az: -42, el: 22, dist: 1.72, y: 0.5, dx: 0.2, defait: 1 },
    crin: { az: -84, el: 30, dist: 1.66, y: 0.46, dx: 0.2, defait: 2 },
    ressorts: { az: -128, el: 40, dist: 1.56, y: 0.42, dx: 0.2, defait: 3 },
    sangles: { az: -172, el: 34, dist: 1.66, y: 0.46, dx: 0.2, defait: 4 },
    carcasse: { az: -228, el: 16, dist: 1.85, y: 0.48, dx: 0.2, defait: 5 },
    refait: { az: -336, el: 9, dist: 1.95, y: 0.5, dx: 0.2, defait: 0 },
    coupe: { az: -90, el: 7, dist: 1.7, y: 0.52, dx: 0.2, coupe: 1 },
    coupeAssise: { az: -88, el: 10, dist: 0.95, y: 0.41, z: 0.0, dx: 0.2, coupe: 1 },
    coupeLoin: { az: -62, el: 14, dist: 2.0, y: 0.5, dx: 0.2, coupe: 1 },
    pied: { az: 32, el: 3, dist: 0.92, x: 0.12, y: 0.25, z: 0.1, dx: 0.2 },
    maison: { az: 14, el: 6, dist: 2.9, x: 0.45, y: 0.95, z: -1.3, dx: 0.18 },
    nuancier: { az: 18, el: 12, dist: 1.85, y: 0.5, dx: 0.22, auto: 5, glisser: 1 },
    demande: { az: -26, el: 10, dist: 1.95, y: 0.5, dx: 0.22, glisser: 1 },
  };
  var CHAMPS = ['az', 'el', 'dist', 'x', 'y', 'z', 'dx', 'dy', 'defait', 'coupe', 'auto'];
  var DEF = { az: 24, el: 10, dist: 2, x: 0, y: 0.5, z: 0, dx: 0, dy: 0, defait: 0, coupe: 0, auto: 0 };

  /* ================================================================== la page */
  var nav = [['atelier', 'L’atelier', 'l’accueil'], ['savoir-faire', 'Le savoir-faire', 'en coupe'], ['sieges', 'Les sièges', 'et la maison'], ['tissus', 'Les tissus', 'le nuancier'], ['siege', 'Votre siège', 'la demande']];
  var lieu = VILLE + (F.dans ? ', ' + F.dans : '');
  var titreTel = TEL ? '<a class="bt" href="tel:' + telBrut(TEL) + '">' + e(TEL) + '</a>' : '';

  function heros() {
    var acc = PRENOM ? e(PRENOM) + ' refait vos fauteuils, canapés et chaises, de la carcasse au tissu, à ' + e(VILLE) + ' et autour.'
      : 'Fauteuils, canapés, chaises : vos sièges refaits de la carcasse au tissu, à ' + e(VILLE) + ' et autour.';
    return '<section class="heros" data-pose="' + (DISP === 'b' ? 'herosB' : 'heros') + '"><div class="col">' +
      '<div><p class="surt app">' + e(F.metier || 'Tapissier') + ' à <b>' + e(VILLE) + '</b></p><h1 class="app" style="--d:1">' + mots(NOM) + '</h1></div>' +
      '<div><p class="accroche app" style="--d:2">' + acc + '</p><div class="actions app" style="--d:3"><a class="bt plein" href="#siege" data-page="siege">Parlez-moi de votre siège ' + FL + '</a>' + titreTel + '</div></div>' +
      '</div><p class="indice app" style="--d:4"><i></i>Défilez : le fauteuil se défait</p></section>';
  }
  var COUCHES = [
    { pose: 'tissu', n: 'Le tissu', s: 'La couverture', t: 'C’est lui qu’on voit, et pourtant il se choisit en dernier. Velours, lin, rayures, cuir, toile de Jouy : il se coupe, se centre sur le dossier, se tend sans un pli, puis se cloue ou se borde d’un galon.',
      r: 'il est usé aux accoudoirs, passé par le soleil, taché.', l: ['tissus', 'Poser un tissu sur le fauteuil'] },
    { pose: 'toile', n: 'La toile blanche', s: 'La mise en blanc', t: 'Une toile de coton tendue sur la garniture. C’est elle qui donne au siège sa forme définitive, ses arêtes, son bombé : le tissu n’a plus qu’à la suivre.',
      r: 'jamais. Mais sans elle, le tissu se déforme et s’use deux fois plus vite.', l: ['savoir-faire', 'Voir le fauteuil en coupe'] },
    { pose: 'crin', n: 'Le crin', s: 'La garniture', t: 'Du crin animal cardé, piqué et cousu en bordure pour tenir les arêtes : il garde son galbe pendant des décennies et se retravaille. Ou une mousse, plus rapide à poser et plus douce pour le budget.',
      r: 'l’assise s’est tassée, on sent le bois sur les bords.', bascule: 1 },
    { pose: 'ressorts', n: 'Les ressorts', s: 'Le guindage', t: 'Des ressorts d’acier cousus sur les sangles, puis noués entre eux à la ficelle, un par un, pour qu’ils travaillent ensemble. C’est le confort profond des bergères et des canapés.',
      r: 'ça grince, un ressort pique sous l’assise, on penche d’un côté.', l: ['sieges', 'Canapés, bergères, chaises'] },
    { pose: 'sangles', n: 'Les sangles', s: 'Le sanglage', t: 'Des bandes de jute tendues à la pince et clouées sur la ceinture, croisées comme un tissage. Tout le reste repose dessus.',
      r: 'l’assise s’est creusée, on s’enfonce.' },
    { pose: 'carcasse', n: 'La carcasse', s: 'Le bois', t: 'On recolle les assemblages qui jouent, on rebouche les trous des anciens clous, on garde les moulures et les sculptures. Une carcasse saine repart pour des générations.',
      r: 'le siège bouge, il craque quand on s’assoit.', l: ['sieges', 'Les sièges de style'] },
  ];
  function chapCouche(c, i) {
    var lien = c.l ? '<a class="lien app" style="--d:4" href="#' + c.l[0] + '" data-page="' + c.l[0] + '">' + e(c.l[1]) + ' ' + FL + '</a>' : '';
    var bas = c.bascule ? '<div class="app" style="--d:4"><p class="legende" id="lg-bascule">Dans le fauteuil :</p><div class="bascule" role="group" aria-labelledby="lg-bascule"><button type="button" data-garn="crin" aria-pressed="true">Crin et ressorts</button><button type="button" data-garn="mousse" aria-pressed="false">Mousse</button></div></div>' : '';
    var ph = (PH.couches || [])[i];
    return '<section class="chap" data-pose="' + c.pose + '"><div class="col">' +
      '<p class="couche-n app"><b>' + (i + 1) + '</b> sur 6, sous le tissu : ' + e(c.s.toLowerCase()) + '</p>' +
      '<h2 class="titre app" style="--d:1">' + mots(c.n) + '</h2>' +
      '<p class="gros app" style="--d:2">' + e(c.t) + '</p>' +
      '<p class="remarque app" style="--d:3"><b>Vous le remarquez quand</b>' + e(c.r) + '</p>' + bas + lien +
      (ph ? '<div class="ph-couche app" style="--d:5">' + photo(ph, { pro: false, illus: false }) + '<p class="legende">' + e(c.s) + ', à l’atelier.<br>Photo d’illustration.</p></div>' : '') +
      '</div></section>';
  }
  function pageAtelier() {
    var h = heros();
    h += '<section class="chap court" data-pose="tissu"><div class="col"><p class="surt app">Sous le tissu</p><h2 class="titre app" style="--d:1">' + mots('Un fauteuil, c’est six couches.') + '</h2>' +
      '<p class="gros app" style="--d:2">Défilez : on les retire une à une, comme à l’atelier, jusqu’au bois. Puis on remonte tout.</p></div></section>';
    COUCHES.forEach(function (c, i) { h += chapCouche(c, i); });
    h += '<section class="chap" data-pose="refait"><div class="col"><p class="surt app">Puis tout se refait, dans l’ordre</p><h2 class="titre app" style="--d:1">' + mots('Le même fauteuil, pour cinquante ans de plus.') + '</h2>' +
      '<p class="gros app" style="--d:2">Sangles, ressorts, crin, toile blanche, tissu : chaque couche refaite dans les règles, et le siège retrouve sa tenue d’origine.</p>' +
      '<div class="actions app" style="--d:3"><a class="bt plein" href="#siege" data-page="siege">Parlez-moi de votre siège ' + FL + '</a></div></div></section>';
    // refaire plutôt que racheter
    var R = PH.refaire || [];
    h += '<section class="plein-cadre" data-plein><div class="deux"><div><p class="surt app">Refaire plutôt que racheter</p><h2 class="titre app" style="--d:1">' + mots('Un vieux siège est souvent mieux construit qu’un neuf.') + '</h2>' +
      '<ul class="raisons"><li class="app" style="--d:2"><b>Le bois est déjà là.</b><span>Hêtre, noyer, chêne massif, assemblé à tenons et mortaises : c’est la partie la plus chère d’un siège, et elle se garde.</span></li>' +
      '<li class="app" style="--d:3"><b>Le confort se refait à neuf.</b><span>Sangles, ressorts, garniture : tout ce qui fatigue est remplacé, rien n’est caché sous un nouveau tissu.</span></li>' +
      '<li class="app" style="--d:4"><b>Il reste le vôtre.</b><span>Le fauteuil de la grand-mère, la chaise chinée : sa forme et son histoire, avec le tissu que vous aimez aujourd’hui.</span></li></ul></div>' +
      '<div class="mosaique">' + (R[0] ? photo(R[0], { pro: 0 }) : '') + (R[1] ? photo(R[1], { pro: 1 }) : '') + (R[2] ? photo(R[2], { pro: 2 }) : '') + '</div></div></section>';
    // l'atelier : ses mots, ses infos
    h += '<section class="plein-cadre" data-plein id="atelier-infos"><p class="surt app">L’atelier</p>';
    if (F.description) h += '<p class="mots app" style="--d:1">' + e(F.description) + '</p><p class="legende app" style="--d:2">' + e(PRENOM ? PRENOM + ', ' + NOM : NOM) + '</p>';
    else h += '<h2 class="titre app" style="--d:1">' + mots(NOM + ', à ' + VILLE) + '</h2><div class="attente app" style="--d:2"><b>Ici, quelques mots sur votre atelier.</b>Comment vous avez appris le métier, ce que vous aimez refaire, ce qui vous distingue : avec vos mots.</div>';
    h += '<div class="infos">' + infos() + '</div>';
    if (PRO.length) {
      h += '<h3 class="titre moyen app" style="margin-top:9vh">' + mots('L’atelier, en vrai') + '</h3><div class="galerie">';
      for (var i = 0; i < Math.min(PRO.length, 12); i++) h += photo('', { pro: i, alt: 'Photo de l’atelier ' + NOM });
      h += '</div>';
    }
    h += '</section>';
    return h;
  }
  function infos() {
    var zone = (F.communes && F.communes.length) ? '<p>' + e(VILLE) + ', ' + F.communes.map(e).join(', ') + '.</p>' : '<p>' + e(VILLE) + ' et autour.</p><p class="note">Ici, les communes où vous vous déplacez.</p>';
    var joindre = (MOB ? '<p><a href="tel:' + telBrut(MOB) + '">' + e(MOB) + '</a></p>' : '') + (FIXE_T ? '<p><a href="tel:' + telBrut(FIXE_T) + '">' + e(FIXE_T) + '</a></p>' : '') +
      (MAIL ? '<p><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></p>' : '') +
      (F.instagram ? '<p><a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a></p>' : '') + (F.facebook ? '<p><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a></p>' : '');
    if (!joindre) joindre = '<p class="note">Ici, votre téléphone et votre adresse mail.</p>';
    return '<div class="app"><h3>Où</h3><p>' + e(lieu) + '</p><p class="note">Ici, l’adresse de l’atelier.</p></div>' +
      '<div class="app" style="--d:1"><h3>Jusqu’où</h3>' + zone + '</div>' +
      '<div class="app" style="--d:2"><h3>Me joindre</h3>' + joindre + '<p class="note">Ici, vos horaires.</p></div>';
  }
  function pageSavoir() {
    var h = '<section class="chap" data-pose="coupe" style="min-height:calc(100vh - var(--haut))"><div class="col"><p class="surt app">Le savoir-faire</p><h1 class="titre app" style="--d:1">' + mots('Le fauteuil, en coupe.') + '</h1>' +
      '<p class="gros app" style="--d:2">Voici ce qu’il y a dans l’épaisseur d’une assise refaite dans les règles, de haut en bas.</p>' +
      '<ul class="legende-coupe app" style="--d:3">' +
      '<li><i style="background:' + e(MATIERES[choix.mi].c[choix.ci][1]) + '" data-ech-tissu></i><span><b>Le tissu</b>, tendu et cloué</span></li>' +
      '<li><i style="background:#dcd4c4"></i><span><b>La toile blanche</b>, qui donne la forme</span></li>' +
      '<li><i style="background:#2a241e"></i><span><b>Le crin</b>, piqué en bordure</span></li>' +
      '<li><i style="background:#3a3733"></i><span><b>Les ressorts</b>, noués à la ficelle</span></li>' +
      '<li><i style="background:#9a7445"></i><span><b>Les sangles</b> de jute, croisées</span></li>' +
      '<li><i style="background:' + e(amb.bois) + '"></i><span><b>La carcasse</b> de bois</span></li></ul></div></section>';
    h += '<section class="chap" data-pose="coupeAssise"><div class="col"><p class="surt app">Traditionnelle ou mousse ?</p><h2 class="titre app" style="--d:1">' + mots('Deux façons de refaire une assise.') + '</h2>' +
      '<div class="app" style="--d:2"><div class="bascule" role="group" aria-label="Garniture du fauteuil"><button type="button" data-garn="crin" aria-pressed="true">Traditionnelle</button><button type="button" data-garn="mousse" aria-pressed="false">Mousse</button></div></div>' +
      '<div class="compare app" style="--d:3"><div data-cote="crin" class="choisi"><h3>Traditionnelle</h3><ul><li>Sangles, ressorts guindés, crin, toile.</li><li>Un confort qui épouse, un galbe d’époque.</li><li>Se répare et se refait, couche par couche.</li><li>Plus d’heures d’atelier.</li></ul></div>' +
      '<div data-cote="mousse"><h3>Mousse</h3><ul><li>Une mousse découpée à la forme, une ouate, la toile.</li><li>Un confort net et régulier.</li><li>Plus rapide à poser, plus doux pour le budget.</li><li>Elle se tasse plus tôt que le crin.</li></ul></div></div>' +
      '<p class="note app" style="--d:4">Pour un siège de style, la traditionnelle respecte son époque. Pour une chaise de tous les jours, la mousse est souvent un bon choix : on en parle au devis.</p></div></section>';
    h += '<section class="chap" data-pose="coupeLoin"><div class="col"><p class="surt app">À l’atelier</p><h2 class="titre app" style="--d:1">' + mots('Ce qui se passe, du devis à la livraison.') + '</h2>' +
      '<div class="bon app" style="--d:2"><h3>Bon d’atelier</h3><ol>' +
      ['<b>Le devis</b>, sur photo ou en voyant le siège.', '<b>Le dégarnissage</b> : tout est retiré, jusqu’au bois.', '<b>La carcasse</b> recollée, les trous rebouchés.', '<b>La garniture</b>, traditionnelle ou mousse.', '<b>La couverture</b> : le tissu tendu, centré, sans un pli.', '<b>La finition</b> : clous, galon ou passepoil.']
        .map(function (t, i) { return '<li style="--i:' + i + '"><span>' + t + '</span></li>'; }).join('') + '</ol></div></div></section>';
    var S2 = PH.savoir || [];
    h += '<section class="plein-cadre" data-plein><div class="deux"><div><p class="surt app">Les questions qu’on me pose</p><h2 class="titre app" style="--d:1">' + mots('Avant de confier un siège.') + '</h2>' +
      '<div class="questions app" style="--d:2">' +
      q('Combien de temps faut-il ?', 'Cela dépend du siège, de la réfection et du tissu : je vous donne un délai avec le devis.') +
      q('Combien ça coûte ?', 'Chaque siège est différent : le prix dépend de son état, de la façon de le refaire et du métrage de tissu. ' + (TEL ? 'Le plus simple : une photo envoyée au ' + e(TEL) + '.' : 'Le plus simple : une photo du siège.')) +
      q('Puis-je apporter mon tissu ?', 'Oui, à condition qu’il soit un tissu d’ameublement. Sinon, on le choisit ensemble parmi les échantillons de l’atelier.') +
      q('Faut-il tout refaire ?', 'Pas toujours. Si les sangles et les ressorts sont sains, on peut ne refaire que le dessus. Le dégarnissage dit la vérité : je vous montre ce que je trouve.') +
      q('Venez-vous chercher le siège ?', 'Ici, vos conditions d’enlèvement et de livraison.') +
      '</div></div><div class="mosaique">' + (S2[0] ? photo(S2[0]) : '') + (S2[1] ? photo(S2[1]) : '') + '</div></div></section>';
    return h;
  }
  function q(t, r) { return '<details><summary>' + e(t) + '</summary><p>' + r + '</p></details>'; }
  function pageSieges() {
    var h = '<section class="chap" data-pose="pied" style="min-height:calc(100vh - var(--haut))"><div class="col"><p class="surt app">Les sièges</p><h1 class="titre app" style="--d:1">' + mots('Tout ce qui s’assoit, et un peu plus.') + '</h1>' +
      '<p class="gros app" style="--d:2">Le fauteuil de famille, le canapé du salon, les chaises de la salle à manger : chaque siège se refait selon son époque et la vie qu’il mène.</p>' +
      '<a class="lien app" style="--d:3" href="#tissus" data-page="tissus">Lui choisir un tissu ' + FL + '</a></div></section>';
    var SG = PH.sieges || {};
    var lignes = [
      ['fauteuils', 'Fauteuils et bergères', 'Cabriolets, bergères, crapauds, Voltaire : la réfection complète ou seulement le dessus.', true, 'sieges'],
      ['canapes', 'Canapés et banquettes', 'Les grandes pièces : assises refaites, coussins regarnis, recouverture.', true, 'canapes'],
      ['chaises', 'Chaises', 'Une chaise ou toute la série : garniture à plat, galettes, assises à recouvrir.', true, ''],
      ['style', 'Sièges de style', 'Louis XV, Louis XVI, Directoire, Napoléon III : la garniture d’époque, dans les règles.', a('style'), 'style'],
      ['cuir', 'Le cuir', 'Fauteuils club, Chesterfield, sièges de bureau : recouvrir ou restaurer.', a('cuir'), 'cuir'],
      ['maison', 'Têtes de lit, rideaux, coussins', 'Le même tissu ailleurs dans la maison.', a('tetes-de-lit') || a('rideaux'), ''],
    ];
    h += '<section class="plein-cadre" data-plein><p class="surt app">À refaire</p><h2 class="titre app" style="--d:1">' + mots(SPE.length ? 'Ce que je refais.' : 'Ce qu’un tapissier refait.') + '</h2><ul class="liste-sieges">';
    var vide = false;
    lignes.forEach(function (l, i) {
      if (!l[3]) { vide = true; return; }
      var chez = SPE.length && (l[4] && a(l[4]) || (l[0] === 'maison' && (a('tetes-de-lit') || a('rideaux')))) ? '<span class="chez">Une spécialité de l’atelier</span>' : '';
      h += '<li class="app"><div><h3>' + mots(l[1]) + '</h3>' + chez + '</div><p>' + e(l[2]) + '</p>' + (SG[l[0]] ? photo(SG[l[0]], { alt: l[1] }) : '') + '</li>';
    });
    if (vide) h += '<li class="vide app"><div><h3>' + mots('Et vos autres travaux') + '</h3></div><p>Sièges de style, cuir, têtes de lit, rideaux : ici, ce que vous proposez aussi.</p><figure>Ici, une de vos réalisations</figure></li>';
    h += '</ul></section>';
    // la maison : la caméra se tourne vers la tête de lit et le rideau, qui portent le tissu choisi
    var mais = a('tetes-de-lit') || a('rideaux');
    h += '<section class="chap" data-pose="maison"><div class="col"><p class="surt app">Pour la maison</p><h2 class="titre app" style="--d:1">' + mots(mais ? 'Le même tissu, ailleurs dans la maison.' : 'Et si le tissu allait plus loin ?') + '</h2>' +
      '<p class="gros app" style="--d:2">' + (mais ? 'Une tête de lit garnie, des rideaux qui tombent droit, des coussins assortis : dans l’atelier, la tête de lit et le rideau portent le tissu que vous avez choisi pour le fauteuil.'
        : 'Dans l’atelier, la tête de lit et le rideau portent le tissu choisi pour le fauteuil. Ici, ce que vous faites aussi pour la maison, si vous le proposez.') + '</p>' +
      '<p class="choix-nom app" style="--d:3" data-nom-tissu>' + e(nomTissu()) + '</p><a class="lien app" style="--d:4" href="#tissus" data-page="tissus">Changer de tissu ' + FL + '</a></div></section>';
    var G = PH.galerie || [];
    h += '<section class="plein-cadre" data-plein><p class="surt app">Réalisations</p><h2 class="titre app" style="--d:1">' + mots(PRO.length ? 'Sortis de l’atelier.' : 'Ici, vos réalisations.') + '</h2>' +
      (PRO.length ? '' : '<p class="note app" style="--d:2">Les photos ci-dessous sont des photos d’illustration : elles laisseront la place aux vôtres.</p>') + '<div class="galerie">';
    G.forEach(function (k, i) { h += photo(k, { illus: false, pro: i }); });
    h += '</div></section>';
    return h;
  }
  function pageTissus() {
    var mt = MATIERES[choix.mi];
    var h = '<section class="chap" data-pose="nuancier" style="min-height:calc(100vh - var(--haut))"><div class="col"><p class="surt app">Les tissus</p><h1 class="titre app" style="--d:1">' + mots('Posez un tissu sur le fauteuil.') + '</h1>' +
      '<p class="choix-nom app" style="--d:2" data-nom-tissu aria-live="polite">' + e(nomTissu()) + '</p>' +
      '<div class="nuancier app" style="--d:3" role="group" aria-label="Matière">' + MATIERES.map(function (m, i) {
        return '<button type="button" data-mat="' + i + '" aria-pressed="' + (i === choix.mi) + '"><span class="ech" style="background:' + ech(m.m, m.c[0][1], m.c[0][2]) + '"></span>' + e(m.n) + '</button>';
      }).join('') + '</div>' +
      '<div class="teintes app" style="--d:4" role="group" aria-label="Couleur"></div>' +
      '<div class="finitions app" style="--d:5" role="group" aria-label="Finition">' + FINITIONS.map(function (f) {
        return '<button type="button" class="puce" data-fin="' + f[0] + '" aria-pressed="' + (f[0] === choix.fin) + '">' + (f[2] ? '<i style="background:' + f[2] + '"></i>' : '') + e(f[1]) + '</button>';
      }).join('') + '</div>' +
      '<div class="fiche-tissu app" style="--d:6"><div><b>Son caractère</b><span data-f="car">' + e(mt.car) + '</span></div><div><b>Il va bien sur</b><span data-f="va">' + e(mt.va) + '</span></div><div><b>À savoir</b><span data-f="sav">' + e(mt.sav) + '</span></div></div>' +
      '<p class="glisser app" style="--d:7">Glissez sur le fauteuil pour le faire tourner. <a class="lien" href="#siege" data-page="siege">Ce tissu part avec votre demande ' + FL + '</a></p></div></section>';
    var C = PH.conseil || [];
    h += '<section class="plein-cadre" data-plein><div class="deux"><div class="mosaique">' + (C[0] ? photo(C[0]) : '') + (C[1] ? photo(C[1]) : '') + '</div>' +
      '<div><p class="surt app">Le conseil</p><h2 class="titre app" style="--d:1">' + mots('Un tissu se choisit avec la vie du siège.') + '</h2>' +
      '<ul class="raisons"><li class="app" style="--d:2"><b>Qui s’y assoit ?</b><span>Des enfants, un chien, un chat : certains tissus tiennent bien mieux que d’autres au frottement et aux griffes.</span></li>' +
      '<li class="app" style="--d:3"><b>Où est-il ?</b><span>Près d’une fenêtre, les couleurs passent : on choisit des teintes et des fibres qui supportent la lumière.</span></li>' +
      '<li class="app" style="--d:4"><b>Quel siège ?</b><span>Un motif se centre, une rayure tombe droit, un velours a un sens : chaque siège a ses tissus.</span></li></ul>' +
      '<p class="note app" style="--d:5">Les tissus de cette page sont dessinés par le site pour donner une idée : les vrais échantillons se touchent à l’atelier.</p></div></div></section>';
    return h;
  }
  function pageSiege() {
    var types = [['fauteuil', 'Un fauteuil'], ['bergere', 'Une bergère'], ['chaise', 'Des chaises'], ['canape', 'Un canapé'], ['tete', 'Une tête de lit'], ['autre', 'Autre chose']];
    var maux = [['creuse', 'L’assise s’est creusée', 4], ['grince', 'Ça grince, ça pique', 3], ['use', 'Le tissu est usé', 0], ['bois', 'Le bois bouge', 5], ['change', 'Juste changer de tissu', 0]];
    var puces = function (nom, l, type) {
      return '<div class="puces">' + l.map(function (x) { return '<label class="puce"><input type="' + type + '" name="' + nom + '" value="' + x[0] + '"' + (x[2] != null ? ' data-couche="' + x[2] + '"' : '') + '>' + e(x[1]) + '</label>'; }).join('') + '</div>';
    };
    var h = '<section class="chap" data-pose="demande" style="min-height:calc(100vh - var(--haut));align-items:flex-start"><div class="col"><p class="surt app">Votre siège</p><h1 class="titre app" style="--d:1">' + mots('Un devis, en quelques choix.') + '</h1>' +
      '<form class="demande app" style="--d:2" onsubmit="return false">' +
      '<fieldset><legend>Quel siège ?</legend>' + puces('type', types, 'radio') + '</fieldset>' +
      '<fieldset><legend>Ce qui ne va plus</legend>' + puces('maux', maux, 'checkbox') + '</fieldset>' +
      '<fieldset><legend>La réfection</legend>' + puces('refection', [['trad', 'Traditionnelle'], ['mousse', 'Mousse'], ['conseil', 'Conseillez-moi']], 'radio') + '</fieldset>' +
      '<fieldset><legend>Le tissu</legend><div class="tissu-choisi"><span class="ech" data-ech-choix></span><span><b data-nom-tissu>' + e(nomTissu()) + '</b><br><small data-nom-fin>' + e(nomFinition()) + '</small></span><a href="#tissus" data-page="tissus">Changer</a></div>' +
      puces('tissu', [['site', 'Celui-ci'], ['mien', 'J’ai mon tissu'], ['conseil', 'Conseillez-moi']], 'radio') + '</fieldset>' +
      '<div class="champs"><label>Votre prénom<input name="prenom" autocomplete="given-name"></label><label>Votre commune<input name="commune" autocomplete="address-level2"></label></div>' +
      '<label class="case"><input type="checkbox" name="photo" checked> Je vous envoie une photo du siège juste après</label>' +
      '<div class="etiquette" aria-live="polite"><span class="num">Bon pour ' + e(TEL || NOM) + '</span><span data-message></span></div>' +
      '<div class="envoi">' + (MOB ? '<a class="bt plein" data-sms href="#">Envoyer par SMS ' + FL + '</a>' : '') + (MAIL ? '<a class="bt" data-mail href="#">Par mail</a>' : '') +
      (TEL ? '<a class="bt" href="tel:' + telBrut(TEL) + '">Appeler</a>' : '') + '</div>' +
      (!MOB && !MAIL ? '<div class="attente"><b>Ici, votre numéro et votre adresse mail.</b>La demande partira vers vous par SMS ou par mail.</div>' : '') +
      '</form></div></section>';
    h += '<section class="plein-cadre" data-plein><p class="surt app">En pratique</p><h2 class="titre app" style="--d:1">' + mots(NOM) + '</h2><div class="infos">' + infos() + '</div></section>';
    return h;
  }
  // l'échantillon en CSS (le vrai tissu est sur le fauteuil, en 3D)
  function ech(m, c1, c2) {
    var cl = function (c, p) { return 'color-mix(in srgb, ' + c + ' ' + p + '%, white)'; }, fo = function (c, p) { return 'color-mix(in srgb, ' + c + ' ' + p + '%, black)'; };
    if (m === 0) return 'radial-gradient(120% 90% at 30% 15%, ' + cl(c1, 72) + ', ' + c1 + ' 55%, ' + fo(c1, 72) + ')';
    if (m === 1) return 'repeating-linear-gradient(0deg, rgba(255,255,255,.12) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 1px, transparent 1px 4px), ' + c1;
    if (m === 2) return 'repeating-linear-gradient(90deg, ' + c1 + ' 0 10px, ' + c2 + ' 10px 12.5px, ' + c1 + ' 12.5px 13.5px, ' + c2 + ' 13.5px 16px, ' + c1 + ' 16px 17px, ' + c2 + ' 17px 27px)';
    if (m === 3) return 'radial-gradient(circle, ' + cl(c1, 70) + ' 0 1.6px, transparent 2.2px) 0 0 / 6px 6px, radial-gradient(circle, ' + fo(c1, 85) + ' 0 1.6px, transparent 2.2px) 3px 3px / 6px 6px, ' + c1;
    if (m === 4) return 'radial-gradient(130% 120% at 25% 20%, ' + cl(c1, 75) + ', ' + c1 + ' 50%, ' + fo(c1, 62) + ')';
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><g fill='none' stroke='" + c1 + "' stroke-width='1.3'><path d='M14 46q2-14 0-22M8 24q6-14 14-2 8-10 10 6-4 8-12 4-10 4-12-8z'/><path d='M38 20q8-6 14 0-4 6-14 0zM40 44h14v-8h-14zM38 37l9-7 9 7'/></g></svg>";
    return "url('data:image/svg+xml," + encodeURIComponent(svg.replace(/'/g, '"')) + "') 0 0 / 30px 30px, " + c2;
  }

  function pied() {
    var pages = nav.map(function (n) { return '<li><a href="#' + n[0] + '" data-page="' + n[0] + '">' + e(n[1]) + '</a></li>'; }).join('');
    return '<footer class="pied"><p class="grand">' + mots(NOM) + '</p><div class="pied-grille">' +
      '<div><h3>' + e(F.metier || 'Tapissier') + '</h3><p>' + e(lieu) + '</p>' + (TEL ? '<p><a href="tel:' + telBrut(TEL) + '">' + e(TEL) + '</a></p>' : '') + (MAIL ? '<p><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></p>' : '') +
      (F.creation ? '<p>Atelier ouvert en ' + e(F.creation) + '.</p>' : '') + (F.siret ? '<p>SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
      '<div><h3>Le site</h3><ul>' + pages + '</ul></div>' +
      '<div><h3>Et d’autres pages</h3><p class="pages-plus">Ce site peut avoir autant de pages qu’il vous faut. Par exemple : avant et après, les tissus de l’atelier, le cuir, les rideaux sur mesure, vos tarifs, la restauration des sièges de style.</p></div></div>' +
      '<p class="credits">Photos d’illustration : Pexels' + (F.credits && F.credits.length ? ' (' + F.credits.map(e).join(', ') + ')' : '') + '. Le fauteuil et l’atelier en 3D sont dessinés par le site : ce ne sont pas les vôtres. Tissus dessinés par le site.</p>' +
      '<div class="pied-bas"><span>Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></footer>' +
      '<p class="maquette-plait">Cette maquette vous plaît ? <b>Répondez simplement au message.</b></p>';
  }

  var html = '<div id="scene" aria-hidden="true"></div><div class="repli" aria-hidden="true"><img src="' + src(PH.repli || 'fauteuil-04') + '" alt=""></div><div class="voile" aria-hidden="true"></div>' +
    '<div class="bande"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete"><a class="marque" href="#atelier" data-page="atelier"><b>' + e(NOM) + '</b><small>' + e(F.metier || 'Tapissier') + ', ' + e(VILLE) + '</small></a>' +
    '<nav class="nav" id="nav" aria-label="Pages">' + nav.map(function (n) { return '<a href="#' + n[0] + '" data-page="' + n[0] + '">' + e(n[1]) + '<small>' + e(n[2]) + '</small></a>'; }).join('') +
    (TEL ? '<a class="bt plein menu-tel" href="tel:' + telBrut(TEL) + '">' + e(TEL) + '</a>' : '') + '</nav>' +
    '<a class="bt plein" href="#siege" data-page="siege">Parlez-moi de votre siège</a><button class="bt menu-bt" type="button" aria-expanded="false" aria-controls="nav">Menu</button></header>' +
    '<main id="contenu">' +
    '<div class="page" id="p-atelier">' + pageAtelier() + '</div>' +
    '<div class="page" id="p-savoir-faire">' + pageSavoir() + '</div>' +
    '<div class="page" id="p-sieges">' + pageSieges() + '</div>' +
    '<div class="page" id="p-tissus">' + pageTissus() + '</div>' +
    '<div class="page" id="p-siege">' + pageSiege() + '</div>' +
    pied() + '</main>' +
    '<div class="passage" aria-hidden="true"><div class="etiquette"><span class="num"></span><b></b></div></div>' +
    (H.classList.contains('ouverture') ? '<div class="ouv" id="ouv" aria-hidden="true"></div>' : '');
  D.body.insertAdjacentHTML('afterbegin', html);
  // 10/12 : typographie (jamais de « ? » ou de « : » seul en début de ligne) et questions qui s'ouvrent en glissant
  (function (racine) {
    var tw = D.createTreeWalker(racine, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) { var t = n.nodeValue; if (/ [?!:;»]|« /.test(t) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) n.nodeValue = t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  })(D.body);
  Array.prototype.forEach.call(D.querySelectorAll('.questions details'), function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (ev) {
      ev.preventDefault(); if (d.__anim) return;
      var debut = d.offsetHeight, fin;
      if (d.open) { d.classList.add('ferme'); fin = s.offsetHeight + 1; } else { d.open = true; fin = d.offsetHeight; }
      d.__anim = 1; d.style.overflow = 'hidden'; d.style.height = debut + 'px'; d.offsetHeight;
      d.style.transition = 'height .65s cubic-bezier(.4, 0, .2, 1)'; d.style.height = fin + 'px';
      setTimeout(function () { if (d.classList.contains('ferme')) { d.open = false; d.classList.remove('ferme'); } d.style.height = d.style.overflow = d.style.transition = ''; d.__anim = 0; if (lenis) lenis.resize(); }, 680);
    });
  });

  /* ================================================================== le défilement et la caméra */
  var lenis = null;
  if (W.Lenis && !CALME) lenis = new W.Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
  var SY = W.scrollY || 0, VH = W.innerHeight, PORTRAIT = W.innerWidth < 1024;
  var PAGE = '', ancres = [], pleins = [], OUVRE = H.classList.contains('ouverture');
  function mesurer() {
    VH = W.innerHeight; PORTRAIT = W.innerWidth < 1024;
    var pg = $('#p-' + PAGE); if (!pg) return;
    var y0 = W.scrollY || 0;
    ancres = [];
    $$('[data-pose]', pg).forEach(function (el) {
      var r = el.getBoundingClientRect(), top = r.top + y0, h = r.height, c = top + h / 2 - VH / 2, tient = h * 0.16;
      var p = POSES[el.getAttribute('data-pose')];
      if (el.classList.contains('heros') || el === pg.firstElementChild) { ancres.push({ y: -1e5, p: p }); ancres.push({ y: Math.max(0, c + tient), p: p }); }
      else { ancres.push({ y: c - tient, p: p }); ancres.push({ y: c + tient, p: p }); }
    });
    pleins = $$('[data-plein], .pied', pg.parentNode).filter(function (el) { return el.offsetParent !== null; }).map(function (el) { var r = el.getBoundingClientRect(); return { a: r.top + y0, b: r.bottom + y0 }; });
    recit();
  }
  var lisseP = function (t) { return t * t * (3 - 2 * t); };
  function adapter(p) {
    var o = {};
    CHAMPS.forEach(function (k) { o[k] = p[k] == null ? DEF[k] : p[k]; });
    if (DISP === 'c') o.dx = -o.dx;
    if (PORTRAIT) { o.dx = 0; o.dy = p === POSES.heros ? 0.255 : 0.24; o.dist *= p === POSES.herosB ? 1.1 : p === POSES.heros ? 2.25 : 1.62; }
    // 10/12 : au téléphone, la coupe vue de plein côté demandait une caméra derrière le mur de la verrière : on la prend de trois quarts
    if (PORTRAIT && p === POSES.coupe) o.az = -62;
    // sur ordinateur, la coupe recule un peu et descend : le haut du dossier ne frôle plus l'en-tête
    if (!PORTRAIT && p === POSES.coupe) { o.dist = 1.9; o.y = 0.6; }
    return o;
  }
  function recit() {
    if (!ancres.length || OUVRE) return; // pendant l'ouverture, c'est elle qui tient la caméra
    var y = SY, i = 0;
    while (i < ancres.length - 1 && ancres[i + 1].y <= y) i++;
    var A = ancres[i], B = ancres[Math.min(i + 1, ancres.length - 1)];
    var t = B.y > A.y ? Math.min(1, Math.max(0, (y - A.y) / (B.y - A.y))) : 0;
    t = lisseP(t);
    var pa = adapter(A.p), pb = adapter(B.p), c = {};
    CHAMPS.forEach(function (k) { c[k] = pa[k] + (pb[k] - pa[k]) * t; });
    S.cible = c; S.defait = c.defait; S.coupe = c.coupe > 0.5; S.auto = t < 0.5 ? pa.auto : pb.auto;
    S.glisser = !!((t < 0.5 ? A.p : B.p).glisser);
    if (FIXE) S.saut = true;
    // la scène dort quand une rubrique pleine la cache entièrement
    var cache = false;
    for (var j = 0; j < pleins.length; j++) if (y >= pleins[j].a && y + VH <= pleins[j].b) { cache = true; break; }
    S.pause = cache;
    H.classList.toggle('passe', y > VH * 0.45);
    if (PAGE === 'siege' && demandeCouche != null) { S.defait = demandeCouche; }
  }
  if (lenis) lenis.on('scroll', function (l) { SY = l.scroll; recit(); });
  W.addEventListener('scroll', function () { if (!lenis) { SY = W.scrollY; recit(); } }, { passive: true });
  function boucle(t) { if (lenis) lenis.raf(t); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  var rz; W.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(mesurer, 120); });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); W.scrollTo(0, 0); SY = 0; }

  /* ================================================================== les pages et le passage */
  var noms = {}; nav.forEach(function (n, i) { noms[n[0]] = [i + 1, n[1]]; });
  function montrer(id) {
    PAGE = id;
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + id); });
    $$('.nav a[data-page]').forEach(function (l) { if (l.getAttribute('data-page') === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    enHaut();
    demandeCouche = null;
    apparitions();
    mesurer();
    S.saut = !S.pret3d || FIXE;
  }
  var PASSE = $('.passage'), enCours = false;
  function aller(id, ancre) {
    if (!$('#p-' + id)) return;
    fermerMenu();
    if (id === PAGE) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    if (CALME || enCours) { montrer(id); return; }
    enCours = true;
    $('.num', PASSE).textContent = 'Fauteuil, page ' + noms[id][0] + ' sur ' + nav.length;
    $('b', PASSE).textContent = noms[id][1];
    PASSE.classList.remove('on'); void PASSE.offsetWidth; PASSE.classList.add('on');
    var M = $('main'); M.classList.add('sort');
    S.vitesse = 1.6;
    setTimeout(function () { montrer(id); M.classList.remove('sort'); }, 420);
    setTimeout(function () { PASSE.classList.remove('on'); enCours = false; S.vitesse = 2.4; }, 1200);
  }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest('[data-page]'); if (!l) return;
    ev.preventDefault(); aller(l.getAttribute('data-page'));
  });
  W.addEventListener('hashchange', function () { var h = (location.hash || '#atelier').slice(1); if ($('#p-' + h) && h !== PAGE) aller(h); });
  // le menu du téléphone
  var MB = $('.menu-bt'), NAV = $('#nav');
  function fermerMenu() { NAV.classList.remove('ouvert'); MB.setAttribute('aria-expanded', 'false'); MB.textContent = 'Menu'; if (lenis) lenis.start(); }
  MB.addEventListener('click', function () {
    var o = !NAV.classList.contains('ouvert'); NAV.classList.toggle('ouvert', o); MB.setAttribute('aria-expanded', String(o)); MB.textContent = o ? 'Fermer' : 'Menu';
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && NAV.classList.contains('ouvert')) { fermerMenu(); MB.focus(); } });

  /* ================================================================== apparitions */
  var IO = 'IntersectionObserver' in W && !FIXE && !CALME ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); IO.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function apparitions() {
    $$('.page.on .app, .page.on .app-ph, .page.on .bon, .pied .app').forEach(function (el) { if (IO) IO.observe(el); else el.classList.add('vu'); });
  }

  /* ================================================================== crin ou mousse */
  function garniture(g) {
    S.garniture = g;
    $$('[data-garn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-garn') === g)); });
    $$('[data-cote]').forEach(function (d) { d.classList.toggle('choisi', d.getAttribute('data-cote') === g); });
  }
  D.addEventListener('click', function (ev) { var b = ev.target.closest('[data-garn]'); if (b) garniture(b.getAttribute('data-garn')); });

  /* ================================================================== le nuancier */
  function teintes() {
    var mt = MATIERES[choix.mi], T = $('.teintes');
    T.innerHTML = mt.c.map(function (c, j) { return '<button type="button" data-teinte="' + j + '" aria-pressed="' + (j === choix.ci) + '" aria-label="' + e(c[0]) + '" title="' + e(c[0]) + '" style="background:' + ech(mt.m, c[1], c[2]) + '"></button>'; }).join('');
  }
  function majTissu() {
    var mt = MATIERES[choix.mi], c = mt.c[choix.ci];
    poserTissu();
    $$('[data-nom-tissu]').forEach(function (el) { el.textContent = nomTissu(); });
    $$('[data-nom-fin]').forEach(function (el) { el.textContent = nomFinition(); });
    $$('[data-mat]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-mat') === choix.mi)); });
    $$('[data-fin]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-fin') === choix.fin)); });
    $('[data-f="car"]').textContent = mt.car; $('[data-f="va"]').textContent = mt.va; $('[data-f="sav"]').textContent = mt.sav;
    $$('[data-ech-choix]').forEach(function (el) { el.style.background = ech(mt.m, c[1], c[2]); });
    $$('[data-ech-tissu]').forEach(function (el) { el.style.background = c[1]; });
    teintes();
    composer();
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-mat]');
    if (b) { var nm = +b.getAttribute('data-mat'); if (nm !== choix.mi) { choix.mi = nm; choix.ci = 0; } majTissu(); return; }
    b = ev.target.closest('[data-teinte]'); if (b) { choix.ci = +b.getAttribute('data-teinte'); majTissu(); return; }
    b = ev.target.closest('[data-fin]'); if (b) { choix.fin = b.getAttribute('data-fin'); majTissu(); }
  });

  /* ================================================================== la demande */
  var demandeCouche = null;
  var FORM = $('.demande');
  var TYPES = { fauteuil: 'un fauteuil', bergere: 'une bergère', chaise: 'des chaises', canape: 'un canapé', tete: 'une tête de lit', autre: 'un siège' };
  var MAUX = { creuse: 'l’assise s’est creusée', grince: 'ça grince et ça pique', use: 'le tissu est usé', bois: 'le bois bouge', change: 'je voudrais surtout changer de tissu' };
  function val(n) { var x = FORM.querySelector('[name="' + n + '"]:checked'); return x ? x.value : ''; }
  function composer() {
    if (!FORM) return '';
    var t = val('type'), m = $$('[name="maux"]:checked', FORM).map(function (x) { return MAUX[x.value]; }), r = val('refection'), ti = val('tissu') || 'site';
    var pre = (FORM.prenom.value || '').trim(), com = (FORM.commune.value || '').trim();
    var txt = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ',\nje vous écris pour ' + (TYPES[t] || 'un siège') + ' à refaire.';
    if (m.length) txt += ' Son état : ' + m.join(', ') + '.';
    if (r === 'trad') txt += ' Je pencherais pour une réfection traditionnelle.';
    else if (r === 'mousse') txt += ' Je pencherais pour une garniture en mousse.';
    else if (r === 'conseil') txt += ' Pour la réfection, j’aimerais votre conseil.';
    if (ti === 'site') txt += ' Côté tissu, j’aime le ' + nomTissu().toLowerCase() + (choix.fin === 'sans' ? '' : ', avec ' + (choix.fin === 'galon' ? 'un galon' : 'des ' + nomFinition())) + '.';
    else if (ti === 'mien') txt += ' J’ai déjà mon tissu.';
    else txt += ' Pour le tissu, j’aimerais vos conseils.';
    if (FORM.photo.checked) txt += ' Je vous envoie une photo juste après.';
    if (pre || com) txt += '\n' + pre + (pre && com ? ', ' : '') + com;
    $('[data-message]').textContent = txt;
    var sms = $('[data-sms]'), mail = $('[data-mail]');
    if (sms) sms.href = 'sms:' + telBrut(MOB) + '?&body=' + encodeURIComponent(txt);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Mon siège à refaire') + '&body=' + encodeURIComponent(txt);
    return txt;
  }
  if (FORM) {
    FORM.addEventListener('input', composer); FORM.addEventListener('change', function (ev) {
      var x = ev.target;
      if (x.name === 'maux') { // le fauteuil montre la couche en cause
        var c = $$('[name="maux"]:checked', FORM); demandeCouche = c.length ? +c[c.length - 1].getAttribute('data-couche') : null;
        S.defait = demandeCouche == null ? 0 : demandeCouche;
      }
      if (x.name === 'refection' && x.value !== 'conseil') garniture(x.value === 'mousse' ? 'mousse' : 'crin');
      composer();
    });
  }

  /* ================================================================== la scène 3D, ou la photo */
  S.repli = function () { H.classList.add('sans3d'); };
  S.surPret = function () { H.classList.add('a3d'); };
  if (/[?&]sans3d/.test(Q) || location.protocol === 'file:') S.repli('demande');
  else {
    var sc = D.createElement('script'); sc.type = 'module'; sc.src = '../_commun/scene.js';
    sc.onerror = function () { S.repli('chargement'); };
    D.body.appendChild(sc);
    setTimeout(function () { if (!S.pret3d && !H.classList.contains('sans3d')) S.repli('lent'); }, 15000);
  }

  /* ================================================================== départ : la page demandée */
  teintes(); majTissu();
  var depart = (location.hash || '#atelier').slice(1);
  montrer($('#p-' + depart) ? depart : 'atelier');
  function lancer() { mesurer(); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(lancer);
  setTimeout(lancer, 700); setTimeout(lancer, 2000);
  W.addEventListener('load', lancer);
  /* ================================================================== départ : l'ouverture (07/12/2026 : remplace le volet Bonjour)
     Le chargement : l'atelier s'allume sur le fauteuil, vu de plus près, qui tourne lentement et se garnit couche par
     couche au rythme du chargement (polices et première image 3D ; 1,2 s au moins, 2,5 s au plus) : carcasse, sangles,
     ressorts, crin, toile blanche, chaque couche posée d'un geste court, ses morceaux venus de tout près. Quand tout est prêt, le tissu se tend sur le fauteuil pendant que la caméra recule
     jusqu'au cadrage exact de l'accueil et que le texte, l'en-tête et le voile arrivent : la dernière image de
     l'ouverture est l'accueil. ?ouverture=0.4 fige le chargement à 40 %, ?ouverture=1.5 la transition à moitié. */
  (function () {
    var el = $('#ouv');
    if (!el) return;
    if (CALME || PAGE !== 'atelier' || H.classList.contains('sans3d')) { el.remove(); H.classList.remove('ouverture', 'ouv-tient'); OUVRE = false; recit(); return; }
    var T_MIN = 1200, T_MAX = 2500, T_TR = 1300;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    function bloque(ev) { ev.preventDefault(); }
    function touche(ev) { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(ev.key) >= 0) ev.preventDefault(); }
    W.addEventListener('wheel', bloque, { passive: false });
    W.addEventListener('touchmove', bloque, { passive: false });
    W.addEventListener('keydown', touche);
    function bor(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function sortie(x) { x = bor(x); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = bor(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function lisse01(x) { x = bor(x); return x * x * (3 - 2 * x); }
    // quatre couches (sangles, ressorts, crin, toile) posées autour de 10, 30, 50 et 70 % du chargement
    function marches(p) { var v = 0; for (var j = 0; j < 4; j++) v += lisse01((p - 0.05 - 0.2 * j) / 0.1); return v; }
    // le cadrage d'arrivée : exactement celui que l'accueil donne en haut de page
    function arrivee() { return adapter(POSES[DISP === 'b' ? 'herosB' : 'heros']); }
    // p : avancée du chargement (0 à 1) ; k : la transition (null pendant le chargement)
    function poser(p, k) {
      var B = arrivee(), v = k == null ? 0 : eio(k / 0.95), c = {};
      var A = { az: B.az - 78 + 48 * sortie(p), el: B.el + 9, dist: B.dist * (PORTRAIT ? 0.5 : 0.8), x: B.x, y: B.y - 0.02, z: B.z, dx: 0, dy: PORTRAIT ? 0.04 : 0, coupe: 0, auto: 0 };
      CHAMPS.forEach(function (n) { if (n === 'defait') return; c[n] = A[n] + (B[n] - A[n]) * v; });
      S.cible = c; S.coupe = false; S.auto = 0; S.saut = true;
      // la garniture : de la carcasse nue (5) à la toile blanche (1) pendant le chargement, puis le tissu (0). Chaque
      // couche se pose d'un geste court entre deux paliers (jamais à moitié posée, jamais « déchirée ») et ses morceaux
      // ne viennent que de tout près (S.envol) : pas de bouts de tissu qui flottent au-dessus du dossier
      S.envol = 0.12;
      S.defaitForce = k == null ? 5 - marches(p) : 1 - lisse01(k / 0.22);
    }
    var lache = false;
    function lacher() { if (lache) return; lache = true; H.classList.remove('ouv-tient'); }
    function finir() {
      lacher(); OUVRE = false;
      S.defaitForce = null; S.envol = null; S.saut = false;
      H.classList.remove('ouverture'); el.remove();
      W.removeEventListener('wheel', bloque); W.removeEventListener('touchmove', bloque); W.removeEventListener('keydown', touche);
      if (lenis) lenis.start();
      recit();
    }
    poser(0, null);
    var pret = false, polices = false;
    var att = D.fonts && D.fonts.ready ? D.fonts.ready.catch(function () {}) : Promise.resolve();
    att.then(function () { polices = true; });
    setTimeout(function () { polices = true; }, T_MAX);
    if (fige != null) {
      (function tenir() { if (fige <= 1) poser(fige, null); else { var k = Math.min(1, fige - 1); if (k > 0.35) lacher(); poser(1, k); } requestAnimationFrame(tenir); })();
      return;
    }
    var t0 = performance.now(), tOuv = null;
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      pret = polices && (S.pret3d || H.classList.contains('sans3d'));
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; W.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : bor((t - tOuv) / T_TR);
      if (k != null && k > 0.35) lacher();
      poser(Math.min(1, t / T_MIN), k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  })();
})();
