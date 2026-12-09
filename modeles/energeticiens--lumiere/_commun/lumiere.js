/* Univers « La lumière » (énergéticiens : reiki, magnétisme, soins énergétiques, EFT...), 09/12/2026.
   Toute la page est écrite ici à partir de window.FICHE (fiche « donnees » de la production, voir LISEZ-MOI.md).
   Le réglage « mouvements réduits » n'est jamais lu : tout bouge toujours ; ?calme=1 coupe le mouvement.
   Paramètres : ?sansbonjour (saute l'ouverture), ?calme=1, ?ouverture=0.5 (fige l'ouverture, 0 à 2), ?palette= ?polices= ?dispo= */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search, T = window.LUMIERE_TEXTES, CAT = window.LUMIERE_PHOTOS || {};
  // une main à contre-jour peut se lire comme « une main qui émet » : on l'écarte
  if (CAT.mains) CAT.mains = CAT.mains.filter(function (x) { return x[0] !== 'mains-06'; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;'); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var calme = H.classList.contains('calme');

  /* ---------- empreinte du slug (FNV-1a, la même que generer.py) ---------- */
  function fnv(s) { var h = 0x811c9dc5; var b = unescape(encodeURIComponent(s)); for (var i = 0; i < b.length; i++) { h ^= b.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var SLUG = F.slug || F.dossier || 'exemple';
  var GRAINE = fnv(SLUG);
  function param(n) { var m = new RegExp('[?&]' + n + '=([a-z0-9.-]+)').exec(Q); return m ? m[1] : null; }
  if (param('palette')) H.setAttribute('data-palette', param('palette'));
  if (param('polices')) H.setAttribute('data-polices', param('polices'));
  if (param('dispo')) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + param('dispo');
  var PAL = H.getAttribute('data-palette') || 'creme';
  var NUIT = PAL === 'nuit' || PAL === 'braise';
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];

  /* ---------- ce que dit la fiche ---------- */
  var nom = F.nom || F.personne || 'Votre cabinet';
  var personne = F.personne || '';
  var prenom = F.prenom || (personne ? personne.split(/\s+/)[0] : '');
  var ville = F.ville || '';
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var metier = F.metier || 'Énergéticien';
  var acc = /^(.{3,60}?) (?:à|au|aux) /.exec(F.accroche || '');
  var metierA = acc && acc[1].split(' ')[0].toLowerCase().slice(0, 5) === metier.split(' ')[0].toLowerCase().slice(0, 5) ? acc[1] : metier;
  var fem = F.sexe === 'F' || /(ienne|euse|trice)\b/i.test(metierA);
  if (F.sexe === 'F' && metierA === metier) metierA = metier.replace(/eur\b/, 'euse').replace(/ien\b/, 'ienne').replace(/^Praticien /, 'Praticienne ');
  var Lui = fem ? 'Elle' : 'Il', lui = fem ? 'elle' : 'il', la = fem ? 'la praticienne' : 'le praticien';
  function genre(t) {
    if (!fem) return t;
    return String(t).replace(/\bLe praticien\b/g, 'La praticienne').replace(/\ble praticien\b/g, 'la praticienne').replace(/\bLe magnétiseur\b/g, 'La magnétiseuse')
      .replace(/comment il travaille/g, 'comment elle travaille').replace(/qu’il vous l’explique|qu’il vous explique/g, function (m) { return m.replace('qu’il', 'qu’elle'); })
      .replace(/et il vous l’explique/g, 'et elle vous l’explique').replace(/Il vous guide/g, 'Elle vous guide');
  }
  var tel = F.mobile || F.tel || '';
  var chiffres = tel.replace(/\D/g, '');
  var intl = chiffres.length === 10 && chiffres[0] === '0' ? '+33' + chiffres.slice(1) : chiffres;
  var telLien = tel ? (F.telLien && !F.mobile ? F.telLien : 'tel:' + intl) : '';
  var portable = /^0[67]/.test(chiffres);
  var mail = F.mail || '';
  var communes = (F.communes || []).filter(Boolean);
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-&:;,.!?\/|+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);
  function quoi1(a) { return typeof a === 'string' ? a : a && (a.texte || a.titre) || ''; }
  var sesMots = F.description || quoi1((F.approche || [])[0]) || (F.accrocheSienne ? F.accroche : '');
  var apropos = (F.apropos || []).map(quoi1).filter(Boolean).slice(0, 4);

  /* la pratique : forcée par la fiche, sinon lue dans le métier, puis dans le nom */
  function detecter(t) {
    t = (t || '').toLowerCase();
    var l = [[/reiki/, 'reiki'], [/magn[ée]t/, 'magnetisme'], [/\beft\b|lib[ée]ration [ée]motion/, 'eft'], [/kin[ée]sio/, 'kinesiologie'],
      [/shiatsu|chinois|tuina|acupress|do[ -]?in|m[ée]ridien/, 'mtc'], [/r[ée]flexo/, 'reflexologie'],
      [/[ée]nerg|lithoth|bio[ée]nerg|soins? [àa] distance|chamani|harmoni/, 'energetique']];
    for (var i = 0; i < l.length; i++) if (l[i][0].test(t)) return l[i][1];
    return '';
  }
  var PK = F.pratique && T.pratiques[F.pratique] ? F.pratique : detecter(metier) || detecter(nom) || detecter(F.accroche) || 'generique';
  var PR = T.pratiques[PK];
  var MODES = (F.modes && F.modes.length ? F.modes : ['cabinet', 'domicile'].concat(PR.distance ? ['distance'] : [])).filter(function (m) { return T.modes[m]; });
  var modesSurs = !!(F.modes && F.modes.length);

  /* ---------- les photos ---------- */
  var PERSO = (F.photos || []).map(function (p) { return { f: p }; });
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  var CREDITS = {};
  function liste(cat) { return (CAT[cat] || []).map(function (x) { return x[0]; }); }
  function tire(cat, i) { var l = CAT[cat] || []; if (!l.length) return null; var x = l[(GRAINE + (i || 0)) % l.length]; return x[0]; }
  function photographe(k) { for (var c in CAT) for (var i = 0; i < CAT[c].length; i++) if (CAT[c][i][0] === k) return CAT[c][i][1]; return ''; }
  function src(k, petit) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function img(k, alt, tailles, charge, pos) {
    if (!k) return '';
    if (typeof k === 'object') return '<img src="' + e(k.f) + '" alt="' + e(alt || ('Photo de ' + nom)) + '" decoding="async"' + (charge === 'eager' ? '' : ' loading="lazy"') + '>';
    CREDITS[photographe(k)] = 1;
    return '<img src="' + src(k) + '" srcset="' + src(k, 1) + ' 800w, ' + src(k) + ' 1600w" sizes="' + (tailles || '50vw') + '" alt="' + e(alt || '') + '" decoding="async"' + (charge === 'eager' ? ' fetchpriority="high"' : ' loading="lazy"') + (pos ? ' style="object-position:' + pos + '"' : '') + '>';
  }
  function cadre(k, cls, tailles, alt, charge) { return k ? '<div class="ph rv ' + (cls || '') + '">' + img(k, alt, tailles, charge) + '</div>' : ''; }
  function illu(k) { return k && typeof k !== 'object' ? '<span class="illu">photo d’illustration</span>' : ''; }
  var FEUILLE = (CAT.feuillage || []).filter(function (x) { return x[0] === 'feuillage-01' || x[0] === 'feuillage-05'; }).map(function (x) { return x[0]; });
  var feuilleK = FEUILLE.length ? FEUILLE[GRAINE % FEUILLE.length] : tire('feuillage', 0);
  function feuilles() { return feuilleK ? '<div class="feuilles" style="background-image:url(../_commun/photos/' + feuilleK + '-800.webp)"></div>' : ''; }
  function soleil(cls) { return '<div class="soleil ' + (cls || '') + '" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'; }

  var HERO_CLAIR = ['mur-06', 'rai-06', 'mur-09', 'piece-01', 'mur-05', 'voile-05', 'mur-07', 'voile-06'];
  var HERO_NUIT = ['rai-02', 'rai-03', 'rai-08', 'mur-01', 'mur-02', 'rai-04', 'soir-03', 'rai-09'];
  var heroK = sienne() || (NUIT ? HERO_NUIT : HERO_CLAIR)[(GRAINE >>> 3) % 8];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  var PAGES = [
    { id: 'accueil', nom: 'Accueil', menu: 'L’<em>accueil</em>' },
    { id: 'seance', nom: 'La séance', menu: 'La <em>séance</em>' },
    { id: 'ou', nom: 'Où et comment', menu: 'Où et <em>comment</em>' },
    { id: 'questions', nom: 'Questions', menu: 'Les <em>questions</em>' },
    { id: 'rendez-vous', nom: 'Rendez-vous', menu: 'Prendre <em>rendez-vous</em>' }
  ];

  /* ================= ACCUEIL ================= */
  var accroche = F.accrocheSienne && F.accroche ? e(F.accroche) : e(PR.accroche).replace(/\.$/, '') + (ville ? ', <b>' + e(aVille) + '</b>' : '') + '.';
  var CTA = '<div class="cta ap d3"><a class="btn" href="#rendez-vous">Prendre rendez-vous</a>' + (tel ? '<a class="btn creux" href="' + e(telLien) + '">Appeler, ' + e(tel) + '</a>' : '<a class="btn creux" href="#seance">Comment se passe une séance</a>') + '</div>';
  var heros =
    '<section class="heros" data-anim>' + feuilles() + soleil() + (DISPO !== 'b' ? '<div class="irise" aria-hidden="true"></div>' : '') +
    '<div class="l h-grille"><div class="h-txt">' +
      '<p class="maj h-metier ap">' + e(metierA) + (ville ? ' ' + e(aVille) : '') + '</p>' +
      '<h1 class="nom" id="nom" aria-label="' + e(nom) + '">' + e(nom) + '</h1>' +
      '<p class="h-dit ap d2">' + accroche + (F.rdv ? ' ' + e(F.rdv) + '.' : '') + '</p>' + CTA +
    '</div><div class="h-ph">' + cadre(heroK, 'h-photo', DISPO === 'b' ? '100vw' : '(max-width: 980px) 100vw, 40vw', typeof heroK === 'object' ? 'Le cabinet de ' + nom : 'Un rai de lumière dans une pièce calme', 'eager') +
      (typeof heroK === 'object' ? '' : '<p class="leg"><span></span>' + illu(heroK) + '</p>') + '</div></div></section>';

  var H0 = T.humeurs[0];
  var ressens =
    '<section class="bloc ressens" data-anim>' + soleil() +
    '<div class="l rs-grille"><div>' +
      '<p class="maj ap">Avant de venir</p>' +
      '<h2 class="titre fx">Comment vous <em>sentez-vous</em>&nbsp;?</h2>' +
      '<p class="rs-phrase ap d1">En ce moment, il y a surtout…</p>' +
      '<div class="choix ap d2" role="group" aria-label="Comment vous sentez-vous">' + T.humeurs.map(function (h) { return '<button type="button" data-h="' + h.k + '" aria-pressed="false">' + e(h.mot) + '</button>'; }).join('') + '</div>' +
      '<div class="reponse" aria-live="polite"><p class="p" id="rsRep">Touchez ce qui vous ressemble : la lumière du site se règle sur vous, et votre demande de rendez-vous commence à s’écrire.</p></div>' +
    '</div><div class="ap d1"><div class="scene" id="rsScene">' +
      T.humeurs.map(function (h, i) { return img(tire(h.cat, 1), '', '(max-width: 980px) 100vw, 38vw').replace('<img ', '<img data-h="' + h.k + '" '); }).join('') +
      img(NUIT ? 'soir-08' : 'piece-05', '', '(max-width: 980px) 100vw, 38vw').replace('<img ', '<img class="on" data-h="" ') +
      '<div class="rai"></div><div class="cartel"><b id="rsLum">Lumière du jour</b><span>photo d’illustration</span></div></div></div>' +
    '</div></section>';

  var mainsK = tire('mains', 0), objK = tire('objets', 2);
  var pratique =
    '<section class="bloc" data-anim>' + feuilles() + '<div class="l pratique">' +
      '<div class="duo-ph ap">' + cadre(mainsK, '', '(max-width: 980px) 60vw, 28vw', 'Des mains dans la lumière') + cadre(objK, '', '(max-width: 980px) 40vw, 17vw', 'Un objet dans la lumière') + '</div>' +
      '<div><p class="maj ap">' + e(PR.court) + '</p><h2 class="titre fx">' + e(PR.Nom) + ', <em>simplement</em></h2>' +
      '<p class="p ap d1">' + fr(e(genre(PR.quoi))) + '</p>' +
      '<p class="p ap d2"><b>Ce n’est pas un soin médical.</b> C’est un temps de calme, qui s’ajoute à votre suivi et ne le remplace jamais.</p></div>' +
    '</div></section>';

  var bandeL = ['rai-05', 'rai-07', 'rai-06', 'rai-03'].filter(function (k) { return k !== heroK; }); var bandeK = bandeL[GRAINE % bandeL.length];
  var bande =
    '<section class="bande" data-anim><div class="bd-ph ph rv">' + img(bandeK, 'Un rai de lumière dans une pièce sombre', '100vw') + '</div><div class="bd-voile"></div>' +
    '<div class="l bd-txt"><p class="maj">Une heure pour vous</p><p class="bd-phrase fx">Le téléphone se tait, la lumière tourne <em>doucement</em> sur le mur.</p>' +
    '<p class="bd-p ap d2">' + e(genre('Le temps d’une séance, vous n’avez rien à faire, rien à réussir. Le praticien s’occupe du reste.')) + '</p></div><span class="illu bd-illu">photo d’illustration</span></section>';
  var quiK = sienne();
  var faits = apropos.length ? apropos.map(function (a, i) { return '<li class="ap d' + (i % 3) + '">' + e(a) + '</li>'; })
    : [['Depuis quand', 'Ici, l’année où vous avez commencé'], ['Formé à', 'Ici, vos formations, vos maîtres'], ['Ce qui vous a mené' + (fem ? 'e' : '') + ' là', 'Ici, votre histoire en une phrase']]
      .map(function (x, i) { return '<li class="ap d' + i + '">' + x[0] + '<small>' + ici(x[1]) + '</small></li>'; });
  var qui =
    '<section class="bloc" data-anim>' + soleil() + '<div class="l qui"><div>' +
      '<p class="maj ap">Qui vous accueille</p>' +
      (sesMots ? '<p class="citation ap d1">' + fr(e(sesMots)) + '</p>' : '<p class="citation vide ap d1">' + ici('Vos mots, ici : ce que vous aimez dans ce métier, la façon dont vous accueillez') + '</p>') +
      '<p class="signe ap d2"><b>' + e(personne || nom) + '</b>, ' + e(metierA.toLowerCase()) + (ville ? ' ' + e(aVille) : '') + '</p>' +
      (quiK ? '<div style="margin-top:34px">' + cadre(quiK, '', '(max-width: 980px) 100vw, 40vw') + '</div>' : '') +
    '</div><div><ul class="faits">' + faits.join('') + '</ul>' +
      (quiK ? '' : '<figure class="qui-ph ap d2">' + cadre(['piece-02', 'objets-07', 'piece-04'][GRAINE % 3], '', '(max-width: 980px) 80vw, 30vw') + '<figcaption class="leg"><span>' + ici('Ici, votre portrait ou votre cabinet') + '</span></figcaption></figure>') +
    '</div></div>';
  var reste = PERSO.slice(persoPris);
  if (reste.length) {
    var montre = reste.slice(0, 12);
    qui += '<div class="l"><p class="maj ap" style="margin-top:80px">En images</p><div class="galerie">' + montre.map(function (k) { return cadre(k, '', '(max-width: 980px) 50vw, 30vw'); }).join('') + '</div>' +
      (reste.length > 12 ? '<p class="encore">et ' + (reste.length - 12) + ' autres photos</p>' : '') + '</div>';
  }
  qui += '</section>';

  var chemins =
    '<section class="bloc serre"><div class="l"><p class="maj ap">Pour la suite</p><ul class="chemins">' +
      [['seance', 'La séance, <em>heure par heure</em>', 'De l’arrivée au verre d’eau : ce qui se passe vraiment.'],
       ['ou', 'Au cabinet, <em>chez vous</em>' + (MODES.indexOf('distance') >= 0 ? ', à distance' : ''), 'Chaque façon de faire, expliquée honnêtement.'],
       ['questions', 'Les <em>questions</em> qu’on se pose', 'Est-ce que ça soigne ? Que ressent-on ? Les réponses franches.'],
       ['rendez-vous', 'Prendre <em>rendez-vous</em>', 'Votre demande s’écrit toute seule, et part de votre téléphone.']]
      .map(function (x, i) { return '<li class="ap d' + (i % 3) + '"><a href="#' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a></li>'; }).join('') +
    '</ul></div></section>';

  /* ================= LA SÉANCE ================= */
  function ptete(kicker, titre, texte, k, forme) {
    return '<header class="ptete' + (k ? ' avec' : '') + '" data-anim>' + feuilles() + soleil() + '<div class="l pt-g"><div><p class="maj ap">' + kicker + '</p><h1 class="titre fx">' + titre + '</h1>' + (texte ? '<p class="p ap d2">' + texte + '</p>' : '') + '</div>' +
      (k ? '<figure class="pt-ph ' + (forme || '') + '">' + cadre(k, '', '(max-width: 980px) 70vw, 30vw', '', 'eager') + '<figcaption class="leg"><span></span>' + illu(k) + '</figcaption></figure>' : '') + '</div></header>';
  }
  var J = T.journee.map(function (m, i) {
    var x = m.x;
    if (i === 1) x = PR.installe;
    if (i === 2) x = PR.geste + ' Le silence est permis, la parole aussi.';
    return { lumiere: m.lumiere, t: m.t, x: genre(x), cat: m.cat };
  });
  if (F.etapes && F.etapes.length && !F.etapesEmplacement) {
    var et = F.etapes.slice(0, 4);
    J = et.map(function (s, i) { var m = T.journee[Math.round(i * 3 / Math.max(1, et.length - 1))]; return { lumiere: m.lumiere, t: s.titre, x: s.texte + (s.duree ? ' (' + s.duree + ')' : ''), cat: m.cat }; });
  }
  var jrImgs = J.map(function (m, i) { return img(tire(m.cat, i + 3), '', '(max-width: 980px) 100vw, 55vw', 'lazy'); });
  var seance = ptete('La séance', 'Une séance, comme une <em>journée de lumière</em>',
      'De l’arrivée au retour, la lumière change d’heure en heure. Descendez doucement : la journée passe sur le mur.', NUIT ? 'rai-01' : 'rai-07', 'arche') +
    '<section class="journee" id="journee"><div class="l jr-colle">' +
      '<div class="jr-mur">' + jrImgs.join('') + soleil('jr-sol') + '<div class="voile"></div><p class="heure" id="jrHeure">' + e(J[0].lumiere) + '</p></div>' +
      '<div class="jr-txt">' + J.map(function (m, i) { return '<article class="' + (i ? '' : 'on') + '"><p class="maj">' + e(m.lumiere) + '</p><h3>' + e(m.t) + '</h3><p class="p">' + fr(e(m.x)) + '</p></article>'; }).join('') +
        '<div class="course" aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0">' + J.map(function (m, i) { return '<span class="' + (i ? '' : 'on') + '">' + e(m.lumiere) + '</span>'; }).join('') + '</div></div>' +
    '</div></section>' +
    '<section class="bloc" data-anim>' + soleil() + '<div class="l"><p class="maj ap">Ce que l’on peut ressentir</p>' +
      '<p class="sens">' + T.sensations.map(function (s, i) { return '<span class="ap d' + Math.min(4, i) + '">' + e(s) + ' </span>'; }).join('') + '</p>' +
      '<p class="p ap" style="margin-top:28px">Chacun le vit à sa façon, et d’une séance à l’autre ce n’est jamais pareil. Il n’y a rien à réussir.</p></div></section>' +
    '<section class="bloc" data-anim><div class="l nest">' +
      '<div><p class="maj ap">Après la séance</p><h2 class="titre moyen fx">On revient <em>doucement</em></h2>' +
      '<ul class="apres">' + ['Un grand verre d’<em>eau</em>.', 'Rien de lourd de prévu <em>juste après</em>, si possible.', 'Noter ce que vous avez <em>ressenti</em>, ou pas.', 'Et continuer votre suivi <em>médical</em>, comme avant.']
        .map(function (x, i) { return '<li class="ap d' + i + '">' + x + '</li>'; }).join('') + '</ul></div>' +
      '<figure style="margin:0">' + cadre(tire('objets', 4), '', '(max-width: 980px) 100vw, 45vw', 'Un verre d’eau dans la lumière') + '<figcaption class="leg"><em>Un verre d’eau, au soleil</em>' + illu('x') + '</figcaption></figure>' +
    '</div></section>';

  /* ================= OÙ ET COMMENT ================= */
  function etatMode(m) {
    if (m === 'cabinet') return F.adresse ? '<b>' + e(F.adresse) + '</b>' + (ville ? ', ' + e(ville) : '') : ici('Ici, l’adresse du cabinet') + (ville ? ', ' + e(ville) : '');
    if (m === 'domicile') return communes.length ? 'Se déplace ' + e(aVille) + ' et à ' + communes.slice(0, 6).map(e).join(', ') + (communes.length > 6 ? '…' : '') + '.' : ici('Ici, les communes où vous vous déplacez');
    return ici('Ici, comment vous organisez les séances ' + (PR.visio ? 'en visio' : 'à distance'));
  }
  function texteMode(m) { return genre(m === 'distance' && PR.visio ? T.modes.distance.xVisio : T.modes[m].x); }
  var MK = { cabinet: tire('piece', 0) && 'piece-09', domicile: 'repos-05', distance: 'repos-01' };
  if (!CAT.piece) MK = { cabinet: tire('rai', 0), domicile: tire('rai', 1), distance: tire('rai', 2) };
  function minus(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  var TM = MODES.map(function (m) { return T.modes[m].t; });
  var ou = ptete('Où et comment', TM.length === 3 ? 'Au cabinet, chez vous, <em>à distance</em>' : TM.length === 2 ? e(TM[0]) + ' ou <em>' + e(minus(TM[1])) + '</em>' : '<em>' + e(TM[0]) + '</em>',
      'Chaque façon de faire a son intérêt. Voici, honnêtement, comment se passe chacune.' + (modesSurs ? '' : ' ' + ici('Ici, celles que vous proposez vraiment')), tire('eau', 1), 'fente') +
    '<section class="bloc serre" data-anim><div class="l">' +
      '<div class="modes" role="group" aria-label="Choisir une façon de faire">' + MODES.map(function (m, i) { var t = T.modes[m].t.split(' '); return '<button type="button" data-m="' + m + '" aria-pressed="' + (i === 0) + '">' + e(t[0]) + (t[1] ? ' <em>' + e(t.slice(1).join(' ')) + '</em>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="md-scene"><div class="scene" id="mdScene">' + MODES.map(function (m, i) { return img(MK[m], T.modes[m].t, '(max-width: 980px) 100vw, 55vw').replace('<img ', '<img data-m="' + m + '"' + (i ? ' ' : ' class="on" ')); }).join('') +
        '<div class="rai"></div><div class="cartel"><b id="mdT">' + e(T.modes[MODES[0]].t) + '</b><span>photo d’illustration</span></div></div>' +
        '<div class="md-txt" aria-live="polite"><p class="p" id="mdX">' + fr(e(texteMode(MODES[0]))) + '</p><p class="md-etat" id="mdEtat">' + etatMode(MODES[0]) + '</p>' +
        '<p class="maj" style="margin-top:34px">À prévoir</p><ul class="prevoir" id="mdPrev">' + T.modes[MODES[0]].prevoir.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' +
        '<a class="btn" style="margin-top:28px" href="#rendez-vous" id="mdBtn">Demander une séance</a></div></div>' +
    '</div></section>' +
    '<section class="bloc" data-anim>' + feuilles() + soleil() + '<div class="l lieu"><div><p class="maj ap">Où</p><p class="ville fx">' + e(ville || 'Votre ville') + '</p></div>' +
      '<div>' + (communes.length ? '<p class="p ap">Et autour : </p><ul class="communes">' + communes.map(function (c, i) { return '<li class="ap d' + (i % 4) + '">' + e(c) + '</li>'; }).join('') + '</ul>'
        : '<p class="p ap">' + ici('Ici, les communes autour de ' + e(ville || 'chez vous') + ' où vous recevez ou vous déplacez') + '</p>') +
      '<p class="p ap d2" style="margin-top:24px">' + (F.rdv ? e(F.rdv) + '. ' : '') + ici('Ici, vos jours et vos heures') + '</p></div></div></section>';

  /* ================= QUESTIONS ================= */
  var tarifs = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var tarifsHtml = tarifs.length ? tarifs.map(function (t) { return '<li class="ap"><b>' + e(t.titre || 'Séance') + '</b><span class="px">' + e(t.prix || '') + '</span>' + (t.duree ? '<small>' + e(t.duree) + '</small>' : '') + '</li>'; }).join('')
    : MODES.map(function (m, i) { return '<li class="ap d' + i + '"><b>Une séance ' + T.modes[m].mot + '</b><span class="px">' + ici('Ici, le prix') + '</span><small>' + ici('Ici, sa durée') + '</small></li>'; }).join('');
  var avert = F.avertissement || 'Les séances proposées relèvent du bien-être. Elles ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.';
  var questions = ptete('Questions', 'Les questions <em>qu’on se pose</em>', 'Les réponses franches, avant de venir. Si la vôtre n’y est pas, posez-la dans votre demande.', tire('prisme', 0), 'disque') +
    '<section class="bloc serre" data-anim><div class="l q-grille"><div><p class="maj ap">Tarifs</p><h2 class="titre moyen fx">Le <em>prix</em> d’une séance</h2><ul class="tarifs">' + tarifsHtml + '</ul>' +
      '<p class="p ap" style="margin-top:20px;font-size:15px">' + (F.paiement ? e(F.paiement) : ici('Ici, les moyens de paiement')) + '</p></div>' +
      '<div class="qs">' + T.questions.map(function (q, i) { return '<details class="ap d' + (i % 3) + '"' + (i === 0 ? ' open' : '') + '><summary>' + fr(e(q[0])) + '<i aria-hidden="true"></i></summary><div class="rep">' + fr(e(q[1])) + '</div></details>'; }).join('') + '</div></div></section>' +
    '<section class="bloc" data-anim><div class="l"><div class="medical">' + soleil() + feuilles() +
      '<blockquote class="ap">Une séance accompagne. <em>Elle ne remplace jamais</em> votre médecin.</blockquote>' +
      '<p class="p ap d1">' + e(avert) + ' En cas de doute, de douleur ou de souffrance, consultez d’abord un médecin.</p></div></div></section>';

  /* ================= RENDEZ-VOUS ================= */
  var rdv = ptete('Rendez-vous', 'Prendre <em>rendez-vous</em>', 'Quelques touches, et votre message s’écrit sous vos yeux. Il part ensuite de votre téléphone, par SMS ou par mail : rien n’est envoyé tout seul.') +
    '<section class="bloc serre"><div class="l demande"><div>' +
      '<div class="dq"><h3>Comment vous sentez-vous ?</h3><div class="puces" id="dHum">' + T.humeurs.map(function (h) { return '<button type="button" data-v="' + h.k + '" aria-pressed="false">' + e(cap(h.mot)) + '</button>'; }).join('') + '</div></div>' +
      '<div class="dq"><h3>Où ?</h3><div class="puces" id="dMode">' + MODES.map(function (m, i) { return '<button type="button" data-v="' + m + '" aria-pressed="' + (i === 0) + '">' + e(T.modes[m].t) + '</button>'; }).join('') + '</div></div>' +
      '<div class="dq"><h3>Quand ?</h3><div class="puces" id="dQuand">' + T.moments.map(function (m, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === 4) + '">' + e(m) + '</button>'; }).join('') + '</div></div>' +
      '<div class="dq"><h3>C’est une première fois ?</h3><div class="puces" id="dPrem"><button type="button" data-v="1" aria-pressed="true">Oui, la première</button><button type="button" data-v="0" aria-pressed="false">Non, je suis déjà venu</button></div></div>' +
      '<label class="champ"><span>Votre prénom</span><input id="dPrenom" autocomplete="given-name" placeholder="Camille"></label>' +
      '<label class="champ"><span>Un mot, si vous voulez</span><textarea id="dMot" rows="2" placeholder="Une question, une contrainte…"></textarea></label>' +
    '</div><div><div class="feuille">' + soleil() + feuilles() + '<p class="maj">Votre message' + (prenom ? ' à ' + e(prenom) : '') + '</p><p class="msg" id="dMsg"></p>' +
      '<div class="envoyer">' + (tel && portable ? '<a class="btn" id="dSms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="btn' + (tel && portable ? ' creux' : '') + '" id="dMail" href="#">Envoyer par mail</a>' : '') +
        (tel ? '<a class="btn creux" href="' + e(telLien) + '">Appeler, ' + e(tel) + '</a>' : '') + (!(tel && portable) && !mail ? '<button class="btn" type="button" id="dCopier">Copier le message</button>' : '') + '</div>' +
      '<p class="note">Le message s’ouvre dans votre téléphone, vous le relisez, et c’est vous qui l’envoyez. ' + (tel || mail ? '' : ici('Ici, votre numéro ou votre mail')) + '</p></div></div></div></section>';

  var CONTENUS = { accueil: heros + ressens + pratique + bande + qui + chemins, seance: seance, ou: ou, questions: questions, 'rendez-vous': rdv };

  /* ================= LA PAGE ================= */
  var plus = PR.plus;
  var credits = function () { return Object.keys(CREDITS).filter(Boolean).sort().join(', '); };
  var apercu = F.apercu || ('Aperçu préparé pour ' + nom + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.');
  apercu = e(apercu).replace(e(nom), '<b>' + e(nom) + '</b>');
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="apercu"><div class="l"><p style="margin:0">' + apercu + '</p>' + KZ + '</div></div>' +
    '<header class="tete"><div class="l tete-l"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><small>' + e(metierA) + (ville ? ' ' + e(aVille) : '') + '</small></a>' +
      '<nav class="nav" aria-label="Pages">' + PAGES.slice(0, 4).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
      '<a class="btn petit" href="#rendez-vous">Rendez-vous</a><button class="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-h"><span class="marque"><b>' + e(nom) + '</b></span><button class="burger" type="button" id="fermer" style="display:inline-flex">Fermer</button></div>' +
      '<nav aria-label="Pages">' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" style="--i:' + i + '">' + p.menu + '</a>'; }).join('') + '</nav>' +
      '<div class="m-pied">' + (tel ? '<a class="btn" href="' + e(telLien) + '">Appeler, ' + e(tel) + '</a>' : '') + KZ + '</div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '">' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied">' + soleil() + '<div class="l">' +
      '<p class="pied-fin">À la lumière <br>du jour.</p>' +
      '<div class="pied-g"><div><h3>' + e(nom) + '</h3><ul><li>' + e(metierA) + (ville ? ' ' + e(aVille) : '') + '</li>' + (tel ? '<li><a href="' + e(telLien) + '">' + e(tel) + '</a></li>' : '') + (mail ? '<li><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></li>' : '') +
        (F.facebook ? '<li><a href="' + e(F.facebook) + '" rel="noopener" target="_blank">Facebook</a></li>' : '') + (F.siret ? '<li>Siret ' + e(F.siret) + '</li>' : '') + '</ul></div>' +
        '<div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>Et d’autres, si vous voulez</h3><ul>' + plus.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez.</p></div></div>' +
      '<p class="avert">' + e(avert) + '</p>' +
      '<p class="repondre">Cette maquette vous plaît ? Répondez simplement au message.</p>' +
      '<div class="pied-bas"><p>Photos d’illustration, à remplacer par les vôtres' + (credits() ? ' : ' + e(credits()) + ', sur Pexels' : '') + '. Aucune requête externe, maquette privée.</p>' + KZ + '</div>' +
    '</div></footer>' +
    '<div class="eclat" aria-hidden="true"><div class="rai"></div><b></b></div>');

  /* ---------- le nom en logotype : coupé entre les mots, la plus grande taille qui tient ---------- */
  var hNom = $('#nom');
  var cvs = document.createElement('canvas').getContext('2d');
  function decoupes(mots, n) {
    if (n === 1) return [[mots]];
    var r = [];
    for (var i = 1; i <= mots.length - n + 1; i++) decoupes(mots.slice(i), n - 1).forEach(function (s) { r.push([mots.slice(0, i)].concat(s)); });
    return r;
  }
  var PETITS = /^(de|du|des|et|la|le|les|à|au|aux|en|d’|l’|d'|l'|sur|chez)$/i;
  function ajusterNom() {
    if (!hNom) return;
    var cs = getComputedStyle(hNom), boite = hNom.parentNode.getBoundingClientRect();
    var W = boite.width - 4, tel_ = innerWidth < 980;
    var Hmax = tel_ ? innerHeight * .4 : Math.min(innerHeight * (DISPO === 'b' ? .32 : .36), 440);
    var maxPx = tel_ ? Math.min(innerWidth * .26, 128) : DISPO === 'b' ? 190 : 176;
    var fam = cs.fontFamily, sw = getComputedStyle(H).getPropertyValue('--sw').trim() || '400', si = getComputedStyle(H).getPropertyValue('--si').trim() || '400';
    function larg(t, it) { cvs.font = (it ? 'italic ' + si : sw) + ' 100px ' + fam; return cvs.measureText(t).width / 100; }
    var best = null, nMax = Math.min(4, MOTS_NOM.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS_NOM, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return larg(m.join(' '), n > 1 && i === n - 1); }));
      var px = Math.min(W / w, Hmax / (n * .95), maxPx);
      var score = px * (n === 2 ? 1.08 : 1) * (n === 1 && MOTS_NOM.length > 1 ? .97 : 1) * (n === 4 ? .94 : 1);
      l.forEach(function (m, i) {
        if (m.length === 1 && m[0].length <= 3) score *= .6;
        if (i < n - 1 && m.length > 1 && PETITS.test(m[m.length - 1])) score *= .9;
      });
      if (!best || score > best.s) best = { s: score, px: px, l: l };
    });
    hNom.style.fontSize = Math.floor(best.px) + 'px';
    hNom.innerHTML = best.l.map(function (m, i) { return '<span class="ln' + (best.l.length > 1 && i === best.l.length - 1 ? ' acc' : '') + '" aria-hidden="true"><span>' + e(m.join(' ')) + '</span></span>'; }).join('');
  }

  /* ---------- apparitions ---------- */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  var veille = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '100px' }) : null;
  function observer(page, sauf) {
    $$('.fx, .ap, .ph.rv', page).forEach(function (el) {
      if (sauf && sauf.contains(el)) return;
      if (calme || !vigie) el.classList.add('vu'); else vigie.observe(el);
    });
    if (veille) $$('[data-anim]', page).forEach(function (s) { veille.observe(s); });
  }

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.1 });

  /* ---------- la journée de lumière : la tache de soleil traverse le mur ---------- */
  var JR = null;
  function mesurerJournee() {
    var s = $('.page.on #journee');
    if (!s) { JR = null; return; }
    var r = s.getBoundingClientRect();
    JR = { top: r.top + scrollY, h: Math.max(1, s.offsetHeight - innerHeight + 72), imgs: $$('.jr-mur img', s), sol: $('.jr-sol', s), arts: $$('.jr-txt article', s), course: $$('.course span', s), heure: $('#jrHeure'), idx: 0, p: -1 };
  }
  var TEINTES = [[255, 246, 232], [255, 236, 190], [255, 226, 160], [255, 178, 118]];
  function melange(p) { var x = p * 3, i = Math.min(2, Math.floor(x)), f = x - i, a = TEINTES[i], b = TEINTES[i + 1]; return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(',') + ')'; }
  function journee(y) {
    if (!JR) return;
    var p = borne((y - JR.top + 72) / JR.h, 0, 1);
    if (Math.abs(p - JR.p) < .002) return;
    JR.p = p;
    var n = JR.imgs.length;
    JR.imgs.forEach(function (im, i) { im.style.opacity = borne(1.6 - Math.abs(p * (n - 1) - i) * 1.6, 0, 1).toFixed(3); });
    if (JR.sol) {
      JR.sol.style.transform = 'translate(' + (-30 + p * 80).toFixed(1) + '%,' + (14 - Math.sin(p * Math.PI) * 26).toFixed(1) + '%) rotate(' + (-6 - p * 26).toFixed(1) + 'deg) skewX(-16deg) scale(' + (1.15 - Math.sin(p * Math.PI) * .3).toFixed(3) + ')';
      var c = melange(p);
      if (JR.c !== c) { JR.c = c; $$('i', JR.sol).forEach(function (i) { i.style.background = c; }); }
    }
    var idx = Math.min(n - 1, Math.floor(p * n * .999));
    if (idx !== JR.idx) {
      JR.idx = idx;
      JR.arts.forEach(function (a, i) { a.classList.toggle('on', i === idx); });
      JR.course.forEach(function (a, i) { a.classList.toggle('on', i === idx); });
      if (JR.heure) JR.heure.textContent = J[idx].lumiere;
    }
  }
  function boucle(t) { if (lenis) lenis.raf(t); journee(window.scrollY); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);

  /* ---------- pages ---------- */
  var IDS = PAGES.map(function (p) { return p.id; });
  var courante = null, enCours = false, eclat = $('.eclat');
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function montrer(id) {
    courante = id;
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('.nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    observer($('.page[data-page="' + id + '"]'), ouvre ? $('.heros') : null);
    if (lenis) lenis.resize();
    requestAnimationFrame(function () { mesurerJournee(); journee(scrollY); });
  }
  function aller(id, voile) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    if (enCours) return;
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (!voile || calme) { montrer(id); enHaut(); return; }
    enCours = true;
    $('b', eclat).textContent = PAGES[IDS.indexOf(id)].nom;
    eclat.className = 'eclat entre';
    setTimeout(function () {
      montrer(id); enHaut();
      eclat.className = 'eclat sort';
      setTimeout(function () { eclat.className = 'eclat'; enCours = false; }, 1100);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    fermerMenu();
    if (a.id === 'mdBtn') choisir('dMode', S.mode);
    if (location.hash.slice(1) !== id) history.pushState(null, '', '#' + id);
    aller(id, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  /* ---------- menu du téléphone ---------- */
  var menu = $('#menu'), burger = $('.tete .burger');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); burger.focus(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 350); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- « Comment vous sentez-vous ? » : la lumière du site se règle ---------- */
  var S = { humeur: '', mode: MODES[0], quand: 4, prem: 1 };
  function humeur(k) {
    S.humeur = S.humeur === k ? '' : k;
    T.humeurs.forEach(function (h) { H.classList.toggle('hum-' + h.k, h.k === S.humeur); });
    $$('.choix button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-h') === S.humeur)); });
    var h = T.humeurs.filter(function (x) { return x.k === S.humeur; })[0];
    $$('#rsScene img').forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-h') === S.humeur); });
    $('#rsLum').textContent = h ? h.lumiere : 'Lumière du jour';
    var rai = $('#rsScene .rai'); rai.classList.remove('passe'); void rai.offsetWidth; rai.classList.add('passe');
    var rep = $('#rsRep');
    rep.style.opacity = 0;
    setTimeout(function () {
      rep.innerHTML = h ? fr(e(genre(h.reponse))) : 'Touchez ce qui vous ressemble : la lumière du site se règle sur vous, et votre demande de rendez-vous commence à s’écrire.';
      rep.style.opacity = 1;
      var b = $('#rsBtn');
      if (h && !b) rep.insertAdjacentHTML('afterend', '<a class="btn" id="rsBtn" href="#rendez-vous">Écrire ma demande avec ça</a>');
      if (!h && b) b.remove();
    }, 350);
    choisir('dHum', S.humeur);
    message();
  }
  $$('.choix button').forEach(function (b) { b.addEventListener('click', function () { humeur(b.getAttribute('data-h')); }); });

  /* ---------- au cabinet, chez vous, à distance ---------- */
  function mode(m) {
    S.mode = m;
    $$('.modes button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === m)); });
    $$('#mdScene img').forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-m') === m); });
    var rai = $('#mdScene .rai'); rai.classList.remove('passe'); void rai.offsetWidth; rai.classList.add('passe');
    $('#mdT').textContent = T.modes[m].t;
    $('#mdX').innerHTML = fr(e(texteMode(m)));
    $('#mdEtat').innerHTML = etatMode(m);
    $('#mdPrev').innerHTML = T.modes[m].prevoir.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('');
    choisir('dMode', m);
    message();
  }
  $$('.modes button').forEach(function (b) { b.addEventListener('click', function () { mode(b.getAttribute('data-m')); }); });

  /* ---------- la demande ---------- */
  function choisir(boite, v) { $$('#' + boite + ' button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  var texte = '';
  function message() {
    var h = T.humeurs.filter(function (x) { return x.k === S.humeur; })[0];
    var p = ($('#dPrenom').value || '').trim(), mot = ($('#dMot').value || '').trim();
    var quand = T.moments[S.quand];
    texte = 'Bonjour' + (prenom ? ' ' + prenom : '') + ',\n\n' + (p ? 'Je m’appelle ' + p + '. ' : '') + (h ? 'En ce moment, ' + h.msg + '. ' : '') +
      'J’aimerais prendre rendez-vous pour ' + (S.prem ? 'une première séance ' : 'une séance ') + PR.de + ' ' + T.modes[S.mode].mot +
      (S.quand < 4 ? ', plutôt ' + quand.toLowerCase().replace(/^le samedi$/, 'le samedi') : '') + '.\n' + (mot ? mot + '\n' : '') +
      'Pouvez-vous me dire vos disponibilités et le tarif ?\n\nMerci, à bientôt' + (p ? ',\n' + p : '.');
    $('#dMsg').textContent = texte;
    var enc = encodeURIComponent(texte);
    var sms = $('#dSms'); if (sms) sms.href = 'sms:' + intl + '?body=' + enc;
    var ml = $('#dMail'); if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + enc;
  }
  [['dHum', function (v) { if (v !== S.humeur) humeur(v); else humeur(v); }], ['dMode', function (v) { mode(v); }], ['dQuand', function (v) { S.quand = +v; choisir('dQuand', v); message(); }], ['dPrem', function (v) { S.prem = +v; choisir('dPrem', v); message(); }]]
    .forEach(function (x) { $('#' + x[0]).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) x[1](b.getAttribute('data-v')); }); });
  ['#dPrenom', '#dMot'].forEach(function (s) { $(s).addEventListener('input', message); });
  var cp = $('#dCopier'); if (cp) cp.addEventListener('click', function () { try { navigator.clipboard.writeText(texte); cp.textContent = 'Message copié'; } catch (x) {} });
  message();

  /* ---------- départ ---------- */
  var depart = location.hash.slice(1);
  var ouvre = H.classList.contains('ouverture') && (!depart || depart === 'accueil');
  if (!ouvre) H.classList.remove('ouverture');
  var pret = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ajusterNom();
  pret.then(function () { ajusterNom(); mesurerJournee(); });
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(function () { ajusterNom(); mesurerJournee(); if (lenis) lenis.resize(); }, 150); });
  window.addEventListener('load', function () { mesurerJournee(); if (lenis) lenis.resize(); });
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');

  /* ---------- l'ouverture : les volets entrouverts, un rai de lumière qui s'élargit, puis la pièce ---------- */
  function entreeHeros() {
    if (hNom && !calme) hNom.classList.add('brille');
    $$('.heros .fx, .heros .ap, .heros .ph.rv').forEach(function (el) { el.classList.add('vu'); });
  }
  if (!ouvre) { entreeHeros(); return; }
  if (lenis) lenis.stop();
  document.body.insertAdjacentHTML('beforeend', '<div class="volets" aria-hidden="true"><i class="g"></i><i class="d"></i><div class="faisceau"></div></div>');
  var vg = $('.volets .g'), vd = $('.volets .d'), fa = $('.volets .faisceau');
  var heroImg = $('.heros .h-photo img');
  var attente = [pret];
  if (heroImg) attente.push(heroImg.decode ? heroImg.decode().catch(function () {}) : new Promise(function (ok) { if (heroImg.complete) ok(); else heroImg.onload = heroImg.onerror = ok; }));
  var charge = false;
  Promise.race([Promise.all(attente), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(function () { charge = true; });
  function doux(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function dessiner(p, q) {
    var ecart = .5 + 9 * doux(p) + q * q * 90;
    var vw = innerWidth / 100;
    vg.style.transform = 'translateX(' + (-ecart / 2 * vw).toFixed(1) + 'px) skewX(-12deg)';
    vd.style.transform = 'translateX(' + (ecart / 2 * vw).toFixed(1) + 'px) skewX(-12deg)';
    fa.style.opacity = (Math.min(1, p * 1.4) * (1 - q)).toFixed(3);
    fa.style.transform = 'skewX(-12deg) scaleX(' + (.15 + doux(p) * .8 + q * 2).toFixed(3) + ')';
  }
  var fige = param('ouverture');
  if (fige !== null) {
    var f = +fige;
    dessiner(Math.min(1, f), Math.max(0, f - 1));
    if (f >= 1) { observer($('.heros')); entreeHeros(); }
    return;
  }
  var t0 = performance.now(), tq = 0, D = 1150, DQ = 1150, revele = false;
  requestAnimationFrame(function image(now) {
    var p = Math.min(1, (now - t0) / D);
    if (p >= 1 && charge && !tq) tq = now;
    if (!tq && p >= 1) p = 1;
    var q = tq ? Math.min(1, (now - tq) / DQ) : 0;
    dessiner(p, q);
    if (q > .18 && !revele) { revele = true; entreeHeros(); }
    if (q < 1) return requestAnimationFrame(image);
    $('.volets').remove();
    H.classList.remove('ouverture');
    if (lenis) lenis.start();
    if (vigie) observer($('.heros'));
  });
})();
