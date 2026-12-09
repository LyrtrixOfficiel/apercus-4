/* Famille bien-être « Cocon » (09/12/2026). Écrit toute la maquette à partir de window.FICHE (voir _outils/generer.py),
   de window.COCON_PHOTOS et window.COCON_OBJETS (_commun/catalogue.js).
   Un magazine lifestyle de saison, joyeux : le nom du praticien en titre de couverture, des gros titres qui rebondissent,
   un collage de vraies photos détourées (tasses, agrumes, plantes, mains...) sur des aplats francs, une mise en page qui
   change à chaque rubrique. Trois moments utiles : le test « De quoi avez-vous besoin ? » (le site compose la suggestion),
   la pause d'une minute guidée, le bon cadeau qu'on compose ; la demande part par SMS ou par mail depuis le téléphone du
   visiteur. Ne lit jamais le réglage « mouvements réduits » : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture (la
   couverture qui se compose), ?ouverture=0.4 la fige (0 à 1 : le chargement ; 1 à 2 : la transition), pour les captures.
   Essais : ?palette=abricot|pistache|lilas|ciel|beurre|framboise  ?polices=gourmand|chic|bonbon  ?dispo=a|b|c  ?date=2027-05-01 */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var PH = window.COCON_PHOTOS || {}, OB = window.COCON_OBJETS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nw(t) { return e(t).replace(/(\S*-\S*)/g, '<span class="nw">$1</span>'); } // un mot à trait d'union ne se coupe pas
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var calme = H.classList.contains('calme');

  /* ---------------- les forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var GRAINE = F.graine || 7;
  var hasard = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(GRAINE * 7919 + 13);
  function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* ---------------- le praticien, d'après sa fiche ---------------- */
  var nom = (F.nom || F.personne || 'Votre cabinet').trim();
  var personne = (F.personne || '').trim();
  var prenom = F.prenom || (personne.split(/\s+/)[0] || '');
  var acc = F.accroche || '';
  var metierAcc = ((/^(.+?) (?:à|au|aux) [A-ZÀ-Ý]/.exec(acc) || [])[1] || '') || F.metier || 'Praticienne bien-être';
  if (F.sexe === 'F' && /^Praticien\b(?!ne)/.test(metierAcc)) metierAcc = metierAcc.replace(/^Praticien/, 'Praticienne');
  if (F.sexe === 'M' && /^Praticienne\b/.test(metierAcc)) metierAcc = metierAcc.replace(/^Praticienne/, 'Praticien');
  var ville = F.ville || '';
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var qui = prenom || nom; // pour « Audrey vous le précise »
  var telAff = F.mobile || F.tel || '';
  var telNum = telAff.replace(/[^\d+]/g, '');
  var telLien = F.telLien || (telNum ? 'tel:' + telNum : '');
  var smsOk = /^(\+33|0)[67]/.test(telNum);
  var smsNum = telNum.replace(/^0/, '+33');
  var mail = F.mail || '';
  var rdv = F.rdv || 'Sur rendez-vous';
  var PERSO = (F.photos || []).slice();
  var credits = {};

  /* ---------------- les rubriques (ce que la spécialité remplit si elle est connue) ---------------- */
  var RUB = {
    corps: { serv: 'Les massages bien-être', bes: 'Relâcher le corps', kick: 'Le corps', un: 'un massage bien-être', unB: 'un moment pour relâcher le corps',
      p1: 'Des mains, une huile tiède, du temps : un massage bien-être, c’est une heure où le corps n’a plus rien à porter.',
      p2: 'On vient pour un dos noué, des jambes lourdes, une fatigue qui s’installe, ou simplement pour le plaisir d’être bien.',
      pb: 'Un dos noué, des jambes lourdes, une fatigue qui s’installe : le corps garde tout. Ici, on prend le temps de le relâcher, sans se presser.',
      pour: ['Le dos et la nuque', 'Les jambes lourdes', 'Le plaisir, tout simplement'], ph: ['massage-02', 'massage-03', 'massage-10', 'massage-04', 'massage-09'], ob: ['flacons', 'main-ouverte'], det: 'vos massages' },
    energie: { serv: 'Les soins énergétiques', bes: 'Retrouver de l’élan', kick: 'L’énergie', un: 'un soin énergétique', unB: 'un moment pour retrouver de l’élan',
      p1: 'Un soin énergétique se reçoit allongé, habillé, les yeux fermés. Les mains se posent ou restent juste au-dessus, et l’on se laisse aller.',
      p2: 'Beaucoup y viennent quand ils se sentent vidés, éparpillés, ou au moment d’un changement de saison ou de vie.',
      pb: 'Rien de grave, juste plus d’élan. Un temps calme, allongé, les yeux fermés, pour se recentrer et repartir avec un peu de soleil en réserve.',
      pour: ['Un coup de mou', 'Un changement', 'Le besoin de se recentrer'], ph: ['energie-01', 'energie-06', 'energie-02', 'energie-03'], ob: ['freesia', 'main-levee'], det: 'vos soins énergétiques' },
    calme: { serv: 'La relaxation', bes: 'Faire le calme', kick: 'Le calme', un: 'une séance de relaxation', unB: 'un moment pour faire le calme',
      p1: 'Respirer, relâcher, se poser : la relaxation guide pas à pas vers un état plus tranquille, avec des gestes simples à refaire chez soi.',
      p2: 'Pour les nuits agitées, les journées qui débordent, ou un rendez-vous important qui approche.',
      pb: 'Les listes, les messages, les pensées qui tournent la nuit... Un temps guidé, au calme, pour poser tout ça et retrouver un peu d’espace.',
      pour: ['Le sommeil', 'Les journées qui débordent', 'Un grand rendez-vous'], ph: ['detente-01', 'cocon-04', 'detente-05', 'energie-07'], ob: ['tasses-duo', 'plante-verte'], det: 'vos séances' },
    ecoute: { serv: 'L’accompagnement', bes: 'Déposer ce qui pèse', kick: 'L’écoute', un: 'un accompagnement', unB: 'un temps pour déposer ce qui pèse',
      p1: 'Parfois, ce qui fait du bien, c’est d’abord d’être écouté. Un temps pour parler, mettre des mots, et repartir avec quelques clés à soi.',
      p2: 'Une période chargée, une décision à prendre, des émotions qui débordent : on avance à votre rythme, sans jugement.',
      pb: 'Une période chargée, une décision à prendre, des émotions qui débordent. Parfois, ce qui fait du bien, c’est d’abord d’être écouté.',
      pour: ['Une période chargée', 'Un cap à passer', 'Mettre des mots'], ph: ['cocon-03', 'cocon-05', 'cocon-06', 'cocon-08'], ob: ['coussins', 'tasses-duo'], det: 'vos accompagnements' },
    visage: { serv: 'Les soins du visage', bes: 'Un moment pour soi', kick: 'Le visage', un: 'un soin du visage', unB: 'un moment rien qu’à moi',
      p1: 'Des gestes doux sur le visage, la nuque et le cuir chevelu : les traits se relâchent, le visage se repose.',
      p2: 'Un soin pour se faire du bien, avant un grand jour ou juste comme ça.',
      pb: 'Pas besoin d’avoir mal quelque part pour s’offrir un moment. Une parenthèse douce, juste parce que ça fait du bien.',
      pour: ['Les traits tirés', 'Avant un grand jour', 'Juste comme ça'], ph: ['visage-01', 'visage-04', 'visage-03', 'visage-05'], ob: ['rose-jaune', 'agrumes'], det: 'vos soins du visage' },
    ateliers: { serv: 'Les ateliers', bes: 'Se retrouver à plusieurs', kick: 'À plusieurs', un: 'un atelier', unB: 'un atelier à plusieurs',
      p1: 'En petit groupe, on apprend des gestes simples pour prendre soin de soi au quotidien : respirer, s’étirer, se masser les mains, ralentir.',
      p2: 'Entre amis, entre collègues ou en famille, c’est aussi une jolie idée de sortie.',
      pb: 'En petit groupe, on apprend des gestes simples pour prendre soin de soi au quotidien. Entre amis, entre collègues ou en famille.',
      pour: ['Entre amis', 'En entreprise', 'En famille'], ph: ['atelier-02', 'atelier-04', 'atelier-03'], ob: ['tasses-pile', 'palmier'], det: 'vos ateliers' }
  };
  var SPEC_CLE = { massage: 'corps', energie: 'energie', relaxation: 'calme', accompagnement: 'ecoute', visage: 'visage', ateliers: 'ateliers',
    corps: 'corps', calme: 'calme', ecoute: 'ecoute', reiki: 'energie', sophrologie: 'calme', reflexologie: 'corps' };
  var connues = (function () {
    var out = [];
    (F.specialites || []).forEach(function (s) { var k = SPEC_CLE[String(s).toLowerCase()]; if (k && out.indexOf(k) < 0) out.push(k); });
    if (out.length) return out;
    var t = [F.metier, acc, F.nom, F.description, (F.approche || []).join(' ')].join(' ');
    [[/massag|modelage|head ?spa|r[ée]flexo|drainage/i, 'corps'], [/reiki|magn[ée]t|[ée]nerg[ée]?ti|[ée]nergie|lithoth|chamani/i, 'energie'],
      [/relax|sophro|m[ée]dit|hypno|respir|sonore|\bbols?\b/i, 'calme'], [/accompagn|coach|[ée]coute|\bEFT\b|kin[ée]sio|th[ée]rapeut/i, 'ecoute'],
      [/visage|facial|kobido|beaut[ée]/i, 'visage'], [/atelier|yoga|stage|cercle/i, 'ateliers']].forEach(function (r) { if (r[0].test(t) && out.indexOf(r[1]) < 0) out.push(r[1]); });
    return out;
  })();
  // les rubriques affichées : celles qu'on connaît (mode « soin »), complétées par des besoins (mode « besoin ») jusqu'à 4
  var RUBS = connues.map(function (k) { return { k: k, m: 'serv' }; });
  ['corps', 'calme', 'energie', 'ecoute'].forEach(function (k) { if (RUBS.length < 4 && connues.indexOf(k) < 0) RUBS.push({ k: k, m: 'bes' }); });
  RUBS = RUBS.slice(0, 5);
  function titreRub(r) { return r.m === 'serv' ? RUB[r.k].serv : RUB[r.k].bes; }
  function unRub(r) { return r.m === 'serv' ? RUB[r.k].un : RUB[r.k].unB; }
  function rubDe(k) { for (var i = 0; i < RUBS.length; i++) if (RUBS[i].k === k) return RUBS[i]; return null; }

  /* ---------------- photos et objets ---------------- */
  var dejaPh = {};
  function photo(k, alt, tailles, charge) {
    if (!k) return '';
    if (typeof k === 'object') return '<img src="' + e(k.f) + '" alt="' + e(alt || 'Une photo de ' + nom) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    var cat = k.replace(/-\d+$/, ''), l = PH[cat] || [];
    for (var i = 0; i < l.length; i++) if (l[i][0] === k) credits[l[i][1]] = 1;
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function perso() { return PERSO.length ? { f: PERSO.shift() } : null; }
  function choisirPh(liste) { for (var i = 0; i < liste.length; i++) if (!dejaPh[liste[i]]) { dejaPh[liste[i]] = 1; return liste[i]; } return liste[0]; }
  function ill(k) { return typeof k === 'object' ? '' : '<span class="ill">photo d’illustration</span>'; }
  function objet(k, o) {
    o = o || {};
    var d = OB[k]; if (!d) return '';
    credits[d[1]] = 1;
    var st = (o.x != null ? '--x:' + o.x + ';' : '') + (o.y != null ? '--y:' + o.y + ';' : '') + (o.w != null ? '--w:' + o.w + ';' : '') + '--r:' + (o.r || 0) + 'deg;' + (o.z ? '--z:' + o.z + ';' : '') + (o.d ? '--d:' + o.d + 's;' : '') + (o.k != null ? '--k:' + o.k + ';' : '');
    return '<i class="ob ' + (o.cls || '') + '" style="' + st + '" data-ob="' + k + '"><img src="../_commun/objets/' + k + (o.grand ? '' : '-500') + '.webp" alt="' + e(o.alt == null ? d[2] : o.alt) + '" loading="' + (o.tot ? 'eager' : 'lazy') + '" decoding="async"></i>';
  }

  /* ---------------- la date (réelle, ou ?date= pour essayer) ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11, 0) : new Date(); })();
  var JOUR0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var MOIS = AUJ.getMonth();
  var SAISON = MOIS === 11 || MOIS < 2 ? 'hiver' : MOIS < 5 ? 'printemps' : MOIS < 8 ? 'ete' : 'automne';
  function paques(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), ee = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * ee + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), j = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, j); }
  function dimanche(y, mo, n) { var d = new Date(y, mo, 1); d.setDate(1 + (7 - d.getDay()) % 7 + (n - 1) * 7); return d; }
  function dernierDim(y, mo) { var d = new Date(y, mo + 1, 0); d.setDate(d.getDate() - d.getDay()); return d; }
  function fetes(y) {
    var meres = dernierDim(y, 4), pent = paques(y); pent.setDate(pent.getDate() + 49);
    if (meres.getTime() === pent.getTime()) meres = dimanche(y, 5, 1);
    return [{ id: 'noel', nom: 'Noël', d: new Date(y, 11, 25) }, { id: 'valentin', nom: 'La Saint-Valentin', d: new Date(y, 1, 14) },
      { id: 'grands-meres', nom: 'La fête des grands-mères', d: dimanche(y, 2, 1) }, { id: 'meres', nom: 'La fête des mères', d: meres },
      { id: 'peres', nom: 'La fête des pères', d: dimanche(y, 5, 3) }];
  }
  var PROCHAINES = fetes(AUJ.getFullYear()).concat(fetes(AUJ.getFullYear() + 1)).filter(function (f) { return f.d >= JOUR0; })
    .sort(function (a, b) { return a.d - b.d; }).slice(0, 3).map(function (f) { f.j = Math.round((f.d - JOUR0) / 864e5); return f; });
  function dans(j) { return j === 0 ? 'aujourd’hui' : j === 1 ? 'demain' : 'dans ' + j + ' jours'; }

  /* ---------------- le test : six états, une suggestion ---------------- */
  var ETATS = [
    { id: 'fatigue', l: 'La fatigue', le: 'la fatigue', t: 'La fatigue, ça se dépose.', p: 'Quand on court depuis des semaines, le corps finit par réclamer. Un long moment allongé, au chaud, sans rien à faire : c’est souvent là que la fatigue lâche prise.', r: ['corps', 'calme', 'energie', 'visage'], ob: 'tasses-pile', c: 'var(--c)' },
    { id: 'tensions', l: 'Les tensions', le: 'les tensions', t: 'Les épaules redescendent ici.', p: 'Nuque raide, dos noué, mâchoire serrée : on garde tout dans le corps. Avec des gestes attentifs et un peu de temps, les nœuds se défont un à un.', r: ['corps', 'visage', 'calme', 'energie'], ob: 'eucalyptus', c: 'var(--d)' },
    { id: 'plat', l: 'Le moral à plat', le: 'le moral un peu à plat', t: 'On rallume la lumière.', p: 'Rien de grave, juste moins d’élan qu’avant. Un moment pour se sentir à nouveau bien dans son corps, et repartir avec un peu de soleil en réserve.', r: ['energie', 'corps', 'ateliers', 'ecoute'], ob: 'agrumes-pile', c: 'var(--a)' },
    { id: 'tete', l: 'La tête trop pleine', le: 'la tête trop pleine', t: 'On fait de la place.', p: 'Les listes, les messages, les pensées qui tournent la nuit. Un temps calme, guidé, pour poser tout ça et retrouver un peu d’espace.', r: ['calme', 'ecoute', 'energie', 'corps'], ob: 'plante-verte', c: 'var(--b)' },
    { id: 'douceur', l: 'Un besoin de douceur', le: 'un besoin de douceur', t: 'Rien que pour vous.', p: 'Pas besoin d’avoir mal quelque part pour s’offrir un moment. Une parenthèse douce, juste parce que ça fait du bien.', r: ['visage', 'corps', 'calme', 'energie'], ob: 'rose-jaune', c: 'var(--d)' },
    { id: 'curiosite', l: 'Simple curiosité', le: 'la curiosité', t: 'Bienvenue, on vous explique tout.', p: 'Jamais essayé ? C’est le bon moment. Une première séance ne demande rien de spécial : on parle d’abord, et vous décidez de tout.', r: ['corps', 'energie', 'calme', 'ecoute'], ob: 'mandarines', c: 'var(--c)' }
  ];

  /* ---------------- la pause : six gestes de dix secondes ---------------- */
  var GESTES = [
    { ob: 'tasses-duo', t: 'Posez ce que vous tenez.', s: 'Calez bien votre dos. Les mains se posent sur les cuisses.', c: 'var(--c)' },
    { ob: 'coussins', t: 'Sentez vos pieds.', s: 'Les deux bien à plat sur le sol, lourds, posés.', c: 'var(--b)' },
    { ob: 'palmier', t: 'Montez les épaules.', s: 'Jusqu’aux oreilles... puis lâchez tout, d’un coup.', c: 'var(--d)' },
    { ob: 'eucalyptus', t: 'Ouvrez les mains.', s: 'Paumes vers le ciel, les doigts se dénouent.', c: 'var(--a)' },
    { ob: 'plante-verte', t: 'Regardez au loin.', s: 'Une fenêtre, une plante, le ciel : quelque chose de loin et de doux.', c: 'var(--c)' },
    { ob: 'orange', t: 'Inspirez grand.', s: 'Puis soufflez longtemps, comme pour faire durer.', c: 'var(--b)' }
  ];

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'une', nom: 'À la une', c: 'var(--a)', ob: 'tasses-pile', fo: 'p. 1' },
    { id: 'soins', nom: 'Au programme', c: 'var(--b)', ob: 'flacons', fo: 'p. 2' },
    { id: 'pause', nom: 'La pause', c: 'var(--c)', ob: 'plante-verte', fo: 'p. 3' },
    { id: 'offrir', nom: 'Offrir', c: 'var(--d)', ob: 'cadeau-bleu', fo: 'p. 4' },
    { id: 'rendez-vous', nom: 'Rendez-vous', c: 'var(--a)', ob: 'pavots', fo: 'p. 5' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* =============================== la couverture =============================== */
  var heroPh = perso() || (function () {
    var k0 = connues[0];
    if (k0) return choisirPh(RUB[k0].ph);
    return choisirPh(melange(['detente-07', 'detente-06', 'cocon-01', 'detente-08', 'energie-07', 'cocon-09']));
  })();
  if (typeof heroPh === 'string') dejaPh[heroPh] = 1;
  var JOYEUX = melange(['tasses-pile', 'agrumes-pile', 'plante-verte', 'mandarines', 'pavots', 'rose-jaune', 'cactus', 'tasses-duo', 'palmier', 'freesia', 'agrumes', 'succulente']);
  var POSES = {
    a: [{ x: '-16%', y: '-6%', w: '34%', r: -10 }, { x: '74%', y: '56%', w: '36%', r: 8 }, { x: '-10%', y: '66%', w: '30%', r: 6 }],
    b: [{ x: '68%', y: '-4%', w: '34%', r: 10 }, { x: '62%', y: '62%', w: '40%', r: -6 }, { x: '6%', y: '74%', w: '28%', r: 4 }],
    c: [{ x: '-24%', y: '8%', w: '38%', r: -8 }, { x: '78%', y: '50%', w: '38%', r: 10 }, { x: '28%', y: '78%', w: '30%', r: -4 }]
  }[DISPO];
  var nomMots = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);
  var listeServ = connues.map(function (k) { return RUB[k].serv.replace(/^(Les |La |L’)/, ''); });
  var couvTxt = connues.length
    ? '<b>' + e(cap(listeServ.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' et $1'))) + '</b> : un moment rien qu’à vous, ' + e(rdv.charAt(0).toLowerCase() + rdv.slice(1)) + (ville ? ', ' + e(aVille) : '') + '.'
    : '<b>Un moment rien qu’à vous</b>, pour relâcher le corps, faire le calme et repartir plus léger. ' + e(rdv) + (ville ? ', ' + e(aVille) : '') + '.';
  var prochaineFete = PROCHAINES[0];
  var TITRES = [
    { h: '#test', s: 'Le test', b: 'De quoi avez-vous besoin ?', p: 'Six réponses, une suggestion sur mesure.' },
    { h: '#pause', s: 'La pause', b: 'Une minute pour souffler', p: 'Six petits gestes, ici, maintenant.' },
    { h: '#offrir', s: 'Offrir', b: 'Un moment à offrir', p: prochaineFete && prochaineFete.j < 60 ? cap(prochaineFete.nom.replace(/^La /, 'la ')) + ' ' + dans(prochaineFete.j) + ' : le bon cadeau.' : 'Le bon cadeau, composé en deux minutes.' }
  ];
  var couv = '<section class="couv" id="x-couv" aria-label="À la une">' +
    (DISPO === 'c' ? '' : '<div class="couv-texte">') + '<div class="couv-tete"><div class="couv-kick"><p class="kick">' + nw(metierAcc) + '</p>' + (ville ? '<p class="kick">' + nw(aVille) + '</p>' : '') + '</div>' +
    '<h1 class="t couv-nom" aria-label="' + e(nom) + '"><span class="ln">' + e(nom) + '</span></h1></div>' +
    (DISPO === 'c' ? '' : '<p class="couv-txt">' + couvTxt + '</p><div class="btns"><a class="btn" href="#rendez-vous">Prendre rendez-vous</a>' + (telLien ? '<a class="btn clair" href="' + e(telLien) + '">' + e(telAff) + '</a>' : '') + '</div></div>') +
    (DISPO === 'c' ? '<div class="couv-texte"><p class="couv-txt">' + couvTxt + '</p><div class="btns"><a class="btn" href="#rendez-vous">Prendre rendez-vous</a>' + (telLien ? '<a class="btn clair" href="' + e(telLien) + '">' + e(telAff) + '</a>' : '') + '</div></div>' : '') +
    '<div class="couv-ph"><div class="forme">' + photo(heroPh, typeof heroPh === 'object' ? '' : 'Un moment de détente', '(max-width: 900px) 90vw, 40vw', 'eager') + ill(heroPh) + '</div>' +
    POSES.map(function (p, i) { return objet(JOYEUX[i], { x: p.x, y: p.y, w: p.w, r: p.r, k: i, tot: true, z: 4 }); }).join('') + '</div>' +
    '<ul class="couv-titres">' + TITRES.map(function (t, i) { return '<li style="--k:' + i + '"><a href="' + t.h + '"><small>' + e(t.s) + '</small><b>' + e(t.b) + '</b><span>' + e(t.p) + '</span></a></li>'; }).join('') + '</ul>' +
    '<div class="pastille" aria-hidden="true"><div><b>' + e(rdv.length < 22 ? rdv : 'Sur rendez-vous') + '</b>' + (ville && ville.length < 18 ? '<small>' + e(aVille) + '</small>' : '') + '</div></div>' +
    '</section>';

  /* =============================== le test =============================== */
  var test = '<section class="sec test" id="x-test" aria-labelledby="t-test"><div class="sec-in test-in">' +
    '<div><p class="onglet"><i>?</i>Le test du numéro</p><h2 class="t grand rebond" id="t-test">De quoi avez-vous besoin ?</h2>' +
    '<p class="p rv">Touchez ce qui vous ressemble aujourd’hui : le site vous compose la suite, et ' + e(qui) + ' saura de quoi vous parlez.</p>' +
    '<div class="pils rv" role="group" aria-label="Aujourd’hui, plutôt">' + ETATS.map(function (s) { return '<button class="pil" type="button" data-etat="' + s.id + '" aria-pressed="false">' + e(s.l) + '</button>'; }).join('') + '</div></div>' +
    '<div class="res rv" id="res" aria-live="polite"><div class="res-vide"><p class="kick">Votre résultat</p><p class="t">Choisissez une réponse, la page se compose.</p><p class="p">Six réponses possibles, aucune mauvaise. Vous pourrez changer d’avis autant que vous voulez.</p></div>' +
    '<div class="res-ob">' + objet('mandarines', { r: -6, alt: '' }) + '</div></div>' +
    '</div></section>';

  /* =============================== le sommaire =============================== */
  var SOMM = [
    { h: '#soins', b: 'Au programme', p: connues.length ? cap(listeServ.join(', ').replace(/, ([^,]*)$/, ' et $1')) + ', racontés simplement.' : 'Ce qu’on vient chercher ici, et comment se passe une séance.', ob: 'flacons', c: 'var(--b)' },
    { h: '#pause', b: 'La pause', p: 'Une minute guidée, à faire là où vous êtes.', ob: 'plante-verte', c: 'var(--c)' },
    { h: '#offrir', b: 'Offrir', p: 'Le bon cadeau, pour quelqu’un qui le mérite.', ob: 'cadeau-bleu', c: 'var(--d)' },
    { h: '#rendez-vous', b: 'Rendez-vous', p: 'Votre demande s’écrit toute seule, et part de votre téléphone.', ob: 'pavots', c: 'var(--a)' }
  ];
  var somm = '<section class="sec" id="x-sommaire" aria-labelledby="t-somm"><div class="sec-in"><p class="onglet"><i>≡</i>Au sommaire</p>' +
    '<h2 class="t moyen rebond" id="t-somm">Dans ce numéro</h2><ul class="somm-l">' +
    SOMM.map(function (s, i) { return '<li class="rv" style="--d:' + (i * .07) + 's"><a href="' + s.h + '" style="--sc:' + s.c + '"><span class="fo">p. ' + (i + 2) + '</span><b>' + e(s.b) + '</b><span>' + e(s.p) + '</span>' + objet(s.ob, { r: i % 2 ? 8 : -8, alt: '' }) + '</a></li>'; }).join('') +
    '</ul></div></section>';

  /* =============================== le portrait =============================== */
  var portPh = perso();
  var mots = F.description || (F.approche && F.approche[0]) || '';
  var apropos = (F.apropos || []).filter(Boolean);
  var portrait = '<section class="sec portrait" id="x-portrait" aria-labelledby="t-port"><div class="sec-in port-in">' +
    '<div class="port-ph rv"><div class="port-cadre">' + (portPh ? photo(portPh, 'Portrait de ' + (personne || nom)) : '<div class="port-vide"><div><b>Ici, votre portrait</b><small>Une photo de vous, souriante ou au travail, change tout pour qui hésite à réserver.</small></div></div>') + '</div>' +
    objet(JOYEUX[3], { x: '62%', y: '68%', w: '46%', r: 8, cls: 'rv-ob' }) + '</div>' +
    '<div><p class="onglet"><i>♥</i>Le portrait</p><h2 class="t grand rebond" id="t-port">' + e(personne && personne !== nom ? personne : (prenom && prenom !== nom ? prenom : 'Qui vous reçoit')) + '</h2>' +
    '<p class="kick rv">' + nw(metierAcc) + (ville ? ' ' + nw(aVille) : '') + '</p>' +
    (mots ? '<p class="citation rv">' + e(mots) + '</p>' : '<p class="citation rv">' + ici('Ici, quelques mots de vous : ce qui vous a ' + (F.sexe === 'M' ? 'mené' : 'menée') + ' au bien-être, ce que vous aimez dans ce métier.') + '</p>') +
    '<div class="galets rv">' + (apropos.length ? apropos.map(function (a) { return '<span>' + e(a) + '</span>'; }).join('') :
      '<span class="vide">Ici, depuis quand</span><span class="vide">Ici, vos formations</span><span class="vide">Ici, votre façon de faire</span>') + '</div></div>' +
    '</div></section>';

  /* =============================== la saison =============================== */
  var SAI = {
    hiver: { m: 'Hiver', t: 'La saison du cocon.', p: 'Les jours raccourcissent, on rentre plus tôt, on se pelotonne. C’est le bon moment pour un vrai temps au chaud, rien que pour soi.', ph: 'cocon-02', ob: 'tasses-duo' },
    printemps: { m: 'Printemps', t: 'On secoue l’hiver.', p: 'Les jours rallongent, l’envie de bouger revient. Un moment pour faire le tri, retrouver de l’élan et repartir léger.', ph: 'detente-02', ob: 'freesia' },
    ete: { m: 'Été', t: 'Le corps en vacances.', p: 'Chaleur, jambes lourdes, rythme qui change : un moment de fraîcheur et de lenteur, avant ou après les grandes journées.', ph: 'detente-09', ob: 'agrumes' },
    automne: { m: 'Automne', t: 'La rentrée, en douceur.', p: 'Retour des agendas pleins et des journées courtes. On pose les bases d’une saison plus calme, avec un rendez-vous rien qu’à soi.', ph: 'cocon-07', ob: 'mandarines' }
  }[SAISON];
  var fetePr = PROCHAINES[0];
  var saison = '<section class="sec saison" id="x-saison" aria-labelledby="t-sai"><div class="sec-in sai-in"><div>' +
    '<p class="onglet"><i>☼</i>La saison</p><p class="sai-mois rebond" aria-hidden="true">' + SAI.m + '</p><h2 class="t moyen rebond" id="t-sai">' + e(SAI.t) + '</h2>' +
    '<p class="p rv" style="margin:18px 0 26px;font-size:19px">' + e(SAI.p) + (fetePr && fetePr.j < 50 ? ' Et ' + e(fetePr.id === 'noel' ? 'Noël' : fetePr.nom.charAt(0).toLowerCase() + fetePr.nom.slice(1)) + ' arrive ' + dans(fetePr.j) + ' : un moment de douceur, c’est un cadeau qui ne prend pas de place.' : '') + '</p>' +
    '<div class="btns rv"><a class="btn" href="#offrir">Offrir un moment</a><a class="btn clair" href="#rendez-vous">Réserver le mien</a></div></div>' +
    '<div class="sai-ph"><figure class="ph-rv">' + photo(SAI.ph, 'Un moment au chaud') + ill(SAI.ph) + '</figure>' + objet(SAI.ob, { x: '-10%', y: '62%', w: '42%', r: -8, cls: 'rv-ob', d: .3 }) + '</div>' +
    '</div></section>';

  /* =============================== le lieu (photos du praticien) =============================== */
  var lieu = '';
  if (PERSO.length >= 1) {
    var reste = PERSO.splice(0, PERSO.length), vues = reste.slice(0, 6), autres = reste.length - vues.length;
    lieu = '<section class="sec" id="x-lieu" aria-labelledby="t-lieu"><div class="sec-in"><p class="onglet"><i>⌂</i>Le lieu</p><h2 class="t moyen rebond" id="t-lieu">Bienvenue chez ' + e(prenom && prenom !== nom ? prenom : nom) + '</h2>' +
      '<div class="lieu-g n' + vues.length + '">' + vues.map(function (f, i) { return '<figure class="ph-rv">' + photo({ f: f }, 'Une photo de ' + nom) + (autres > 0 && i === vues.length - 1 ? '<figcaption class="plus">+ ' + autres + ' photo' + (autres > 1 ? 's' : '') + '</figcaption>' : '') + '</figure>'; }).join('') +
      '</div></div></section>';
  }

  /* =============================== page : au programme =============================== */
  function tete(p, kick, titre, txt, obs) {
    return '<header class="tp" style="--pc:' + p.c + '"><div class="tp-in"><div><p class="kick">' + kick + '</p><h1 class="t rebond">' + titre + '</h1><p class="p rv">' + txt + '</p></div>' +
      '<div class="tp-ob">' + obs.map(function (o, i) { return objet(o, { x: i ? '42%' : '0%', y: i ? '22%' : '0%', r: i ? 9 : -7, cls: 'rv-ob', d: .15 + i * .15, w: i ? '52%' : '58%' }); }).join('') + '</div></div></header>';
  }
  var VUES = ['rub-v1', 'rub-v3', 'rub-v2', 'rub-v1', 'rub-v3'];
  var RCOUL = ['var(--b)', 'var(--c)', 'var(--d)', 'var(--a)', 'var(--b)'];
  var rubs = RUBS.map(function (r, i) {
    var R = RUB[r.k], ph = choisirPh(R.ph), serv = r.m === 'serv';
    return '<section class="rub ' + VUES[i % VUES.length] + '" id="x-rub-' + r.k + '" style="--rc:' + RCOUL[i % RCOUL.length] + '" aria-labelledby="t-rub-' + r.k + '"><div class="rub-in">' +
      '<div class="rub-ph"><figure class="ph-rv">' + photo(ph, '') + ill(ph) + '</figure>' + objet(R.ob[0], { x: i % 2 ? '-8%' : '72%', y: '64%', w: '36%', r: i % 2 ? -8 : 9, cls: 'rv-ob', d: .35 }) + '</div>' +
      '<div><span class="rub-num">' + e(serv ? R.kick : 'Pour ' + R.bes.charAt(0).toLowerCase() + R.bes.slice(1)) + '</span><h2 class="t rebond" id="t-rub-' + r.k + '">' + e(serv ? R.serv : R.bes) + '</h2>' +
      '<p class="p lettrine rv">' + e(serv ? R.p1 : R.pb) + '</p>' + (serv ? '<p class="p rv">' + e(R.p2) + '</p>' : '') +
      '<div class="rub-pour rv">' + R.pour.map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + '</div>' +
      '<div class="rub-ici rv"><b>' + (serv ? 'Le détail' : 'Les soins de ' + e(qui)) + '</b>' + ici(serv ? 'Ici, ' + R.det + ' un par un : leur nom, leur durée, leur prix.' : 'Ici, ce que vous proposez pour ça : le nom du soin, sa durée, son prix.') + '</div>' +
      '<div class="btns rv" style="margin-top:22px"><a class="btn" href="#rendez-vous" data-rub="' + r.k + '">Demander ' + e(unRub(r)) + '</a></div>' +
      '</div></div></section>';
  }).join('');
  var rPh = [choisirPh(['cocon-03', 'cocon-08']), choisirPh(['lieu-02', 'lieu-04', 'detente-05']), choisirPh(RUB[RUBS[0].k].ph), choisirPh(['cocon-12', 'detente-07', 'cocon-10'])];
  var recit = '<section class="sec recit" id="x-recit" aria-labelledby="t-recit"><div class="sec-in"><p class="onglet"><i>✎</i>Une séance, racontée</p>' +
    '<p class="recit-t" id="t-recit">On arrive, <span class="pi" style="--d:.1s">' + photo(rPh[0], '') + '</span> on parle un peu de ce qui vous amène. Puis on s’installe au chaud <span class="pi" style="--d:.25s">' + photo(rPh[1], '') + '</span> et pendant un long moment, il n’y a <span class="ac">rien d’autre à faire</span> que se laisser aller <span class="pi" style="--d:.4s">' + photo(rPh[2], '') + '</span>. On revient doucement, un verre d’eau, <span class="pi" style="--d:.55s">' + photo(rPh[3], '') + '</span> et on repart plus léger.</p>' +
    '<small class="rv">Le déroulé exact dépend du soin : ' + e(qui) + ' vous l’explique au premier rendez-vous. Photos d’illustration.</small></div></section>';
  var tar = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var tarifs = '<section class="sec" id="x-tarifs" aria-labelledby="t-tar"><div class="sec-in"><p class="onglet"><i>€</i>Les tarifs</p><h2 class="t moyen rebond" id="t-tar">Combien ça coûte ?</h2>' +
    '<ul class="tarifs-l">' + (tar.length ? tar.map(function (t) { return '<li class="rv"><b>' + e(t.titre || '') + '</b><span>' + e(t.duree || '') + '</span><em>' + e(t.prix || '') + '</em></li>'; }).join('') :
      RUBS.slice(0, 3).map(function (r) { return '<li class="rv vide"><b>' + e(r.m === 'serv' ? cap(RUB[r.k].un) : 'Ici, le nom d’un soin') + '</b><span>' + ici('Ici, sa durée') + '</span><em>Ici, son prix</em></li>'; }).join('')) +
    '</ul><p class="p rv" style="margin-top:18px;font-size:15.5px;color:var(--doux)">' + (tar.length ? 'Tarifs donnés à titre indicatif, à confirmer à la prise de rendez-vous.' : 'Vos tarifs s’affichent ici tels que vous les donnez. Les bons cadeaux se règlent comme une séance.') + '</p></div></section>';
  var FAQ = [
    ['Je n’ai jamais fait ça. C’est grave ?', 'Pas du tout. La première fois, on prend le temps de parler : ce qui vous amène, ce que vous aimez, ce que vous préférez éviter. Vous décidez de tout, à chaque instant.'],
    ['Combien de temps dure une séance ?', 'Cela dépend du soin choisi. ' + qui + ' vous le précise au moment de prendre rendez-vous.'],
    ['Que faut-il prévoir ?', 'Rien de spécial : une tenue confortable, quelques minutes d’avance pour ne pas arriver en courant, et l’envie de prendre ce temps pour vous.'],
    ['Est-ce que ça remplace un médecin ?', 'Non. Les soins de bien-être sont là pour la détente et le confort. Ils ne remplacent ni un avis, ni un diagnostic, ni un traitement médical.'],
    ['Peut-on offrir une séance ?', 'Oui, avec un bon cadeau : composez-le en page Offrir, la demande part de votre téléphone.']
  ];
  var faq = '<section class="sec" id="x-faq" style="background:var(--fond)" aria-labelledby="t-faq"><div class="sec-in faq"><p class="onglet"><i>?</i>Vos questions</p><h2 class="t moyen rebond" id="t-faq">Les questions qu’on se pose</h2><div style="margin-top:26px">' +
    FAQ.map(function (q) { return '<details class="rv"><summary>' + e(q[0]) + '<i aria-hidden="true"></i></summary><p>' + e(q[1]) + '</p></details>'; }).join('') + '</div></div></section>';

  var pSoins = tete(PAGES[1], 'Au programme', connues.length ? 'Ce que je vous propose' : 'Ce qu’on vient chercher ici',
    connues.length ? e(cap(listeServ.join(', ').replace(/, ([^,]*)$/, ' et $1'))) + ' : chaque rubrique raconte un moment, à prendre pour soi ou à offrir.' : 'Relâcher le corps, faire le calme, retrouver de l’élan : chaque rubrique est un moment possible. Les soins de ' + e(qui) + ' s’y rangent, tout simplement.',
    ['flacons', 'succulente']) + rubs + recit + tarifs + faq;
  if (connues.length) pSoins = pSoins.replace('Ce que je vous propose', 'Ce qui vous attend');

  /* =============================== page : la pause =============================== */
  var pPause = '<section class="pause" id="x-pause" aria-labelledby="t-pause"><div class="pause-in">' +
    '<div class="pause-txt"><p class="kick" id="pKick">La pause · une minute pour vous</p><h1 class="t pause-t" id="t-pause">Une minute pour vous.</h1>' +
    '<p class="pause-s" id="pS">Six petits gestes de dix secondes, à faire là où vous êtes, même assis au bureau. On y va quand vous voulez.</p>' +
    '<div class="pause-barre" aria-hidden="true">' + GESTES.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
    '<div class="btns"><button class="btn" type="button" id="pGo">Commencer la minute</button><a class="btn clair" href="#rendez-vous" id="pRdv" hidden>Prendre rendez-vous</a></div></div>' +
    '<div class="pause-scene" aria-hidden="true"><div class="pause-disque"></div><div class="pause-chiffre" id="pN">60</div>' + objet('tasses-pile', { x: '68%', y: '46%', w: '36%', r: 6, cls: 'berce', alt: '', grand: true }) + '</div>' +
    '</div></section>' +
    '<section class="sec" style="background:var(--fond)" aria-labelledby="t-gestes"><div class="sec-in"><p class="onglet"><i>↺</i>À refaire chez soi</p><h2 class="t moyen rebond" id="t-gestes">Trois gestes pour la semaine</h2>' +
    '<div class="gestes"><p class="rv"><b>Le matin, les pieds.</b>Avant de vous lever, sentez vos pieds dans le lit, puis au sol. Dix secondes, pas plus.</p>' +
    '<p class="rv" style="--d:.08s"><b>Au bureau, les épaules.</b>Montez-les jusqu’aux oreilles, lâchez d’un coup. Trois fois, entre deux messages.</p>' +
    '<p class="rv" style="--d:.16s"><b>Le soir, la tasse.</b>Une boisson chaude, les deux mains autour, et rien d’autre pendant qu’elle refroidit.</p></div>' +
    '<p class="p rv" style="margin-top:30px;font-size:19px">Une minute, c’est déjà ça. Une heure avec ' + e(qui) + ', c’est autre chose.</p><div class="btns rv" style="margin-top:18px"><a class="btn" href="#rendez-vous">Prendre rendez-vous</a><a class="btn clair" href="#soins">Voir le programme</a></div></div></section>';

  /* =============================== page : offrir =============================== */
  var OCC = PROCHAINES.map(function (f) { return { id: f.id, l: f.nom.replace(/^La /, ''), le: f.id === 'noel' ? 'Noël' : f.nom.charAt(0).toLowerCase() + f.nom.slice(1), s: dans(f.j) }; })
    .concat([{ id: 'anniv', l: 'Un anniversaire', le: 'un anniversaire' }, { id: 'merci', l: 'Pour dire merci', le: 'dire merci' }, { id: 'rien', l: 'Juste comme ça', le: '' }]);
  OCC.forEach(function (o) { o.l = cap(o.l); });
  var PAPIERS = [['var(--a)', 'Abricot'], ['var(--b)', 'Pistache'], ['var(--c)', 'Lilas'], ['var(--d)', 'Soleil']];
  if (H.getAttribute('data-palette') === 'ciel') PAPIERS = [['var(--a)', 'Ciel'], ['var(--b)', 'Abricot'], ['var(--c)', 'Citron'], ['var(--d)', 'Rose']];
  else if (H.getAttribute('data-palette') === 'lilas') PAPIERS = [['var(--a)', 'Lilas'], ['var(--b)', 'Beurre'], ['var(--c)', 'Corail'], ['var(--d)', 'Pistache']];
  else if (H.getAttribute('data-palette') === 'beurre') PAPIERS = [['var(--a)', 'Beurre'], ['var(--b)', 'Tomate'], ['var(--c)', 'Ciel'], ['var(--d)', 'Pistache']];
  else if (H.getAttribute('data-palette') === 'framboise') PAPIERS = [['var(--a)', 'Framboise'], ['var(--b)', 'Soleil'], ['var(--c)', 'Menthe'], ['var(--d)', 'Lilas']];
  else if (H.getAttribute('data-palette') === 'pistache') PAPIERS = [['var(--a)', 'Pistache'], ['var(--b)', 'Abricot'], ['var(--c)', 'Citron'], ['var(--d)', 'Ciel']];
  var QUOI = RUBS.map(function (r) { return { k: r.k, l: r.m === 'serv' ? cap(RUB[r.k].un) : RUB[r.k].bes, q: unRub(r) }; })
    .concat([{ k: 'choix', l: 'Une séance, au choix', q: 'une séance, au choix' }]);
  var pOffrir = tete(PAGES[3], 'Offrir', 'Un moment à offrir', 'Un bon cadeau, c’est du temps pour quelqu’un qui en manque. Composez-le ici : la carte se dessine à mesure, et la demande part de votre téléphone.', ['cadeau-bleu', 'cadeau-rouge']) +
    '<section class="sec" aria-labelledby="t-bon"><div class="sec-in bon-in"><div><h2 class="vh" id="t-bon">Composer le bon cadeau</h2>' +
    '<div class="champ"><label for="bPour">Pour qui ?</label><input type="text" id="bPour" maxlength="30" placeholder="Son prénom" autocomplete="off"></div>' +
    '<fieldset class="champ"><legend>Quel moment ?</legend><div class="pils" data-g="quoi">' + QUOI.map(function (q, i) { return '<button class="pil" type="button" data-v="' + q.k + '" aria-pressed="' + (i === 0) + '">' + e(q.l) + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="champ"><legend>Pour quelle occasion ?</legend><div class="pils" data-g="occ">' + OCC.map(function (o, i) { return '<button class="pil" type="button" data-v="' + o.id + '" aria-pressed="' + (i === 0) + '">' + e(o.l) + (o.s ? '<small>' + e(o.s) + '</small>' : '') + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="champ"><legend>La couleur du bon</legend><div class="pils" data-g="pap">' + PAPIERS.map(function (p, i) { return '<button class="pil" type="button" data-v="' + i + '" aria-pressed="' + (i === 0) + '"><i style="display:inline-block;width:18px;height:18px;border-radius:50%;background:' + p[0] + ';margin-right:9px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.15)"></i>' + p[1] + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="champ"><label for="bMot">Un mot sur le bon</label><textarea id="bMot" maxlength="140" placeholder="Pour souffler un peu, tu l’as bien mérité."></textarea></div>' +
    '<div class="champ"><label for="bDe">De la part de</label><input type="text" id="bDe" maxlength="30" placeholder="Votre prénom" autocomplete="off"></div>' +
    '</div><div class="bon-carte-z"><div class="bon-carte" id="bCarte"><div><p class="kick">Bon cadeau · ' + e(nom) + '</p><p class="bon-pour" id="bvPour">Pour vous</p><p class="bon-quoi" id="bvQuoi"></p><p class="bon-mot" id="bvMot"></p></div>' +
    '<div class="bon-bas"><div><span id="bvDe"></span><b>' + e(nom) + '</b>' + e(ville) + '</div><span class="bon-val">Ici, la valeur ou le soin</span></div>' + objet('cadeau-bleu', { r: 8, alt: '' }) + '</div>' +
    '<div class="envoi" id="bEnvoi"></div></div></div></section>';

  /* =============================== page : rendez-vous =============================== */
  var DISPOS = [['semaine', 'En semaine'], ['weekend', 'Le week-end'], ['soir', 'En soirée'], ['tout', 'Quand vous voulez']];
  var pRdv = tete(PAGES[4], 'Rendez-vous', 'Le courrier', 'Choisissez, la lettre s’écrit toute seule. Elle part de votre téléphone, par SMS ou par mail, et ' + e(qui) + ' vous répond pour fixer le moment.', ['pavots', 'tasses-duo']) +
    '<section class="sec" aria-labelledby="t-cour"><div class="sec-in cour-in"><div><h2 class="vh" id="t-cour">Composer la demande</h2>' +
    '<fieldset class="champ"><legend>En ce moment, plutôt</legend><div class="pils" data-g="etat">' + ETATS.map(function (s) { return '<button class="pil" type="button" data-v="' + s.id + '" aria-pressed="false">' + e(s.l) + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="champ"><legend>Ce qui vous ferait envie</legend><div class="pils" data-g="rub">' + RUBS.map(function (r) { return '<button class="pil" type="button" data-v="' + r.k + '" aria-pressed="false">' + e(cap(unRub(r))) + '</button>'; }).join('') + '<button class="pil" type="button" data-v="info" aria-pressed="false">En savoir un peu plus</button></div></fieldset>' +
    '<fieldset class="champ"><legend>C’est la première fois ?</legend><div class="pils" data-g="prem"><button class="pil" type="button" data-v="oui" aria-pressed="false">Oui, première fois</button><button class="pil" type="button" data-v="non" aria-pressed="false">Non, je connais</button></div></fieldset>' +
    '<fieldset class="champ"><legend>Plutôt disponible</legend><div class="pils" data-g="dispo" data-multi="1">' + DISPOS.map(function (d) { return '<button class="pil" type="button" data-v="' + d[0] + '" aria-pressed="false">' + d[1] + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="champ"><label for="cMot">Un mot en plus</label><textarea id="cMot" maxlength="300" placeholder="Une question, une contrainte, une envie..."></textarea></div>' +
    '<div class="champ"><label for="cNom">Votre prénom</label><input type="text" id="cNom" maxlength="40" autocomplete="given-name" placeholder="Votre prénom"></div>' +
    '</div><div><div class="lettre"><p class="kick">Votre lettre, prête à partir</p><p class="lettre-t" id="cLettre"></p></div><div class="envoi" id="cEnvoi"></div></div></div></section>' +
    '<section class="sec ou" aria-labelledby="t-ou"><div class="sec-in"><p class="onglet"><i>⌖</i>Où ?</p><p class="kick">' + e(rdv) + '</p><h2 class="ou-ville rebond" id="t-ou">' + e(ville || 'Votre ville') + '</h2>' +
    (F.cp ? '<p class="kick rv" style="margin-bottom:18px">' + e(F.cp) + (F.dans ? ', ' + e(F.dans) : '') + '</p>' : '') +
    (telLien ? '<a class="ou-tel rv" href="' + e(telLien) + '">' + e(telAff) + '</a>' : '') +
    (mail ? '<p class="rv"><a href="mailto:' + e(mail) + '" style="font-weight:700;font-size:20px">' + e(mail) + '</a></p>' : '') +
    ((F.communes || []).length ? '<p class="kick rv" style="margin:22px 0 10px">Et autour</p><div class="galets rv">' + F.communes.map(function (c) { return '<span style="background:var(--fond)">' + e(c) + '</span>'; }).join('') + '</div>' :
      '<p class="p rv" style="margin-top:14px">' + ici('Ici, votre adresse, ou les communes où vous vous déplacez.') + '</p>') +
    '<div class="ou-deco" style="position:absolute;right:0;bottom:-40px;width:clamp(150px,18vw,320px);height:300px">' + objet('agrumes', { x: '0%', y: '0%', w: '100%', r: 6, cls: 'rv-ob' }) + '</div></div></section>';

  /* =============================== pied de page, en-tête, menu =============================== */
  var SUGG = ['Les ateliers et stages', 'L’agenda', 'Le cabinet en photos', 'Les cartes cadeaux en ligne', 'Le journal de saison', 'Les avis'];
  ETATS.forEach(function (s) { var r = null; for (var i = 0; i < s.r.length && !r; i++) r = rubDe(s.r[i]); photo(RUB[(r || RUBS[0]).k].ph[0]); });
  function pied() {
    var noms = Object.keys(credits).sort();
    return '<footer class="pied"><div style="max-width:1500px;margin:0 auto;position:relative;z-index:2"><p class="kick" style="color:var(--b)">Fin de ce numéro</p><p class="pied-fin">À très vite.</p></div>' +
      '<div class="pied-g"><div><h3>' + e(nom) + '</h3><p class="petit" style="margin:0 0 10px">' + nw(metierAcc) + (ville ? ' ' + nw(aVille) : '') + '. ' + e(rdv) + '.</p>' +
      (telLien ? '<p style="margin:0 0 6px"><a href="' + e(telLien) + '" style="font-weight:700;font-size:20px;text-decoration:none">' + e(telAff) + '</a></p>' : '') +
      (mail ? '<p style="margin:0 0 6px"><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
      (F.facebook ? '<p style="margin:0 0 6px"><a href="' + e(F.facebook) + '" rel="noopener" target="_blank">Facebook</a></p>' : '') +
      (F.instagram ? '<p style="margin:0 0 6px"><a href="' + e(F.instagram) + '" rel="noopener" target="_blank">Instagram</a></p>' : '') + '</div>' +
      '<div><h3>Les pages</h3><ul class="pied-pages">' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h3>Et d’autres pages, si vous voulez</h3><p class="petit" style="margin:0 0 12px">Votre site peut avoir autant de pages que vous voulez. Par exemple :</p><div class="pied-plus">' + SUGG.map(function (s) { return '<span>' + e(s) + '</span>'; }).join('') + '</div></div></div>' +
      '<div class="pied-bas"><p class="petit" style="max-width:52em">' + e(F.avertissement || 'Les accompagnements proposés relèvent du bien-être. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.') +
      (noms.length ? ' Photos d’illustration à remplacer par les vôtres : ' + e(noms.join(', ')) + ' (Pexels).' : '') + '</p>' +
      '<p class="petit">Cette maquette vous plaît ? Répondez simplement au message.</p>' + KZ + '</div>' +
      '<div style="position:absolute;right:3%;top:40px;width:clamp(130px,14vw,240px);height:260px" aria-hidden="true">' + objet(JOYEUX[5], { x: '0%', y: '0%', w: '100%', r: -8, cls: 'rv-ob', alt: '' }) + '</div></footer>';
  }
  var apercuTxt = F.apercu ? e(F.apercu).replace(e(nom), '<b>' + e(nom) + '</b>') : 'Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.';
  var teteH = '<div class="apercu"><p>' + apercuTxt + '</p>' + KZ + '</div>' +
    '<header class="tete" id="tete"><div class="tete-in"><a class="logo" href="#une" aria-label="' + e(nom) + ', accueil"><b>' + e(nom) + '</b><small>' + e(metierAcc) + (ville ? ' ' + e(aVille) : '') + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--pc:' + p.c + '">' + e(p.nom) + '</a>'; }).join('') +
    '<a class="btn" href="#rendez-vous">Prendre rendez-vous</a></nav>' +
    '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu"><i></i>Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-h"><span class="logo"><b>' + e(nom) + '</b><small>' + e(metierAcc) + '</small></span><button class="fermer" id="fermer" type="button">Fermer</button></div>' +
    '<nav aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '"><small>' + p.fo + '</small>' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (telLien ? '<a class="btn" href="' + e(telLien) + '" style="align-self:flex-start">Appeler, ' + e(telAff) + '</a>' : '') + objet('agrumes-pile', { r: 8, alt: '' }) + '</div>' +
    '<div class="tourne" id="tourne" aria-hidden="true"><div class="tourne-f"><p class="kick" id="tKick"></p><p class="t" id="tNom"></p><div id="tOb"></div></div></div>';

  var main = '<main id="contenu">' +
    '<div class="page" data-page="une">' + couv + test + somm + portrait + lieu + saison + '</div>' +
    '<div class="page" data-page="soins">' + pSoins + '</div>' +
    '<div class="page" data-page="pause">' + pPause + '</div>' +
    '<div class="page" data-page="offrir">' + pOffrir + '</div>' +
    '<div class="page" data-page="rendez-vous">' + pRdv + '</div></main>';
  document.body.insertAdjacentHTML('beforeend', (teteH + main + pied()).replace(/ ([?!;»])/g, '\u202f$1').replace(/« /g, '«\u202f')); // la ponctuation haute ne part pas seule à la ligne

  /* =============================== le nom en titre de couverture =============================== */
  var hNom = $('.couv-nom'), mes = document.createElement('div');
  mes.className = 't couv-nom'; mes.setAttribute('aria-hidden', 'true');
  mes.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;font-size:100px;white-space:nowrap';
  document.body.appendChild(mes);
  var cache = {};
  function largeur(txt, alt) {
    var k = (alt ? '1|' : '0|') + txt;
    if (cache[k] == null) { mes.innerHTML = '<span class="ln' + (alt ? ' alt' : '') + '" style="display:inline-block">' + e(txt) + '</span>'; cache[k] = mes.firstChild.getBoundingClientRect().width; }
    return cache[k];
  }
  function decoupes(m, n) {
    if (n === 1) return [[m]];
    var r = [];
    for (var i = 1; i <= m.length - n + 1; i++) decoupes(m.slice(i), n - 1).forEach(function (s) { r.push([m.slice(0, i)].concat(s)); });
    return r;
  }
  var nomCle = '';
  function ajusterNom() {
    if (!hNom || !hNom.offsetParent) return;
    var par = hNom.parentNode, cs = getComputedStyle(par);
    var W = par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var large = innerWidth >= 900;
    var Hmax = large ? innerHeight * (DISPO === 'c' ? .27 : DISPO === 'b' ? .4 : .42) : Math.min(innerHeight * .3, 300);
    var maxPx = large ? (DISPO === 'c' ? 200 : 190) : 116, best = null, nMax = Math.min(5, nomMots.length);
    for (var n = 1; n <= nMax; n++) decoupes(nomMots, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return largeur(m.join(' '), i % 2 === 1); }));
      var t = Math.min(W * 100 / (w * 1.03), Hmax / (n * 1.0), maxPx);
      var court = n > 1 && l.some(function (m) { return m.join(' ').length <= 2; });
      var score = t * (n === 2 ? 1.08 : 1) * (court ? .88 : 1);
      if (!best || score > best.s) best = { s: score, t: t, l: l };
    });
    if (!best) return;
    hNom.style.fontSize = Math.max(26, Math.floor(best.t)) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k === nomCle) return;
    nomCle = k;
    var idx = 0;
    hNom.innerHTML = best.l.map(function (m, i) {
      return '<span class="ln' + (i % 2 ? ' alt' : '') + '" aria-hidden="true">' + m.map(function (mot) {
        return '<span class="mot">' + Array.prototype.map.call(mot, function (c) { return c === ' ' ? ' ' : '<span class="le" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
  }

  /* un titre dont un mot est plus large que sa colonne (« L’accompagnement ») se resserre jusqu'à tenir */
  function ajusterTitres() {
    $$('.page.on .rub h2, .page.on .tp h1, .page.on .somm-l b, .page.on .ou-ville, .page.on .sec h2.t').forEach(function (t) {
      t.style.fontSize = '';
      var px = parseFloat(getComputedStyle(t).fontSize), n = 0;
      while (t.scrollWidth > t.clientWidth + 2 && px > 22 && n++ < 30) { px *= .93; t.style.fontSize = px + 'px'; }
    });
  }

  /* les grands titres : mot à mot, avec un rebond */
  $$('.rebond').forEach(function (t) {
    var idx = 0;
    (function marcher(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.replace(/ ([?!:;»])/g, '\u202f$1').replace(/« /g, '«\u202f').split(/([ \t\n]+)/).forEach(function (m) {
            if (!m) return;
            if (/^[ \t\n]+$/.test(m)) { f.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'mo'; s.style.setProperty('--i', idx++); s.textContent = m; f.appendChild(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1 && !c.classList.contains('mo')) marcher(c);
      });
    })(t);
  });

  /* =============================== apparitions =============================== */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .04 }) : null;
  function observer(page) {
    $$('.rv, .rebond, .rv-ob, .ph-rv, .recit-t', page).forEach(function (el) {
      if (calme || !vigie) { el.classList.add('vu'); return; }
      if (!el.classList.contains('vu')) vigie.observe(el);
    });
  }
  // un objet saute quand on le touche ou qu'on le survole
  function gigue(ob) { if (!ob || calme || ob.classList.contains('gigue')) return; ob.classList.add('gigue'); setTimeout(function () { ob.classList.remove('gigue'); }, 800); }
  document.addEventListener('pointerover', function (ev) { if (ev.pointerType === 'mouse') { var o = ev.target.closest && ev.target.closest('.ob'); if (o) gigue(o); } });
  document.addEventListener('pointerdown', function (ev) { var o = ev.target.closest && ev.target.closest('.ob'); if (o) gigue(o); }, { passive: true });

  /* =============================== défilement doux =============================== */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.1 });
  var teteEl = $('#tete'), ombre = false, dernierY = -1;
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = window.scrollY;
    if (y !== dernierY) { dernierY = y; var o = y > 40; if (o !== ombre) { ombre = o; teteEl.classList.toggle('ombre', o); } flotter(); }
    requestAnimationFrame(boucle);
  }
  // les objets du collage flottent un peu moins vite que la page (propriété translate, indépendante des animations)
  var flottants = [];
  function listerFlottants() { flottants = calme || /[?&]fixe=1/.test(Q) ? [] : $$('.page.on .ob.rv-ob, .page.on .tp-ob .ob, .pied .ob').map(function (o, i) { return { o: o, k: [.07, -.05, .1, -.08, .06][i % 5] }; }); }
  function flotter() {
    var vh = innerHeight;
    for (var i = 0; i < flottants.length; i++) {
      var f = flottants[i], r = f.o.getBoundingClientRect(), haut = r.top - (f.v || 0);
      if (r.bottom < -200 || r.top > vh + 200) continue;
      f.v = (haut + r.height / 2 - vh / 2) * f.k;
      f.o.style.translate = '0 ' + f.v.toFixed(1) + 'px';
    }
  }
  requestAnimationFrame(boucle);
  function versEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -76, duration: 1.2 }); else window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 76);
  }

  /* =============================== les pages : on tourne la page =============================== */
  var tourne = $('#tourne'), courante = null, enCours = false;
  function montrer(id, cible) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); if (a.getAttribute('data-lien') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id;
    H.setAttribute('data-page', id);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0);
    var pg = $('.page[data-page="' + id + '"]');
    observer(pg);
    $$('.tp .rebond, .tp .rv, .tp .rv-ob', pg).forEach(function (b) { setTimeout(function () { b.classList.add('vu'); }, 120); });
    if (id === 'une') setTimeout(ajusterNom, 0);
    setTimeout(ajusterTitres, 0);
    listerFlottants(); setTimeout(flotter, 30);
    if (id !== 'pause') arreterPause();
    if (lenis) lenis.resize();
    if (cible) setTimeout(function () { versEl(document.getElementById(cible)); }, 80);
  }
  function aller(id, cible, voile) {
    if (IDS.indexOf(id) < 0) id = 'une';
    fermerMenu();
    if (id === courante) { if (cible) versEl(document.getElementById(cible)); else if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (!voile || calme || enCours) { montrer(id, cible); return; }
    enCours = true;
    var p = PAGES[IDS.indexOf(id)];
    $('#tKick').textContent = p.fo + ' · ' + nom;
    $('#tNom').textContent = p.nom;
    $('#tOb').innerHTML = objet(p.ob, { alt: '' });
    tourne.style.setProperty('--tc2', p.c);
    tourne.className = 'tourne entre';
    setTimeout(function () {
      montrer(id, cible);
      tourne.className = 'tourne entre sort';
      setTimeout(function () { tourne.className = 'tourne'; enCours = false; }, 680);
    }, 760);
  }
  var ANCRES = { test: 'une', pause: 'pause' };
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1), cible = null;
    if (a.hasAttribute('data-rub')) choisirCour('rub', a.getAttribute('data-rub'));
    if (IDS.indexOf(id) < 0) {
      var el = document.getElementById('x-' + id);
      if (!el) return;
      cible = 'x-' + id; id = el.closest('.page').getAttribute('data-page');
    }
    ev.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, cible, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'une', null, true); });

  /* le menu du téléphone */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('ouvre')) return; menu.classList.remove('ouvre'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); burger.focus(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvre'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 350); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* =============================== le test =============================== */
  var res = $('#res'), testSec = $('#x-test');
  $$('[data-etat]').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = ETATS.filter(function (x) { return x.id === b.getAttribute('data-etat'); })[0];
      $$('[data-etat]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var r = null; for (var i = 0; i < s.r.length && !r; i++) r = rubDe(s.r[i]); r = r || RUBS[0];
      var R = RUB[r.k], ph = R.ph[0];
      testSec.style.setProperty('--tc', s.c);
      res.innerHTML = '<div class="res-plein"><p class="kick">Votre résultat : ' + e(s.l) + '</p><p class="t rebond-res">' + e(s.t) + '</p><p class="p">' + e(s.p) + '</p>' +
        '<a class="res-prop" href="#rub-' + r.k + '"><img src="../_commun/photos/' + ph + '-800.webp" alt=""><div><small>Ce qu’on vous propose</small><b>' + e(titreRub(r)) + '</b><span>' + e((r.m === 'serv' ? R.p1 : R.pb).split(/[.:] /)[0]) + '.</span></div></a>' +
        '<div class="btns"><a class="btn" href="#rendez-vous" data-etat-cour="' + s.id + '" data-rub="' + r.k + '">Demander ce moment</a><a class="btn clair" href="#pause">En attendant, une minute</a></div></div>' +
        '<div class="res-ob">' + objet(s.ob, { r: -6, alt: '', grand: true }) + '</div>';
      res.classList.remove('change'); void res.offsetWidth; res.classList.add('change');
      choisirCour('etat', s.id);
      if (innerWidth < 900) setTimeout(function () { versEl(res); }, 60);
    });
  });

  /* =============================== la pause =============================== */
  var pSec = $('#x-pause'), pT = $('#t-pause'), pS = $('#pS'), pN = $('#pN'), pGo = $('#pGo'), pScene = $('.pause-scene', pSec), pBarres = $$('.pause-barre b', pSec);
  var pEtat = { on: false, t: 0, der: 0, etape: -1, fin: false };
  function motsDe(el, txt) { el.innerHTML = txt.split(' ').map(function (m, i) { return '<span class="mo" style="--i:' + i + '">' + e(m) + '</span>'; }).join(' '); }
  function etapePause(i) {
    var g = GESTES[i];
    pSec.classList.remove('joue'); void pSec.offsetWidth; pSec.classList.add('joue');
    motsDe(pT, g.t); pS.textContent = g.s;
    pSec.style.setProperty('--gc', g.c);
    var ob = $('.ob', pScene); if (ob) ob.outerHTML = objet(g.ob, { x: i % 2 ? '-4%' : '68%', y: i % 2 ? '52%' : '46%', w: '36%', r: i % 2 ? -6 : 6, cls: 'arrive', alt: '', grand: true });
    $('#pKick').textContent = 'Geste ' + (i + 1) + ' sur 6';
  }
  function finPause() {
    pEtat.on = false; pEtat.fin = true;
    pSec.classList.remove('joue'); void pSec.offsetWidth; pSec.classList.add('joue');
    motsDe(pT, 'Une minute, c’est déjà ça.'); pS.textContent = 'Imaginez une heure. ' + qui + ' vous attend, quand vous voulez.';
    pN.textContent = '0'; pGo.textContent = 'Recommencer'; $('#pRdv').hidden = false; $('#pKick').textContent = 'Bravo';
    var ob = $('.ob', pScene); if (ob) ob.outerHTML = objet('tasses-pile', { x: '68%', y: '46%', w: '36%', r: 6, cls: 'arrive', alt: '', grand: true });
    pSec.style.setProperty('--gc', 'var(--a)');
  }
  function tic(now) {
    if (!pEtat.on) return;
    pEtat.t += Math.min(100, now - pEtat.der); pEtat.der = now;
    var t = pEtat.t / 1000;
    if (t >= 60) { pBarres.forEach(function (b) { b.style.setProperty('--p', 1); }); finPause(); return; }
    var i = Math.floor(t / 10);
    if (i !== pEtat.etape) { pEtat.etape = i; etapePause(i); }
    var n = String(Math.ceil(60 - t)); if (pN.textContent !== n) pN.textContent = n;
    pBarres.forEach(function (b, k) { b.style.setProperty('--p', k < i ? 1 : k > i ? 0 : ((t - i * 10) / 10).toFixed(3)); });
    requestAnimationFrame(tic);
  }
  function arreterPause() { if (pEtat.on) { pEtat.on = false; pGo.textContent = 'Reprendre'; } }
  pGo.addEventListener('click', function () {
    if (pEtat.on) { arreterPause(); return; }
    if (pEtat.fin || pEtat.t === 0) { pEtat = { on: false, t: 0, der: 0, etape: -1, fin: false }; $('#pRdv').hidden = true; pBarres.forEach(function (b) { b.style.setProperty('--p', 0); }); }
    pEtat.on = true; pEtat.der = performance.now(); pGo.textContent = 'Pause';
    if (calme) { pEtat.t = 0; }
    requestAnimationFrame(tic);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) arreterPause(); });

  /* =============================== envoyer : SMS, mail, copier =============================== */
  function envoi(box, msg, sujet, quoi) {
    var h = '';
    if (smsOk) h += '<a class="btn" href="sms:' + smsNum + '?&body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>';
    if (mail) h += '<a class="btn' + (smsOk ? ' clair' : '') + '" href="mailto:' + e(mail) + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>';
    if (!smsOk && !mail) h += '<button class="btn" type="button" data-copie>Copier le message</button>';
    if (telLien) h += '<a class="btn clair" href="' + e(telLien) + '">Appeler</a>';
    box.innerHTML = '<div class="btns">' + h + '</div><p class="note">' + e(quoi) + ' part de votre téléphone : rien n’est envoyé tout seul, rien n’est payé ici.</p>';
    var c = $('[data-copie]', box);
    if (c) c.addEventListener('click', function () { try { navigator.clipboard.writeText(msg); c.textContent = 'Message copié'; } catch (x) { c.textContent = 'Copie impossible'; } });
  }
  function groupe(sel, rappel) {
    $$(sel + ' .pils[data-g]').forEach(function (g) {
      g.addEventListener('click', function (ev) {
        var b = ev.target.closest('.pil'); if (!b) return;
        var on = b.getAttribute('aria-pressed') === 'true', libre = ['etat', 'rub', 'prem'].indexOf(g.getAttribute('data-g')) >= 0;
        if (g.hasAttribute('data-multi')) b.setAttribute('aria-pressed', String(!on));
        else $$('.pil', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b ? (libre ? !on : true) : false)); });
        rappel(g.getAttribute('data-g'));
      });
    });
  }
  function val(scope, g) { var b = $(scope + ' .pils[data-g="' + g + '"] .pil[aria-pressed="true"]'); return b ? b.getAttribute('data-v') : null; }
  function vals(scope, g) { return $$(scope + ' .pils[data-g="' + g + '"] .pil[aria-pressed="true"]').map(function (b) { return b.getAttribute('data-v'); }); }

  /* =============================== le bon cadeau =============================== */
  var SC_B = '.page[data-page="offrir"]', carte = $('#bCarte');
  function majBon(g) {
    var pour = $('#bPour').value.trim(), de = $('#bDe').value.trim(), mot = $('#bMot').value.trim();
    var q = QUOI.filter(function (x) { return x.k === val(SC_B, 'quoi'); })[0] || QUOI[0];
    var o = OCC.filter(function (x) { return x.id === val(SC_B, 'occ'); })[0];
    var pap = +(val(SC_B, 'pap') || 0);
    $('#bvPour').textContent = 'Pour ' + (pour || 'vous');
    $('#bvQuoi').textContent = 'Bon pour ' + q.q + (o && o.le ? ', pour ' + (o.id === 'merci' ? 'dire merci' : o.le) : '') + '.';
    $('#bvMot').textContent = mot ? '« ' + mot + ' »' : '';
    $('#bvDe').textContent = de ? 'De la part de ' + de + ', chez ' : 'Chez ';
    carte.style.setProperty('--bc', PAPIERS[pap][0]);
    if (g && !calme) { carte.classList.remove('saute'); void carte.offsetWidth; carte.classList.add('saute'); }
    var msg = 'Bonjour ' + (prenom || '') + ', je voudrais offrir un bon cadeau' + (pour ? ' à ' + pour : '') + (o && o.le ? (o.id === 'merci' ? ' pour dire merci' : ' pour ' + o.le) : '') + ' : ' + q.q + '.' +
      (mot ? ' Le mot à écrire dessus : « ' + mot + ' ».' : '') + ' Comment fait-on, et quel est le prix ?' + (de ? ' Merci, ' + de + '.' : ' Merci !');
    envoi($('#bEnvoi'), msg.replace(/^Bonjour  ?,/, 'Bonjour,').replace('Bonjour ,', 'Bonjour,'), 'Un bon cadeau', 'La demande');
  }
  groupe(SC_B, majBon);
  ['#bPour', '#bDe', '#bMot'].forEach(function (s) { $(s).addEventListener('input', function () { majBon(); }); });
  majBon();

  /* =============================== le courrier (rendez-vous) =============================== */
  var SC_C = '.page[data-page="rendez-vous"]';
  function choisirCour(g, v) {
    $$(SC_C + ' .pils[data-g="' + g + '"] .pil').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === v)); });
    majCour();
  }
  function marque(t) { return '<mark>' + e(t) + '</mark>'; }
  function majCour() {
    var s = ETATS.filter(function (x) { return x.id === val(SC_C, 'etat'); })[0];
    var rk = val(SC_C, 'rub'), r = rk && rk !== 'info' ? rubDe(rk) : null;
    var prem = val(SC_C, 'prem'), dis = vals(SC_C, 'dispo'), mot = $('#cMot').value.trim(), qn = $('#cNom').value.trim();
    var DL = { semaine: 'en semaine', weekend: 'le week-end', soir: 'en soirée', tout: 'quand vous voulez' };
    var dl = dis.indexOf('tout') >= 0 ? ['quand vous voulez'] : dis.map(function (d) { return DL[d]; });
    var l = [], h = [];
    function ligne(txt, html) { l.push(txt); h.push(html == null ? e(txt) : html); }
    ligne('Bonjour' + (prenom ? ' ' + prenom : '') + ',');
    if (s) ligne('En ce moment, c’est surtout ' + s.le + '.', 'En ce moment, c’est surtout ' + marque(s.le) + '.');
    if (r) ligne('J’aimerais prendre rendez-vous pour ' + unRub(r) + '.', 'J’aimerais prendre rendez-vous pour ' + marque(unRub(r)) + '.');
    else if (rk === 'info') ligne('J’aimerais en savoir un peu plus sur vos soins.', 'J’aimerais ' + marque('en savoir un peu plus') + ' sur vos soins.');
    else ligne('J’aimerais prendre rendez-vous.');
    if (prem === 'oui') ligne('Ce serait ma première fois.', 'Ce serait ' + marque('ma première fois') + '.');
    if (prem === 'non') ligne('Je connais déjà un peu.');
    if (dl.length) { var dt = dl.length > 1 ? dl.slice(0, -1).join(', ') + ' ou ' + dl[dl.length - 1] : dl[0]; ligne('Je suis plutôt disponible ' + dt + '.', 'Je suis plutôt disponible ' + marque(dt) + '.'); }
    if (mot) ligne(mot);
    ligne('Merci, à bientôt !' + (qn ? ' ' + qn : ''), 'Merci, à bientôt !' + (qn ? ' ' + marque(qn) : ''));
    $('#cLettre').innerHTML = h.join('\n');
    envoi($('#cEnvoi'), l.join('\n'), 'Une demande de rendez-vous', 'La lettre');
  }
  groupe(SC_C, majCour);
  ['#cMot', '#cNom'].forEach(function (s) { $(s).addEventListener('input', majCour); });
  majCour();
  document.addEventListener('click', function (ev) { var a = ev.target.closest && ev.target.closest('[data-etat-cour]'); if (a) choisirCour('etat', a.getAttribute('data-etat-cour')); }, true);

  /* =============================== démarrage et ouverture =============================== */
  var dep = location.hash.slice(1);
  var depPage = IDS.indexOf(dep) >= 0 ? dep : (document.getElementById('x-' + dep) ? document.getElementById('x-' + dep).closest('.page').getAttribute('data-page') : 'une');
  montrer(depPage, IDS.indexOf(dep) < 0 && dep ? 'x-' + dep : null);
  ajusterNom();
  var rTimer = 0;
  window.addEventListener('resize', function () { clearTimeout(rTimer); rTimer = setTimeout(function () { ajusterNom(); ajusterTitres(); if (lenis) lenis.resize(); }, 120); });
  var fige = (function () { var m = /[?&]ouverture=([\d.]+)/.exec(Q); return m ? parseFloat(m[1]) : null; })();
  var heroImg = $('.couv-ph .forme img');
  var polices = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var pret = Promise.all([polices, heroImg && heroImg.decode ? heroImg.decode().catch(function () {}) : Promise.resolve()]);

  if (depPage !== 'une' || calme) {
    H.classList.remove('ouverture');
    polices.then(function () { cache = {}; nomCle = ''; ajusterNom(); });
  } else if (fige != null) {
    // image figée pour les captures : 0 à 1, le chargement (0,9 s) ; 1 à 2, la transition (1,3 s)
    H.classList.add('ouverture', 'ouv-a');
    if (fige >= 1) H.classList.add('ouv-b');
    pret.then(function () {
      cache = {}; nomCle = ''; ajusterNom();
      requestAnimationFrame(function () {
        document.getAnimations().forEach(function (a) {
          a.pause();
          var nomA = a.animationName || '';
          var tA = fige < 1 ? fige * 900 : (/^o-(forme-fin|photo|pose|monte|pastille|tete)$/.test(nomA) ? (fige - 1) * 1300 : 900 + (fige - 1) * 1300);
          a.currentTime = tA;
        });
      });
    });
  } else {
    var t0 = performance.now(), vraie = H.classList.contains('ouverture');
    if (!vraie) H.classList.add('ouverture');
    if (vraie) H.classList.add('ouv-a');
    var ouvert = false;
    var ouvrir = function () {
      if (ouvert) return; ouvert = true;
      cache = {}; nomCle = ''; ajusterNom();
      H.classList.add('ouv-b');
      setTimeout(function () { H.classList.remove('ouverture', 'ouv-a', 'ouv-b'); observer($('.page.on')); }, 1500);
    };
    pret.then(function () { setTimeout(ouvrir, vraie ? Math.max(0, 950 - (performance.now() - t0)) : 0); });
    setTimeout(ouvrir, vraie ? 2400 : 900);
  }
  window.addEventListener('load', function () { cache = {}; nomCle = ''; ajusterNom(); ajusterTitres(); });
  polices.then(ajusterTitres);
  if (/[?&]essai/.test(Q)) window.__cocon = { connues: connues, RUBS: RUBS, DISPO: DISPO, PROCHAINES: PROCHAINES, pause: pEtat };
})();
