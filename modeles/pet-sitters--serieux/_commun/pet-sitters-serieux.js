/* Pet-sitters, DA « Entre de bonnes mains » (photoréaliste plein écran, sérieux et rassurant). Kazura, 04/12/2026.
   Toute la page est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique : la page s'ouvre aussi en file://.
   Rien ne lit prefers-reduced-motion : tout bouge toujours ; ?calme=1 (classe « calme » sur html) coupe le mouvement. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement;
  var CALME = H.classList.contains('calme');
  var QS = location.search;

  /* ---------------- outils ---------------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function mots(s) { var i = 0; return e(s).split(' ').map(function (m) { return '<span class="mot" style="--i:' + (i++) + '">' + m + '</span>'; }).join(' '); }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  var chiffres = function (s) { return String(s || '').replace(/[^0-9+]/g, ''); };
  var forcer = function (nom, liste, attr) { var m = QS.match(new RegExp('[?&]' + nom + '=([a-z]+)')); if (m && liste.indexOf(m[1]) >= 0) { if (attr === 'class') { H.className = H.className.replace(/disp-[abc]/, 'disp-' + m[1]); } else H.setAttribute(attr, m[1]); } };
  forcer('palette', ['ardoise', 'foret', 'argile', 'lin'], 'data-palette');
  forcer('polices', ['hanken', 'hind', 'karla'], 'data-polices');
  forcer('disposition', ['a', 'b', 'c'], 'class');
  var DISP = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];

  var PH = F.ph || {}, FOC = F.foc || {}, P = F.photos || [];
  var SEXE = F.sexe === 'F' ? 'F' : (F.sexe === 'M' ? 'M' : '');
  var PRENOM = F.prenom || '';
  var nomPro = PRENOM || F.nom;
  var METIER = F.metier || 'Pet-sitter';
  var metierMin = METIER.charAt(0).toLowerCase() + METIER.slice(1);
  var GRATUIT = !!F.rencontre_gratuite;

  var I = {
    ok: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.6l3.7 3.6L16.2 5.8"/></svg>',
    fl: '<svg class="fl" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg>',
    plus: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 1v12M1 7h12"/></svg>'
  };
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  function emp(t) { return '<span class="emp">' + e(t) + '</span>'; }
  function ok(t) { return '<span class="ok">' + I.ok + '<span>' + e(t) + '</span></span>'; }

  /* ---------------- les photos ---------------- */
  function estPro(k) { return /^photos\//.test(k); }
  function src(k) { return estPro(k) ? k : '../_commun/photos/' + k + '.webp'; }
  function img(k, alt, sizes, prio) {
    var ss = estPro(k) ? '' : ' srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' + (sizes || '100vw') + '"';
    return '<img src="' + src(k) + '"' + ss + ' alt="' + e(alt || '') + '"' + (prio ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="object-position:' + (FOC[k] || '50% 50%') + '">';
  }
  var mvN = 0;
  function cadre(k, opt) {
    opt = opt || {};
    mvN++;
    return '<div class="cadre' + (opt.fixe ? '' : ' lent mv' + (1 + mvN % 3)) + (opt.recadre ? ' recadre' : '') + (opt.cls ? ' ' + opt.cls : '') + '">' + img(k, opt.alt, opt.sizes, opt.prio) +
      (opt.illu && !estPro(k) ? '<span class="illu">Photo d’illustration</span>' : '') + '</div>';
  }

  /* ---------------- les mots du métier ---------------- */
  var ESP = {
    chien: { un: 'un chien', le: 'votre chien', il: 'il', les: 'Chiens' },
    chat: { un: 'un chat', le: 'votre chat', il: 'il', les: 'Chats' },
    nac: { un: 'un lapin ou un rongeur', le: 'votre petit compagnon', il: 'il', les: 'Lapins' },
    plusieurs: { un: 'plusieurs animaux', le: 'vos animaux', il: 'ils', les: 'Plusieurs' }
  };
  var animauxF = F.animaux || [];
  var ESPECES = animauxF.length ? animauxF.slice() : ['chien', 'chat'];
  var CHOIX_ESP = ESPECES.slice();
  if (CHOIX_ESP.length > 1 || !animauxF.length) CHOIX_ESP.push('plusieurs');
  var FORM = (F.formules && F.formules.length) ? F.formules.slice() : ['visite', 'promenade', 'nuit'];
  if (CHOIX_ESP.indexOf('chien') < 0) FORM = FORM.filter(function (f) { return f !== 'promenade'; });
  if (!FORM.length) FORM = ['visite'];
  var NOM_FORM = { visite: 'des visites', promenade: 'des promenades', nuit: 'une présence la nuit', pension: 'la garde chez moi' };
  var COURT_FORM = { visite: 'Visites à domicile', promenade: 'Promenades', nuit: 'Nuit à domicile', pension: 'Garde chez moi' };

  var S = { esp: CHOIX_ESP.indexOf(F.esp) >= 0 ? F.esp : CHOIX_ESP[0], nom: '', garde: FORM[0], n: 2, maison: {}, choisi: 1, quand: {}, du: null, au: null };

  var PAGES = [
    ['accueil', 'Accueil', 'Entre de bonnes mains'],
    ['garde', 'La garde', 'Comment se passe une garde'],
    ['deroule', 'Jour par jour', 'Votre garde, jour par jour'],
    ['dossier', 'Les garanties', 'Le dossier de garde'],
    ['rencontre', 'Rencontre', 'Demander une rencontre']
  ];

  /* ---------------- dates ---------------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function jour0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return jour0(x); }
  function ecart(a, b) { return Math.round((jour0(b) - jour0(a)) / 864e5); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function dateLongue(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function paques(an) {
    var a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), ee = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * ee + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), j = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(an, mo - 1, j, 12);
  }
  function periode(d) {
    var m = d.getMonth(), j = d.getDate(), an = d.getFullYear();
    if ((m === 11 && j >= 19) || (m === 0 && j <= 4)) return 'les fêtes de fin d’année';
    if (m === 6 || m === 7) return 'les grandes vacances';
    var p = paques(an), x = ecart(p, d);
    if (x >= -2 && x <= 1) return 'le week-end de Pâques';
    if (x >= 38 && x <= 42) return 'le pont de l’Ascension';
    if (x >= 48 && x <= 50) return 'le week-end de Pentecôte';
    if (m === 4 && (j === 1 || j === 8)) return 'les ponts de mai';
    if ((m === 10 && (j === 1 || j === 11)) || (m === 9 && j === 31)) return 'un pont de novembre';
    return '';
  }
  var AUJ = jour0(new Date());
  var mq = QS.match(/[?&]date=(\d{4}-\d{2}-\d{2})/); if (mq && deIso(mq[1])) AUJ = deIso(mq[1]);
  (function () { var d = plus(AUJ, 14); while (d.getDay() !== 6) d = plus(d, 1); S.du = d; S.au = plus(d, 7); })();

  /* ---------------- la journée type, selon l'animal et la garde ---------------- */
  var HEURES = {
    visite: { 1: [['vers 18 h', 'u']], 2: [['vers 8 h', 'm'], ['vers 18 h 30', 's']], 3: [['vers 8 h', 'm'], ['vers 13 h', 'j'], ['vers 19 h', 's']] },
    promenade: { 1: [['vers 11 h', 'p']], 2: [['vers 8 h 30', 'pm'], ['vers 17 h 30', 'ps']] },
    nuit: [['vers 8 h', 'nd'], ['vers 19 h', 'na'], ['la nuit', 'nn']],
    pension: [['le matin', 'cm'], ['l’après-midi', 'ca'], ['le soir', 'cs']]
  };
  var TACHES = {
    chien: { m: 'Première sortie, gamelle du matin, eau fraîche.', j: 'Sortie, jeu, un moment de calme avec lui.', s: 'Promenade du soir, repas, câlins avant la nuit.', u: 'Sortie, repas, jeu, et un long moment avec lui.' },
    chat: { m: 'Gamelle, eau fraîche, litière propre.', j: 'Jeu, câlins, un œil sur l’appétit.', s: 'Repas du soir, litière, une séance de jeu.', u: 'Repas, eau, litière, jeu et câlins.' },
    nac: { m: 'Foin et eau renouvelés, légumes frais.', j: 'Un moment hors de l’enclos, s’il en a l’habitude.', s: 'Légumes du soir, coin propre, un œil sur l’appétit.', u: 'Foin, eau, légumes frais, coin nettoyé.' },
    plusieurs: { m: 'Chacun son repas, eau fraîche, litière ou sortie.', j: 'Jeux et câlins, un œil sur chacun.', s: 'Repas du soir, litière ou promenade, la maison calme.', u: 'Repas, eau, litière ou sortie, un moment pour chacun.' }
  };
  function tache(code) {
    var t = TACHES[S.esp] || TACHES.chien, chat = S.esp === 'chat' || S.esp === 'nac';
    switch (code) {
      case 'p': return 'Sa promenade, en laisse, par tous les temps ; pattes essuyées et eau fraîche au retour.';
      case 'pm': return 'Promenade du matin, puis eau fraîche.';
      case 'ps': return 'Promenade de fin de journée, pattes essuyées au retour.';
      case 'na': return 'J’arrive : repas du soir, ' + (chat ? 'litière' : 'sortie') + ', la soirée avec ' + (S.esp === 'plusieurs' ? 'eux.' : 'lui.');
      case 'nn': return 'Je dors chez vous : la maison n’est jamais vide la nuit.';
      case 'nd': return (chat ? 'Gamelle, litière, câlins' : 'Première sortie, gamelle') + ', puis je referme derrière moi.';
      case 'cm': return 'Le réveil à la maison, sortie et repas.';
      case 'ca': return 'Promenade, jeux, sieste au calme.';
      case 'cs': return 'Repas du soir, et vos nouvelles.';
      default: return t[code] || t.u;
    }
  }
  function passagesDuJour() {
    if (S.garde === 'nuit') return HEURES.nuit;
    if (S.garde === 'pension') return HEURES.pension;
    if (S.garde === 'promenade') return HEURES.promenade[Math.min(S.n, 2)];
    return HEURES.visite[S.n];
  }
  function heureNum(h) { var m = /(\d+)\s*h(?:\s*(\d+))?/.exec(h); return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : (h === 'la nuit' ? 23 : 12); }
  function maisonTxt() {
    var x = [];
    if (S.maison.courrier) x.push('le courrier relevé');
    if (S.maison.plantes) x.push('les plantes arrosées');
    if (S.maison.volets) x.push('les volets ouverts le matin et fermés le soir');
    if (!x.length) return '';
    return maj(x.join(', ').replace(/, ([^,]*)$/, ' et $1')) + '.';
  }
  function nomA(debut) {
    var n = S.nom.trim();
    if (n) return n;
    return debut ? maj(ESP[S.esp].le) : ESP[S.esp].le;
  }
  // Construit les lignes du déroulé : [{type, titre, quand:[b, span], moments:[[h, t]], jour}]
  function deroule() {
    var nuits = Math.max(0, ecart(S.du, S.au)), jours = nuits + 1, lignes = [];
    var base = passagesDuJour();
    var prep = [['un rendez-vous', 'On fait connaissance chez vous, avec ' + (S.esp === 'plusieurs' ? 'eux' : 'lui') + (GRATUIT ? ' (la rencontre est offerte).' : '.')],
      ['', 'Le contrat, les consignes écrites, son vétérinaire et une personne de confiance.'], ['', 'Les clés me sont confiées, avec une étiquette sans nom ni adresse.']];
    lignes.push({ type: 'avant', b: 'Avant', span: 'quelques jours avant le départ', titre: 'La rencontre chez vous', moments: prep, k: 0 });
    var total = 0, totalNuits = 0, mt = maisonTxt();
    function jourN(i) {
      var d = plus(S.du, i), premier = i === 0, dernier = i === jours - 1 && jours > 1, ms = [];
      base.forEach(function (p) {
        var h = heureNum(p[0]);
        if (S.garde === 'nuit') {
          if (premier && p[1] === 'nd') return;
          if (dernier && p[1] !== 'nd') return;
          if (jours === 1 && p[1] !== 'na') return;
        } else if (jours > 1) {
          if (premier && h < 12 && base.length > 1) return;
          if (dernier && h >= 14 && base.length > 1) return;
        }
        ms.push([p[0], tache(p[1]), 'p']);
        if (p[1] === 'nn') totalNuits++; else if (p[1] !== 'nd' || S.garde !== 'nuit') total++;
      });
      if (S.garde === 'nuit' && ms.some(function (m) { return m[0] === 'vers 8 h'; })) total++;
      if (mt && !dernier) ms.push(['dans la journée', mt]);
      if (premier) ms.unshift(['à votre départ', 'Vous partez l’esprit libre : tout est prêt depuis la rencontre.']);
      if (!dernier) ms.push(['le soir', 'Vos nouvelles : un message et des photos.']);
      if (dernier) ms.push(['à votre retour', 'La maison est prête, les clés vous sont rendues comme convenu, avec le compte rendu de la garde.']);
      return { type: premier ? 'premier' : (dernier ? 'dernier' : 'milieu'), d: d, i: i, moments: ms, k: i + 1 };
    }
    var tous = [];
    for (var i = 0; i < jours; i++) tous.push(jourN(i));
    if (jours > 6) {
      var milieu = tous.slice(2, jours - 2);
      lignes.push(tous[0], tous[1]);
      lignes.push({ type: 'resume', de: milieu[0], a: milieu[milieu.length - 1], n: milieu.length, moments: milieu[0].moments, k: milieu[0].k });
      lignes.push(tous[jours - 2], tous[jours - 1]);
    } else lignes = lignes.concat(tous);
    var nouvelles = jours > 1 ? jours - 1 : 1;
    return { lignes: lignes, tous: tous, jours: jours, nuits: nuits, passages: total, nuitsChez: totalNuits, nouvelles: nouvelles };
  }
  // Les messages reçus ce jour-là (exemples), avec une photo
  function messages(l) {
    var nom = nomA(true), il = ESP[S.esp].il, Il = maj(il), out = [];
    var chat = S.esp === 'chat', nac = S.esp === 'nac', plus2 = S.esp === 'plusieurs';
    var X = {
      matin: chat ? nom + ' m’attendait près de sa gamelle. Tout est fini, litière propre.' : nac ? nom + ' a eu son foin et ses légumes, ' + il + ' a tout grignoté.' : plus2 ? 'Tout le monde a mangé, chacun à sa place. Rien à signaler.' : nom + ' m’attendait derrière la porte. Sortie faite, gamelle finie.',
      midi: chat ? Il + ' a joué un bon moment, ' + il + ' dort au soleil maintenant.' : nac ? Il + ' est sorti se dégourdir les pattes, tout va bien.' : plus2 ? 'Séance de jeu pour tout le monde, puis sieste générale.' : 'Petite sortie, un peu de jeu, ' + il + ' se repose.',
      soir: chat ? 'Repas du soir mangé en deux fois, comme vous me l’aviez dit. Je ferme, à demain.' : nac ? 'Légumes du soir, coin propre. Bonne nuit de sa part.' : plus2 ? 'Repas du soir, la maison est calme. Je ferme, à demain.' : 'Promenade du soir faite, ' + il + ' a tout mangé. Je ferme, à demain.',
      promenade: 'Belle promenade, ' + il + ' a reniflé chaque arbre. Pattes essuyées, eau fraîche.',
      nuit: 'Soirée tranquille ici. ' + Il + (plus2 ? ' se sont installés' : ' s’est installé') + ' près de moi.',
      matinNuit: 'Bonne nuit, ' + (plus2 ? 'ils ont' : il + ' a') + ' dormi jusqu’au matin. Sortie et petit déjeuner faits.',
      chez: 'Journée calme à la maison, ' + il + ' a trouvé sa place.'
    };
    var heuresOk = { 'vers 8 h': '8:12', 'vers 8 h 30': '8:41', 'vers 11 h': '11:52', 'vers 13 h': '13:20', 'vers 17 h 30': '18:15', 'vers 18 h': '18:24', 'vers 18 h 30': '18:57', 'vers 19 h': '19:26', 'le matin': '9:05', 'l’après-midi': '15:40', 'le soir': '19:10' };
    var pool = (F.jours && F.jours[S.esp === 'plusieurs' ? (ESPECES[0] || 'chien') : S.esp]) || [];
    var iPhoto = (l.k * 3) % Math.max(1, pool.length);
    var i = 0;
    if (l.type === 'avant') {
      out.push({ t: 'Bonjour, c’est ' + nomPro + '. Merci pour la rencontre, j’ai bien noté ses habitudes. Le dossier de garde est dans votre boîte mail.', h: '18:05' });
      out.push({ t: 'Parfait, merci beaucoup !', h: '18:20', vous: true });
      return out;
    }
    l.moments.forEach(function (m) {
      var h = heuresOk[m[0]];
      if (!h || m[2] !== 'p') return;
      var t = X.midi;
      if (S.garde === 'promenade') t = X.promenade;
      else if (S.garde === 'nuit') t = m[0] === 'vers 19 h' ? X.nuit : X.matinNuit;
      else if (S.garde === 'pension') t = X.chez;
      else if (heureNum(m[0]) < 11) t = X.matin; else if (heureNum(m[0]) >= 17) t = X.soir; else if (S.n === 1) t = X.soir;
      out.push({ t: t, h: h });
      i++;
      if (i === 1 && pool.length) out.push({ ph: pool[iPhoto], h: h });
    });
    if (l.type === 'dernier') out.push({ t: 'Tout est en ordre et ' + (plus2 ? 'tout le monde vous attend' : il + ' vous attend') + '. Les clés sont à l’endroit convenu, le compte rendu de la garde arrive par mail.', h: '12:30' });
    else if (out.length) out.push({ t: 'Merci, ça fait du bien de ' + (plus2 ? 'les' : 'le') + ' voir.', h: '21:02', vous: true });
    return out;
  }

  /* ---------------- l'en-tête, le menu, la ligne du prospect ---------------- */
  function liens(menu) {
    return PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + (menu ? '<small>' + (i + 1) + '</small>' : '') + e(p[1]) + '</a>'; }).join('');
  }
  var h = [];
  h.push('<div class="prospect"><p>Aperçu préparé pour <b>' + e(F.nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>');
  h.push('<header class="tete" id="tete"><a class="marque" href="#accueil" data-aller="accueil"><b>' + e(F.nom) + '</b><span>' + e(METIER) + ', ' + e(F.ville) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + liens(false) + '</nav>' +
    '<a class="bt" href="#rencontre" data-aller="rencontre"><span>Demander une rencontre</span></a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>');
  h.push('<div class="menu" id="menu" aria-hidden="true"><div class="menu-haut"><span class="marque"><b>' + e(F.nom) + '</b><span>' + e(METIER) + '</span></span><button class="fermer" type="button">Fermer</button></div>' +
    '<div class="menu-photo">' + img(PH.pont || PH.h2, '', '100vw') + '</div><nav aria-label="Pages">' + liens(true) + '</nav>' +
    '<div class="menu-bas">' + (F.mobile ? '<a class="bt clair" href="tel:' + chiffres(F.mobile) + '">' + e(F.mobile) + '</a>' : '<a class="bt clair" href="#rencontre" data-aller="rencontre">Demander une rencontre</a>') +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>');
  h.push('<div class="fondu" aria-hidden="true"><div class="carton"><small></small><b></b><i></i></div></div>');

  /* ================= 1. ACCUEIL ================= */
  var A = [];
  var plans = [];
  if (P.length) { P.slice(0, 3).forEach(function (p) { plans.push(p.f); }); }
  ['h1', 'h2', 'h3'].forEach(function (k) { if (plans.length < 3) plans.push(PH[k]); });
  var SOUS = P.length ? ['Chez ' + F.nom + '.', 'Chez ' + F.nom + '.', 'Chez ' + F.nom + '.'] :
    ['Chez vous, à son rythme.', S.esp === 'chien' ? 'La promenade, par tous les temps.' : 'Sa fenêtre, ses habitudes.', 'Et le soir, tout le monde est tranquille.'];
  if (P.length) { for (var sp = P.length; sp < 3; sp++) SOUS[sp] = ['Chez vous, à son rythme.', 'Ses habitudes, respectées.', 'Et le soir, tout le monde est tranquille.'][sp]; }
  var montage = '<div class="montage">' + plans.map(function (k, i) { return '<div class="plan mv' + (i + 1) + (i === 0 ? ' actif' : '') + '">' + img(k, i === 0 ? 'Un animal tranquille, chez lui' : '', '100vw', i === 0) + '</div>'; }).join('') +
    (P.length ? '' : '<span class="illu">Photos d’illustration</span>') + '</div><div class="voile"></div>';
  var gages = '<ul class="gages"><li>' + I.ok + 'La rencontre chez vous d’abord</li><li>' + I.ok + 'Un contrat et des consignes écrites</li><li>' + I.ok + 'Des nouvelles chaque jour</li></ul>';
  var bts = '<div class="boutons"><a class="bt" href="#deroule" data-aller="deroule">Votre garde, jour par jour ' + I.fl + '</a><a class="bt creux" href="#rencontre" data-aller="rencontre">Demander une rencontre</a></div>';
  var titreH = '<h1 class="t1 fondu-mots">' + mots(F.nom) + '</h1>';
  if (DISP === 'c') {
    A.push('<section class="heros premier" id="heros"><div class="heros-texte"><p class="metier">' + e(METIER) + ', ' + e(F.ville) + '</p>' + titreH + '</div>' + montage.replace('</div><div class="voile">', '<p class="sous-titre">' + e(SOUS[0]) + '</p></div><div class="voile">') +
      '<div class="heros-bas"><p class="devise">Entre de bonnes mains.</p>' + bts.replace('class="boutons"', 'class="boutons"') + '</div></section>');
  } else {
    A.push('<section class="heros premier" id="heros">' + montage + '<p class="sous-titre">' + e(SOUS[0]) + '</p>' +
      '<div class="heros-texte"><p class="metier">' + e(METIER) + ', ' + e(F.ville) + '</p>' + titreH + '<p class="devise">Entre de bonnes mains.</p>' + bts + gages + '</div></section>');
  }
  // Les quatre garanties
  var GAR = [
    ['g-contrat', 'Un contrat.', 'Les dates, les passages, ce qui est compris : tout est écrit et signé avant la garde, un exemplaire pour chacun. Vous savez exactement ce qui va se passer.', '<b>Signé</b> à la rencontre, avant le départ', 'Le contrat'],
    ['g-assurance', 'Une assurance.', F.assurance ? 'Garder un animal chez quelqu’un est une responsabilité, et elle est couverte. En cas de pépin pendant la garde, vous n’êtes pas seul face au problème.' : 'Garder un animal chez quelqu’un est une responsabilité : elle doit être couverte, et vous devez pouvoir le vérifier.',
      F.assurance ? '<b>Assurance</b> ' + e(F.assurance) : emp('Ici, votre assurance responsabilité civile professionnelle'), 'L’assurance'],
    ['g-veto', 'Son vétérinaire, noté.', 'Le nom, l’adresse et le téléphone de son vétérinaire, avec votre accord écrit pour l’y emmener si besoin. Et une personne de confiance, joignable si vous ne l’êtes pas.', '<b>Noté</b> dans le dossier de garde', 'Le vétérinaire'],
    ['g-consignes', 'Vos consignes, écrites.', 'Ses repas et leurs quantités, ses médicaments, ses sorties, ses peurs, ce qu’il ne faut surtout pas faire. Rien n’est laissé à la mémoire : la fiche est relue à chaque passage.', '<b>Relues</b> à chaque passage', 'Les consignes']
  ];
  A.push('<section class="garanties" id="garanties"><div class="scene" aria-hidden="true">' + GAR.map(function (g, i) { return '<div class="plan' + (i === 0 ? ' actif' : '') + '">' + cadre(PH[g[0]], { sizes: '60vw' }) + '<b class="gar-n">' + (i + 1) + '<small>/' + GAR.length + '</small></b></div>'; }).join('') +
    '<span class="legende">' + GAR[0][4] + '</span></div><div class="blocs"><div class="intro"><p class="sur" data-r>Ce qui est prévu</p><h2 class="t2 fondu-mots">' + mots('Partir l’esprit tranquille, ça se prépare.') + '</h2>' +
    '<p class="chapo" data-r="2">Une garde sérieuse ne repose pas sur la bonne volonté : elle s’écrit. Avant votre départ, quatre choses sont réglées.</p></div>' +
    GAR.map(function (g, i) { return '<div class="garantie" data-g="' + i + '"><div class="photo-tel">' + cadre(PH[g[0]], { sizes: '100vw', recadre: true }) + '<b class="gar-n" aria-hidden="true">' + (i + 1) + '<small>/' + GAR.length + '</small></b></div><h3 class="t2" data-r>' + e(g[1]) + '</h3><p data-r="2">' + e(g[2]) + '</p><p class="detail" data-r="3">' + g[3] + '</p></div>'; }).join('') +
    '</div></section>');
  // Qui vous garde
  var reg = [
    ['Activité', F.statut ? ok(F.statut + ', activité déclarée') : (F.siret ? ok('Activité déclarée, SIRET ' + F.siret) : emp('Ici, votre statut et votre numéro SIRET'))],
    ['Assurance', F.assurance ? ok(F.assurance) : emp('Ici, votre assurance')],
    ['Formation', F.formation ? ok(F.formation) : emp('Ici, votre formation, si vous en avez une')],
    ['Depuis', F.creation ? ok(String(F.creation)) : emp('Ici, depuis quand')],
    ['Secteur', ok(F.ville + (F.communes && F.communes.length ? ' et ' + F.communes.length + ' communes autour' : (F.dans ? ', ' + F.dans : '')))]
  ];
  A.push('<section class="bloc nuitee"><div class="large qui"><div class="portrait" data-r>' + cadre(PH.portrait, { sizes: '40vw', recadre: true }) + '<span class="attente">Ici, votre portrait</span></div>' +
    '<div><p class="sur" data-r>Qui vous garde</p><h2 class="t2 fondu-mots">' + mots(PRENOM ? PRENOM + ', ' + metierMin + ' à ' + F.ville + '.' : F.nom + ', à ' + F.ville + '.') + '</h2>' +
    '<blockquote data-r="2">' + (F.description ? '« ' + e(F.description) + ' »' : emp('Ici, votre présentation : votre parcours, vos animaux, pourquoi ce métier.')) + '</blockquote>' +
    '<dl class="registre" data-r="3">' + reg.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' +
    '<div class="boutons" data-r="4"><a class="bt clair" href="#garde" data-aller="garde">Comment se passe une garde ' + I.fl + '</a></div></div></div></section>');
  // Les photos du prospect
  if (P.length) {
    // rangées pleines : 7 + 5, 4 + 8, 4 + 4 + 4, ou une seule photo en bandeau
    var RANG = { A: ['g', 'm'], B: ['p', 'l'], C: ['p', 'p', 'p'], D: ['t'] }, cyc = ['A', 'B', 'C'], formes = [], ri = 0;
    while (formes.length < P.length) {
      var reste = P.length - formes.length, r = cyc[ri % 3];
      if (RANG[r].length > reste) r = reste === 1 ? 'D' : (reste === 2 ? (ri % 2 ? 'B' : 'A') : 'C');
      formes = formes.concat(RANG[r]); ri++;
    }
    A.push('<section class="bloc"><div class="large"><p class="sur" data-r>Chez ' + e(F.nom) + '</p><h2 class="t2 fondu-mots">' + mots('Quelques images.') + '</h2><div class="chez">' +
      P.map(function (p, i) { var f = formes[i]; return '<figure class="' + f + '" data-r="' + (1 + i % 3) + '">' + cadre(p.f, { sizes: '60vw', recadre: true, alt: 'Photo de ' + F.nom }) + '</figure>'; }).join('') + '</div></div></section>');
  }
  // Le pont vers la garde
  A.push('<section class="plan-cine">' + cadre(PH.pont, { recadre: true, sizes: '100vw' }) + '<div class="voile-bas"></div><div class="panneau droite"><p class="sur">La garde</p>' +
    '<h2 class="t2">Du premier rendez-vous au retour, rien n’est improvisé.</h2><p>Cinq moments, toujours les mêmes, pour que vous sachiez à chaque instant où en est la garde.</p>' +
    '<div class="boutons"><a class="bt" href="#garde" data-aller="garde">Voir comment ça se passe ' + I.fl + '</a></div></div></section>');

  /* ================= 2. LA GARDE ================= */
  var G = [];
  var formTxt = {
    visite: 'Les visites : repas, eau fraîche, litière ou sortie, jeux et câlins, une à trois fois par jour.',
    promenade: 'Les promenades : en laisse, à son allure, par tous les temps.',
    nuit: 'La nuit à domicile : je dors chez vous, la maison n’est jamais vide.',
    pension: 'La garde chez moi : il vit à la maison le temps de votre absence.'
  };
  var SCENES = [
    ['s-rencontre', 'Avant la garde', 'quelques jours avant votre départ', 'On se rencontre chez vous, avec lui.',
      'Je viens faire sa connaissance chez lui, en votre présence. Il me sent, il m’observe, il décide. Vous me montrez la maison et ses habitudes.' + (GRATUIT ? ' Cette rencontre est offerte et ne vous engage à rien.' : ''),
      [e('Sa gamelle, sa laisse ou sa litière, ses cachettes'), e('Ses habitudes, ses peurs, ce qu’il aime'), e('Son vétérinaire et une personne de confiance')].concat(GRATUIT ? [] : [emp('Ici, si votre rencontre est offerte')])],
    ['s-cles', 'Avant de partir', 'le jour de la rencontre ou la veille', 'Le contrat est signé, les clés sont confiées.',
      'On relit ensemble le contrat et la fiche de consignes, puis vous me remettez les clés. On essaie la serrure, et l’alarme s’il y en a une.',
      [e('Le contrat signé, un exemplaire pour chacun'), e('Les clés, avec une étiquette sans nom ni adresse'), e('Les consignes écrites, relues ensemble')]],
    ['s-passages', 'Pendant la garde', 'chaque jour, à heures régulières', 'Je passe, et rien ne change pour lui.',
      'Il garde ses repères : ses repas à la même heure, ses sorties, son coin à lui. Je suis la fiche de consignes, à la lettre.',
      FORM.map(function (f) { return e(formTxt[f]); }).concat(F.formules && F.formules.length ? [] : [emp('Ici, vos formules à vous')])],
    ['s-nouvelles', 'Chaque jour', 'après chaque passage', 'Vous recevez des nouvelles, et des photos.',
      'Un message après chaque passage : ce qu’il a mangé, comment il va, ce qui sort de l’ordinaire. Avec des photos, pour le voir de vos yeux.',
      [e('Un message après chaque passage'), e('Des photos chaque jour'), e('Un appel tout de suite si quelque chose ne va pas')]],
    ['s-retour', 'Le jour du retour', 'quand vous rentrez', 'Je vous rends les clés, et le compte rendu.',
      'Vous retrouvez votre animal tranquille et votre maison telle que vous l’avez laissée. Les clés vous sont rendues comme convenu, avec un compte rendu écrit de la garde.',
      [e('Les clés rendues en main propre, ou comme convenu'), e('Le compte rendu de la garde'), e('La maison rangée, la gamelle propre')]]
  ];
  G.push('<section class="bloc premier"><div class="large ouverture-page"><div><p class="sur" data-r>Comment se passe une garde</p><h1 class="t1 fondu-mots">' + mots('Cinq moments,') + ' <em>' + mots('dans l’ordre.') + '</em></h1></div>' +
    '<p class="chapo" data-r="2">Une garde bien faite se reconnaît à ce qu’elle n’a rien de surprenant : on se rencontre, on écrit, je passe, je vous écris, et je vous rends les clés.</p></div>' +
    '<nav class="large fil" aria-label="Les cinq moments" data-r="3">' + SCENES.map(function (s, i) { return '<a href="#scene-' + i + '" data-scene="' + i + '"><span>' + e(s[1]) + '</span><b>' + e(['La rencontre', 'Les clés', 'Les passages', 'Les nouvelles', 'Le retour'][i]) + '</b></a>'; }).join('') + '</nav></section>');
  SCENES.forEach(function (s, i) {
    G.push('<section class="plan-cine" id="scene-' + i + '">' + cadre(PH[s[0]], { recadre: true, sizes: '100vw' }) + '<div class="voile-bas"></div>' +
      '<div class="panneau' + (i % 2 ? ' droite' : '') + (i === 3 ? ' nuit' : '') + '"><p class="quand">' + e(s[1]) + ' <span>' + e(s[2]) + '</span></p><h2 class="t2">' + e(s[3]) + '</h2><p>' + e(s[4]) + '</p>' +
      '<ul>' + s[5].map(function (x) { return '<li>' + I.ok + '<span>' + x + '</span></li>'; }).join('') + '</ul></div></section>');
  });
  G.push('<section class="bloc nuitee carton-fin"><p class="sur" data-r>Et pour vous ?</p><h2 class="t2 fondu-mots">' + mots('Votre garde, concrètement, jour par jour.') + '</h2>' +
    '<p data-r="2">Indiquez votre animal, vos dates et la garde qui vous convient : le site vous montre son déroulé, de la rencontre à votre retour.</p>' +
    '<div class="boutons" data-r="3"><a class="bt clair" href="#deroule" data-aller="deroule">Voir le déroulé de ma garde ' + I.fl + '</a><a class="bt creux" href="#dossier" data-aller="dossier">Les garanties</a></div></section>');

  /* ================= 3. JOUR PAR JOUR ================= */
  var R = [];
  function motC(groupe, val, txt, actif) { return '<button class="mot-c" type="button" data-' + groupe + '="' + val + '" aria-pressed="' + (actif ? 'true' : 'false') + '">' + e(txt) + '</button>'; }
  R.push('<section class="bloc premier deroule-haut fond2"><div class="large grille"><div><p class="sur" data-r>Votre garde, jour par jour</p><h1 class="t1 fondu-mots">' + mots('Dites-moi tout,') + ' <em>' + mots('je vous montre.') + '</em></h1>' +
    '<p class="chapo" data-r="2">Vos dates et votre animal : voici sa garde, de la rencontre à votre retour. Touchez un jour pour lire ses nouvelles.</p>' +
    '<div class="bilan" data-r="3"><div><b class="num" id="b-jours">8</b><span id="b-jours-l">jours</span></div><div><b class="num" id="b-pass">14</b><span id="b-pass-l">passages</span></div><div><b class="num" id="b-nouv">7</b><span>jours de nouvelles</span></div></div>' +
    '<p class="saison" id="saison" role="status"></p></div>' +
    '<form class="phrase" id="phrase" data-r="2" onsubmit="return false"><span class="ligne">Je pars le <label class="cache-a11y" for="du">Date de départ</label><input type="date" id="du"> et je rentre le <label class="cache-a11y" for="au">Date de retour</label><input type="date" id="au">.</span>' +
    '<span class="raccourcis" role="group" aria-label="Durées rapides"><button type="button" data-duree="2">Un week-end</button><button type="button" data-duree="7">Une semaine</button><button type="button" data-duree="14">Deux semaines</button></span>' +
    '<span class="ligne">À la maison : <span class="choix" role="group" aria-label="Votre animal">' + CHOIX_ESP.map(function (a) { return motC('esp', a, ESP[a].un, a === S.esp); }).join('') + '</span></span>' +
    '<span class="ligne"><span id="s-appelle">Il s’appelle</span> <label class="cache-a11y" for="nom-a">Son nom</label><input type="text" id="nom-a" placeholder="son nom" autocomplete="off" maxlength="30">.</span>' +
    '<span class="ligne">Je voudrais <span class="choix" role="group" aria-label="Type de garde">' + FORM.map(function (f) { return motC('garde', f, NOM_FORM[f], f === S.garde); }).join('') + '</span></span>' +
    '<span class="ligne" id="ligne-n"><span id="n-quoi">Passages</span> par jour : <span class="choix" role="group" aria-label="Combien par jour">' + [1, 2, 3].map(function (n) { return motC('n', n, ['un', 'deux', 'trois'][n - 1], n === S.n); }).join('') + '</span></span>' +
    '<span class="ligne">La maison aussi : <span class="choix" role="group" aria-label="La maison">' + motC('maison', 'courrier', 'le courrier', false) + motC('maison', 'plantes', 'les plantes', false) + motC('maison', 'volets', 'les volets', false) + '</span></span>' +
    '</form></div></section>');
  R.push('<section class="bloc"><div class="large deroule-corps"><div><ol class="jours" id="jours" aria-live="polite"></ol><p class="note-ex">Les horaires sont indicatifs : ils se fixent ensemble à la rencontre, selon ses habitudes.</p>' +
    '<div class="boutons" style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap"><a class="bt" href="#rencontre" data-aller="rencontre">Demander une rencontre pour ces dates ' + I.fl + '</a></div></div>' +
    '<div class="tel-col" id="tel-col"><div class="telephone" aria-label="Exemple de nouvelles reçues"><div class="ecran"><div class="barre"><span class="rond">' + e((nomPro || 'P').charAt(0).toUpperCase()) + '</span><div><b>' + e(nomPro) + '</b><span id="tel-jour">Messages</span></div></div><div class="fil-msg" id="fil-msg"></div></div></div>' +
    '<p class="tel-note">Exemple de nouvelles : les vraies dépendent de chaque garde.</p></div></div></section>');

  /* ================= 4. LES GARANTIES ================= */
  var Gr = [];
  Gr.push('<section class="plan-cine premier">' + cadre(PH.dossier, { recadre: true, sizes: '100vw' }) + '<div class="voile-bas"></div><div class="panneau nuit"><p class="quand">Les garanties</p>' +
    '<h1 class="t2">Rien n’est laissé à la mémoire.</h1><p>Tout ce qui compte est écrit avant votre départ, dans un dossier que vous gardez aussi : le contrat, l’assurance, le vétérinaire, les consignes, les clés.</p>' +
    '<div class="boutons"><a class="bt clair" href="#feuille" data-ancre="feuille">Voir le dossier ' + I.fl + '</a></div></div></section>');
  function champ(l, v, brut) { return '<div class="champ"><span>' + e(l) + '</span><i>' + (brut ? v : '<span class="encre-txt">' + e(v) + '</span>') + '</i></div>'; }
  var RUB = [
    ['I', 'Le contrat', 'Signé avant la garde, un exemplaire pour chacun.', [['Dates', '<span class="encre-txt" id="d-dates"></span>', 1], ['Garde', '<span class="encre-txt" id="d-garde"></span>', 1], ['Tarif convenu', emp('Ici, votre tarif'), 1]]],
    ['II', 'L’assurance', F.assurance ? 'L’attestation vous est montrée à la rencontre.' : 'Ce qui couvre la garde, et l’attestation à montrer.', [['Assurance', F.assurance ? '<span class="encre-txt">' + e(F.assurance) + '</span>' : emp('Ici, votre assurance'), 1]]],
    ['III', 'Le vétérinaire', 'Son cabinet habituel, et votre accord écrit pour l’y emmener.', [['Cabinet', 'celui qui le connaît déjà'], ['Téléphone', 'noté à la rencontre'], ['Accord', 'signé, pour l’y emmener si besoin']]],
    ['IV', 'La personne de confiance', 'Quelqu’un de proche, qui décide avec moi si vous n’êtes pas joignable.', [['Qui', 'un voisin, un ami, la famille'], ['Téléphone', 'noté à la rencontre']]],
    ['V', 'Les consignes', 'Ce qu’il mange, quand, combien. Ses médicaments. Ses sorties. Ce qu’il ne faut pas faire.', [['Repas', 'l’heure et la quantité'], ['Médicaments', 's’il en a, l’heure et la dose'], ['Habitudes', 'ses cachettes, ses peurs, ses jeux']]],
    ['VI', 'Les clés', 'Une étiquette avec un code, jamais de nom ni d’adresse.', [['Étiquette', 'un code seulement'], ['Retour', 'en main propre, ou comme convenu']]],
    ['VII', 'Si quelque chose ne va pas', 'Je vous appelle tout de suite. Si vous ne répondez pas : votre personne de confiance, puis le vétérinaire. Tout est noté, à l’heure près.', [['Dans l’ordre', 'vous, votre personne de confiance, le vétérinaire']]],
    ['VIII', 'Les nouvelles', 'Un message après chaque passage, des photos chaque jour, le compte rendu au retour.', [['Par', 'SMS, ou la messagerie de votre choix']]]
  ];
  Gr.push('<section class="bloc fond2 dossier-z" id="feuille"><div class="feuille" data-r><div class="feuille-tete"><div><p class="sur">' + e(F.nom) + '</p><h2 class="t2">Dossier de garde</h2></div><p class="ref">' + e(METIER) + ', ' + e(F.ville) + '<br>à remplir ensemble, à la rencontre</p></div>' +
    '<div class="rubriques">' + RUB.map(function (r) { return '<div class="rubrique"><h3><small>' + r[0] + '</small>' + e(r[1]) + '</h3><p>' + e(r[2]) + '</p>' + r[3].map(function (c) { return champ(c[0], c[1], c[2]); }).join('') + '</div>'; }).join('') + '</div>' +
    '<div class="signatures"><div>Le propriétaire</div><div>' + e(PRENOM || (SEXE === 'F' ? 'La pet-sitter' : 'Le pet-sitter')) + '</div></div>' +
    '<p class="note-ex">Exemple de dossier : le vrai se remplit ensemble, chez vous, à la rencontre.</p></div></section>');
  var ESPTXT = {
    chien: ['Chiens', 'Petits ou grands, jeunes ou âgés. Ses sorties à heures fixes, sa laisse, son allure.'],
    chat: ['Chats', 'Ils préfèrent rester chez eux : ils gardent leur territoire, je garde leurs habitudes.'],
    nac: ['Lapins', 'Lapins, cochons d’Inde, petits rongeurs : foin, eau, légumes frais et un coin toujours propre.']
  };
  Gr.push('<section class="bloc especes-z"><div class="large"><p class="sur" data-r>Qui je garde</p>' + (animauxF.length ? ESPECES : ['chien', 'chat']).map(function (a) {
    return '<div class="espece"><div><h2 class="t1 fondu-mots">' + mots(ESPTXT[a][0]) + '</h2><p data-r="2">' + e(ESPTXT[a][1]) + '</p></div><div class="bande" data-r>' + cadre(PH['e-' + a], { recadre: true, sizes: '60vw' }) + '</div></div>';
  }).join('') + (animauxF.length ? '' : '<div class="espece"><div><p data-r>' + emp('Ici, les autres animaux que vous gardez') + '</p></div></div>') + '</div></section>');
  Gr.push('<section class="bloc fond2"><div class="large zone"><div class="photo-z" data-r>' + cadre(PH.zone, { recadre: true, sizes: '50vw' }) + '</div><div><p class="sur" data-r>Où je passe</p><h2 class="t1 fondu-mots">' + mots(F.ville) + '</h2>' +
    (F.dans ? '<p class="chapo" data-r="2">Et autour, ' + e(F.dans) + '.</p>' : '') +
    (F.communes && F.communes.length ? '<ul class="communes" data-r="3">' + F.communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p class="chapo" data-r="3">' + emp('Ici, les communes où vous passez') + '</p>') + '</div></div></section>');
  var QUESTIONS = [
    ['Pourquoi une rencontre avant la garde ?', 'Pour qu’il me connaisse avant que vous partiez, et pour que je connaisse sa maison, ses habitudes et ses consignes. C’est aussi le moment de signer le contrat et de me confier les clés.'],
    ['Combien de passages par jour ?', 'Un chat adulte en bonne santé peut se contenter d’un ou deux passages. Un chien a besoin de sortir plusieurs fois par jour : au moins deux passages, ou une présence la nuit. On en décide ensemble, à la rencontre.'],
    ['Et s’il tombe malade pendant la garde ?', 'Je vous appelle tout de suite, puis votre vétérinaire, dont les coordonnées et votre accord écrit sont dans le dossier. Tout ce qui se passe est noté et vous est raconté.'],
    ['Que deviennent mes clés ?', 'Elles portent une étiquette avec un code, sans nom ni adresse, et sont rangées à part. Elles vous sont rendues comme convenu, à votre retour.'],
    ['Faut-il réserver longtemps à l’avance ?', 'Pour les fêtes de fin d’année, les ponts et l’été, oui : ces périodes se remplissent vite. Le mieux est de demander la rencontre dès que vos dates sont connues.'],
    ['Votre activité est-elle assurée ?', F.assurance ? 'Oui : ' + F.assurance.charAt(0).toLowerCase() + F.assurance.slice(1) + '. L’attestation vous est montrée à la rencontre.' : null]
  ];
  Gr.push('<section class="bloc"><div class="large"><p class="sur" data-r>Les questions des maîtres</p><h2 class="t2 fondu-mots">' + mots('Ce que l’on me demande souvent.') + '</h2><div class="questions">' +
    QUESTIONS.map(function (q, i) { return '<div class="qr" data-r><button type="button" aria-expanded="' + (i === 0) + '" aria-controls="q' + i + '">' + e(q[0]) + '<span class="pl">' + I.plus + '</span></button><div class="rep" id="q' + i + '"><div><p>' + (q[1] ? e(q[1]) : emp('Ici, votre réponse : votre assurance et ce qu’elle couvre.')) + '</p></div></div></div>'; }).join('') +
    '</div></div></section>');

  /* ================= 5. RENCONTRE ================= */
  var Rv = [];
  var QUAND = ['En semaine', 'Le week-end', 'En soirée'];
  Rv.push('<section class="rdv premier"><div class="photo-r">' + cadre(P[3] ? P[3].f : PH.rdv, { sizes: '50vw' }) + '<p class="legende-r">La rencontre se fait chez vous, avec lui. Elle dure le temps qu’il faut.</p></div>' +
    '<div class="formulaire"><p class="sur" data-r>Demander une rencontre</p><h1 class="t1 fondu-mots">' + mots('Faisons') + ' <em>' + mots('connaissance.') + '</em></h1>' +
    '<p class="chapo" data-r="2">' + (GRATUIT ? 'La rencontre est offerte et ne vous engage à rien.' : 'Avant toute garde, on se rencontre chez vous.') + ' ' + e(PRENOM || F.nom) + ' vous répond pour fixer le jour.</p>' +
    '<div class="recap" data-r="3"><div class="rl"><span>Animal</span><b id="r-animal"></b></div><div class="rl"><span>Dates</span><b id="r-dates"></b></div><div class="rl"><span>Garde</span><b id="r-garde"></b></div><a class="lien" href="#deroule" data-aller="deroule">Modifier le déroulé</a></div>' +
    '<div class="champs" data-r="3"><label>Votre prénom<input id="v-prenom" autocomplete="given-name"></label><label>Votre commune<input id="v-commune" autocomplete="address-level2"></label>' +
    '<label>Son nom<input id="v-nom" autocomplete="off"></label><label>Son âge, sa race<input id="v-race" autocomplete="off"></label>' +
    '<div class="plein"><label for="v-quand-0" style="display:block;font-family:var(--f-titre);font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;color:var(--encre2)">Quand se rencontrer</label><div class="puces" role="group" aria-label="Quand se rencontrer">' +
    QUAND.map(function (q, i) { return '<button class="puce" type="button" id="v-quand-' + i + '" aria-pressed="false" data-quand="' + e(q) + '">' + e(q) + '</button>'; }).join('') + '</div></div>' +
    '<label class="plein">Ce que je dois savoir<textarea id="v-infos" placeholder="Ses habitudes, sa santé, une question..."></textarea></label></div>' +
    '<div class="message" data-r><p class="sur">Votre message</p><pre id="msg"></pre></div>' +
    '<div class="envoyer">' + (F.mobile ? '<a class="bt" id="env-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (F.mobile ? ' creux' : '') + '" id="env-mail" href="#">Envoyer par mail</a>' : '') +
    '<button class="bt creux" type="button" id="env-copie">Copier le message</button></div><p class="copie-ok" id="copie-ok" role="status"></p>' +
    '<p class="rien">Aucun paiement en ligne.</p>' +
    '<div class="coord">' + (F.mobile ? '<a href="tel:' + chiffres(F.mobile) + '">' + e(F.mobile) + '</a>' : '') + (F.fixe ? '<a href="tel:' + chiffres(F.fixe) + '">' + e(F.fixe) + '</a>' : '') + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') + '</div>' +
    '</div></section>');

  /* ---------------- le générique de fin ---------------- */
  var credits = (F.credits || []);
  var pied = '<footer class="generique"><div class="fin-photo">' + cadre(PH.fin, { sizes: '100vw' }) + '<div class="fin-titre"><h2 class="t1">Entre de bonnes mains.</h2><p>' + e(F.nom) + ', ' + e(metierMin) + ' à ' + e(F.ville) + '</p></div></div>' +
    '<div class="contacts">' + (F.mobile ? '<a href="tel:' + chiffres(F.mobile) + '">' + e(F.mobile) + '</a>' : '') + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') + '<a href="#rencontre" data-aller="rencontre">Demander une rencontre</a></div>' +
    '<div class="pages"><h2 class="t2">Votre site peut avoir autant de pages que vous voulez.</h2><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-aller="' + p[0] + '">' + e(p[1]) + '</a></li>'; }).join('') +
    ['+ Mes attestations', '+ Le contrat type', '+ Les communes où je passe', '+ Les gardes en photos', '+ Les avis de mes clients', '+ Mes tarifs'].map(function (t) { return '<li><a class="plus" href="#rencontre" data-aller="rencontre">' + e(t) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="credits"><span class="role">Une garde de</span><span class="qui-c">' + e(F.nom) + '</span><span class="role">À</span><span class="qui-c">' + e(F.ville) + '</span><span class="espace"></span>' +
    '<span class="role">Photographies</span><span class="qui-c"><span class="noms">' + credits.map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') + '</span><i style="opacity:.7">photos d’illustration (Pexels), à remplacer par les vôtres</i></span><span class="espace"></span>' +
    '<span class="role">Déroulés et messages</span><span class="qui-c">des exemples, à adapter à chaque garde</span><span class="espace"></span>' +
    '<span class="role">Mise en scène</span><span class="qui-c">Kazura</span></div>' +
    '<a class="kz-bas" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites</small></span></a>' +
    '<p class="reponse">Cette maquette vous plaît ? <b>Répondez simplement au message.</b></p></footer>';

  var CONTENU = { accueil: A, garde: G, deroule: R, dossier: Gr, rencontre: Rv };
  h.push('<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '">' + CONTENU[p[0]].join('') + '</div>'; }).join('') + '</main>' + pied);
  D.body.insertAdjacentHTML('afterbegin', h.join(''));

  /* =============== comportements =============== */
  var tete = $('#tete');
  // défilement doux
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.95 });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function versHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function versEl(el, off) { if (!el) return; if (lenis) lenis.scrollTo(el, { offset: off || 0, duration: 1.4 }); else el.scrollIntoView({ behavior: 'smooth' }); }

  // apparitions, travelling en pause hors écran
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }) : null;
  var vigieHors = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '80px 0px' }) : null;
  function surveiller(racine) {
    $$('[data-r], .fondu-mots, .plan-cine .panneau, .rubrique', racine).forEach(function (n) { if (n.classList.contains('vu')) return; if (vigie && !CALME) vigie.observe(n); else n.classList.add('vu'); });
    if (vigieHors) $$('.lent, .heros', racine).forEach(function (n) { vigieHors.observe(n); });
  }

  // recadrage cinéma : mesures faites hors du défilement (au chargement, au redimensionnement, au changement de page)
  var RC = [], VH = window.innerHeight, TEL = window.innerWidth <= 640;
  function mesurer() {
    VH = window.innerHeight; TEL = window.innerWidth <= 640;
    var y0 = lenis ? lenis.scroll : window.scrollY;
    RC = $$('.page.actif .recadre').map(function (el) { var r = el.getBoundingClientRect(); return { el: el, top: r.top + y0, h: r.height, v: -1 }; });
    appliquer(y0);
  }
  function appliquer(y) {
    if (CALME) return;
    for (var i = 0; i < RC.length; i++) {
      var o = RC[i];
      var p = (y + VH - o.top) / (Math.min(o.h, VH) * 0.95);
      if (p < -0.2 || o.top > y + VH * 2) { if (o.v !== 0) { o.el.style.clipPath = TEL ? 'inset(5% 4%)' : 'inset(11% 9%)'; o.v = 0; } continue; }
      p = Math.max(0, Math.min(1, p));
      var q = 1 - (1 - p) * (1 - p) * (1 - p);
      var v = Math.round(q * 400) / 400;
      if (v > 0.96) v = 1; // 10/12 : pas de fin liseré sombre au bord d'une photo presque découverte
      if (v === o.v) continue;
      o.v = v;
      var a = (1 - v) * (TEL ? 5 : 11), b = (1 - v) * (TEL ? 4 : 9);
      o.el.style.clipPath = 'inset(' + a.toFixed(2) + '% ' + b.toFixed(2) + '%)';
    }
  }
  var dernierY = 0, menuOuvert = false;
  function auDefilement(y, dir) {
    appliquer(y);
    if (menuOuvert) return;
    if (y > 240 && dir > 0 && y - dernierY > 4) tete.classList.add('cachee');
    else if (dir < 0 || y < 120) tete.classList.remove('cachee');
    dernierY = y;
  }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll, l.direction); });
  else window.addEventListener('scroll', function () { var y = window.scrollY; auDefilement(y, y > dernierY ? 1 : -1); }, { passive: true });
  var tMes = 0;
  window.addEventListener('resize', function () { clearTimeout(tMes); tMes = setTimeout(mesurer, 160); });
  if ('ResizeObserver' in window) { var roT = 0; new ResizeObserver(function () { clearTimeout(roT); roT = setTimeout(function () { mesurer(); if (lenis) lenis.resize(); }, 120); }).observe($('#contenu')); }

  // en-tête sur la photo de l'ouverture
  var heros = $('#heros');
  var surHeros = false;
  function majTete() { tete.classList.toggle('sur-photo', surHeros && courante === 'accueil'); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { surHeros = es[0].isIntersecting; majTete(); }, { rootMargin: '-60px 0px -88% 0px' }).observe(heros);

  // le montage de l'ouverture : trois plans qui se fondent lentement
  var iPlan = 0, plansEl = $$('#heros .plan'), sousT = $('#heros .sous-titre');
  function planSuivant() {
    if (CALME || D.hidden || heros.classList.contains('hors') || courante !== 'accueil' || plansEl.length < 2) return;
    plansEl[iPlan].classList.remove('actif');
    iPlan = (iPlan + 1) % plansEl.length;
    var pl = plansEl[iPlan], im = $('img', pl);
    im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '';
    pl.classList.add('actif');
    sousT.classList.add('change');
    setTimeout(function () { sousT.textContent = SOUS[iPlan]; sousT.classList.remove('change'); }, 900);
  }
  setInterval(planSuivant, 6800);

  // les garanties : la photo de gauche suit le texte lu
  var garZ = $('#garanties'), garScenes = $$('#garanties .scene .plan'), garLeg = $('#garanties .legende');
  if ('IntersectionObserver' in window) {
    garZ.classList.add('pret');
    var gObs = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        var i = +x.target.getAttribute('data-g');
        $$('.garantie', garZ).forEach(function (g) { g.classList.toggle('actif', g === x.target); });
        garScenes.forEach(function (s, k) { s.classList.toggle('actif', k === i); });
        garLeg.textContent = GAR[i][4];
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.garantie', garZ).forEach(function (g) { gObs.observe(g); });
    $('.garantie', garZ).classList.add('actif');
  }

  /* ---------------- pages et fondu de chapitre ---------------- */
  var courante = null, fondu = $('.fondu'), enCours = false;
  function pageDe(hash) { var p = (hash || '').replace('#', ''); return PAGES.some(function (x) { return x[0] === p; }) ? p : null; }
  function montrer(p) {
    courante = p;
    $$('.page').forEach(function (s) { s.classList.toggle('actif', s.getAttribute('data-page') === p); });
    $$('[data-aller]').forEach(function (a) { if (a.closest('.nav, .menu nav')) { if (a.getAttribute('data-aller') === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    var pg = PAGES.filter(function (x) { return x[0] === p; })[0];
    D.title = (p === 'accueil' ? '' : pg[2] + ' : ') + F.titre;
    majTete();
    surveiller($('.page.actif'));
    if (lenis) lenis.resize();
    requestAnimationFrame(mesurer);
    if (p === 'deroule' || p === 'rencontre' || p === 'dossier') rendreTout();
  }
  function allerA(p, ancre) {
    if (!p) return;
    fermerMenu();
    if (p === courante) { if (ancre) versEl($('#' + ancre), -80); else if (lenis) lenis.scrollTo(0, { duration: 1.1 }); else window.scrollTo(0, 0); return; }
    if (enCours) return;
    if (CALME) { montrer(p); versHaut(); return; }
    enCours = true;
    var i = PAGES.map(function (x) { return x[0]; }).indexOf(p);
    // 10/12 : le carton ne répète plus le titre que la page affiche juste après, il dit seulement le chapitre
    $('small', fondu).textContent = (i + 1) + ' sur ' + PAGES.length;
    $('b', fondu).textContent = 'Chapitre ' + ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'][i];
    fondu.classList.add('on');
    setTimeout(function () {
      setTimeout(function () { fondu.classList.remove('on'); }, 380);
      setTimeout(function () { var pg = $('.page.actif'); if (pg) pg.classList.remove('entree'); enCours = false; if (ancre) versEl($('#' + ancre), -80); }, 1100);
      try { montrer(p); } catch (x) { if (window.console) console.error(x); }
      versHaut(); tete.classList.remove('cachee');
      var pg = $('.page.actif'); if (pg) pg.classList.add('entree');
    }, 900);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (a) { ev.preventDefault(); var p = a.getAttribute('data-aller'); if (p !== courante) history.pushState(null, '', '#' + p); allerA(p); return; }
    var an = ev.target.closest('[data-ancre]');
    if (an) { ev.preventDefault(); versEl($('#' + an.getAttribute('data-ancre')), -20); return; }
    var sc = ev.target.closest('[data-scene]');
    if (sc) { ev.preventDefault(); versEl($('#scene-' + sc.getAttribute('data-scene'))); }
  });
  window.addEventListener('popstate', function () { allerA(pageDe(location.hash) || 'accueil'); });

  // menu du téléphone
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (!menuOuvert) return; menuOuvert = false; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); btMenu.focus({ preventScroll: true }); }
  btMenu.addEventListener('click', function () { menuOuvert = true; menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); $('.fermer', menu).focus(); });
  $('.fermer', menu).addEventListener('click', fermerMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  // questions
  $$('.qr button').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); setTimeout(function () { if (lenis) lenis.resize(); mesurer(); }, 650); }); });

  /* ---------------- le déroulé ---------------- */
  var inDu = $('#du'), inAu = $('#au'), inNom = $('#nom-a'), listeJ = $('#jours'), filMsg = $('#fil-msg'), telCol = $('#tel-col');
  inDu.value = iso(S.du); inAu.value = iso(S.au); inDu.min = iso(AUJ); inAu.min = iso(S.du);
  function presse(groupe, val) { $$('[data-' + groupe + ']').forEach(function (b) { if (b.classList.contains('mot-c')) b.setAttribute('aria-pressed', String(b.getAttribute('data-' + groupe) === String(val))); }); }
  function phraseDates(court) {
    var n = ecart(S.du, S.au);
    if (n <= 0) return (court ? 'le ' : 'le ') + dateLongue(S.du);
    return 'du ' + dateLongue(S.du) + ' au ' + dateLongue(S.au) + ' (' + n + ' nuit' + (n > 1 ? 's' : '') + ')';
  }
  function gardeTxt() {
    if (S.garde === 'visite') return S.n + ' visite' + (S.n > 1 ? 's' : '') + ' par jour';
    if (S.garde === 'promenade') return Math.min(S.n, 2) + ' promenade' + (S.n > 1 ? 's' : '') + ' par jour';
    if (S.garde === 'nuit') return 'une présence la nuit, chez vous';
    return 'la garde chez moi';
  }
  function compte(el, v) {
    var de = +el.textContent || 0; if (de === v || CALME) { el.textContent = v; return; }
    var t0 = performance.now();
    (function pas(t) { var k = Math.min(1, (t - t0) / 600); el.textContent = Math.round(de + (v - de) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); })(t0);
  }
  var dernier = null;
  function rendreDeroule() {
    var r = deroule(); dernier = r;
    $('#ligne-n').style.display = (S.garde === 'visite' || S.garde === 'promenade') ? '' : 'none';
    $$('[data-n="3"]').forEach(function (b) { b.style.display = S.garde === 'promenade' ? 'none' : ''; });
    if (S.garde === 'promenade' && S.n > 2) { S.n = 2; presse('n', 2); }
    $('#n-quoi').textContent = S.garde === 'promenade' ? 'Promenades' : 'Passages';
    $('#s-appelle').textContent = S.esp === 'plusieurs' ? 'Ils s’appellent' : 'Il s’appelle';
    compte($('#b-jours'), r.jours); $('#b-jours-l').textContent = r.jours > 1 ? 'jours' : 'jour';
    if (S.garde === 'nuit') { compte($('#b-pass'), r.nuits || 1); $('#b-pass-l').textContent = (r.nuits > 1 ? 'nuits' : 'nuit') + ' chez vous'; }
    else if (S.garde === 'pension') { compte($('#b-pass'), r.nuits || 1); $('#b-pass-l').textContent = (r.nuits > 1 ? 'nuits' : 'nuit') + ' chez moi'; }
    else { compte($('#b-pass'), r.passages); $('#b-pass-l').textContent = (S.garde === 'promenade' ? 'promenade' : 'passage') + (r.passages > 1 ? 's' : ''); }
    compte($('#b-nouv'), r.jours);
    // saison
    var per = '', d;
    for (var k = 0; k <= r.nuits && !per; k++) { d = plus(S.du, k); per = periode(d); }
    var sz = $('#saison');
    if (per) { var dans = ecart(AUJ, S.du); sz.innerHTML = '<b>Période très demandée :</b> vos dates tombent pendant ' + e(per) + '. ' + (dans <= 21 ? 'Le départ est dans ' + dans + ' jour' + (dans > 1 ? 's' : '') + ' : demandez la rencontre sans attendre.' : 'Mieux vaut demander la rencontre dès maintenant.'); sz.classList.add('on'); }
    else sz.classList.remove('on');
    // les jours
    var pool = (F.jours && F.jours[S.esp === 'plusieurs' ? (ESPECES[0] || 'chien') : S.esp]) || [];
    if (S.choisi >= r.lignes.length) S.choisi = 1;
    if (telCol.parentNode !== $('.deroule-corps')) $('.deroule-corps').appendChild(telCol);
    listeJ.classList.add('neuf');
    listeJ.innerHTML = r.lignes.map(function (l, i) {
      var quand, titre;
      if (l.type === 'avant') { quand = '<b>Avant</b><span>quelques jours avant</span>'; titre = 'La rencontre chez vous'; }
      else if (l.type === 'resume') { quand = '<b>' + l.de.k + ' à ' + l.a.k + '</b><span>' + l.n + ' jours, même rythme</span>'; titre = 'Du ' + dateLongue(l.de.d) + ' au ' + dateLongue(l.a.d); }
      else { quand = '<b>' + l.d.getDate() + '</b><span>' + JOURS[l.d.getDay()] + '<br>' + MOIS[l.d.getMonth()] + '</span>'; titre = 'Jour ' + l.k + (l.type === 'premier' ? ', vous partez' : l.type === 'dernier' ? ', vous rentrez' : ''); }
      var ph = l.type === 'avant' ? (PH['s-rencontre']) : l.type === 'dernier' ? PH['s-retour'] : pool[(l.k * 3 + 1) % Math.max(1, pool.length)];
      return '<li class="jour' + (l.type === 'avant' || l.type === 'resume' ? ' special' : '') + (i === S.choisi ? ' choisi' : '') + '" style="--i:' + i + '"><button type="button" data-ligne="' + i + '" aria-pressed="' + (i === S.choisi) + '">' +
        '<span class="quand-j">' + quand + '</span><span><h3>' + e(titre) + '</h3><ul class="moments">' + l.moments.map(function (m) { return '<li><em>' + e(m[0]) + '</em><span>' + e(m[1]) + '</span></li>'; }).join('') + '</ul><span class="lire">Lire les nouvelles de ce jour</span></span>' +
        '<span class="vign">' + (ph ? cadre(ph, { sizes: '190px', fixe: true }) : '') + '</span></button></li>';
    }).join('');
    requestAnimationFrame(function () { requestAnimationFrame(function () { listeJ.classList.remove('neuf'); }); });
    rendreTel();
    if (lenis) lenis.resize();
    setTimeout(mesurer, 60);
  }
  function rendreTel() {
    if (!dernier) return;
    var l = dernier.lignes[S.choisi] || dernier.lignes[1];
    var titre = l.type === 'avant' ? 'Après la rencontre' : l.type === 'resume' ? 'Un jour comme les autres' : maj(dateLongue(l.d));
    $('#tel-jour').textContent = titre;
    var ms = messages(l.type === 'resume' ? { type: 'milieu', moments: l.moments, k: l.k } : l);
    filMsg.innerHTML = '<span class="jour-msg">' + e(titre) + '</span>' + ms.map(function (m, i) {
      if (m.ph) return '<div class="bulle ph" style="--i:' + i + '">' + cadre(m.ph, { sizes: '220px', fixe: true }) + '<small>' + m.h + '</small></div>';
      return '<div class="bulle' + (m.vous ? ' vous' : '') + '" style="--i:' + i + '">' + e(m.t) + '<small>' + m.h + '</small></div>';
    }).join('');
    filMsg.scrollTop = 0;
    requestAnimationFrame(function () { requestAnimationFrame(function () { $$('.bulle', filMsg).forEach(function (b) { b.classList.add('vu'); }); }); });
    // au téléphone, les nouvelles s'ouvrent sous le jour touché
    var li = $$('.jour', listeJ)[S.choisi];
    if (window.innerWidth <= 980 && li) li.appendChild(telCol); else if (telCol.parentNode !== $('.deroule-corps')) $('.deroule-corps').appendChild(telCol);
  }
  listeJ.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ligne]'); if (!b) return;
    S.choisi = +b.getAttribute('data-ligne');
    $$('.jour', listeJ).forEach(function (li, i) { li.classList.toggle('choisi', i === S.choisi); $('button', li).setAttribute('aria-pressed', String(i === S.choisi)); });
    rendreTel();
    if (lenis) lenis.resize();
    setTimeout(mesurer, 60);
  });
  $('#phrase').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-esp')) { S.esp = b.getAttribute('data-esp'); presse('esp', S.esp); }
    else if (b.hasAttribute('data-garde')) { S.garde = b.getAttribute('data-garde'); presse('garde', S.garde); }
    else if (b.hasAttribute('data-n')) { S.n = +b.getAttribute('data-n'); presse('n', S.n); }
    else if (b.hasAttribute('data-maison')) { var k = b.getAttribute('data-maison'); S.maison[k] = !S.maison[k]; b.setAttribute('aria-pressed', String(!!S.maison[k])); }
    else if (b.hasAttribute('data-duree')) { S.au = plus(S.du, +b.getAttribute('data-duree')); inAu.value = iso(S.au); }
    else return;
    rendreTout();
  });
  function lireDates() {
    var a = deIso(inDu.value), b = deIso(inAu.value);
    if (a) S.du = a;
    if (b) S.au = b;
    if (ecart(S.du, S.au) < 0) { S.au = S.du; inAu.value = iso(S.au); }
    if (ecart(S.du, S.au) > 60) { S.au = plus(S.du, 60); inAu.value = iso(S.au); }
    inAu.min = iso(S.du);
    rendreTout();
  }
  inDu.addEventListener('change', lireDates); inAu.addEventListener('change', lireDates);
  inNom.addEventListener('input', function () { S.nom = inNom.value; $('#v-nom').value = S.nom; rendreTel(); rendreMsg(); });

  /* ---------------- la demande ---------------- */
  var vNom = $('#v-nom');
  vNom.addEventListener('input', function () { S.nom = vNom.value; inNom.value = S.nom; rendreMsg(); });
  ['#v-prenom', '#v-commune', '#v-race', '#v-infos'].forEach(function (s) { $(s).addEventListener('input', rendreMsg); });
  $$('[data-quand]').forEach(function (b) { b.addEventListener('click', function () { var v = b.getAttribute('data-quand'); S.quand[v] = !S.quand[v]; b.setAttribute('aria-pressed', String(!!S.quand[v])); rendreMsg(); }); });
  function texteMessage() {
    var n = S.nom.trim(), race = $('#v-race').value.trim(), pr = $('#v-prenom').value.trim(), co = $('#v-commune').value.trim(), inf = $('#v-infos').value.trim();
    var q = Object.keys(S.quand).filter(function (k) { return S.quand[k]; }).map(function (k) { return k.toLowerCase(); });
    var l = [];
    l.push('Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ',');
    l.push('Je voudrais vous rencontrer pour une garde.');
    l.push('');
    l.push('Animal : ' + (n ? n + ', ' : '') + ESP[S.esp].un + (race ? ' (' + race + ')' : ''));
    l.push('Dates : ' + phraseDates());
    l.push('Garde : ' + gardeTxt());
    var mt = maisonTxt(); if (mt) l.push('La maison : ' + mt.charAt(0).toLowerCase() + mt.slice(1, -1));
    if (q.length) l.push('Pour la rencontre : ' + q.join(', ').replace(/, ([^,]*)$/, ' ou $1'));
    if (inf) { l.push(''); l.push(inf); }
    l.push('');
    l.push((pr ? pr : '') + (pr && co ? ', ' : '') + (co ? 'à ' + co : '') + (pr || co ? '' : 'Merci,'));
    if (pr || co) l.push('Merci !');
    return l.join('\n');
  }
  function rendreMsg() {
    var t = texteMessage();
    $('#msg').textContent = t;
    var sms = $('#env-sms'), mail = $('#env-mail');
    if (sms) sms.href = 'sms:' + chiffres(F.mobile) + '?&body=' + encodeURIComponent(t);
    if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rencontre pour une garde') + '&body=' + encodeURIComponent(t);
    $('#r-animal').textContent = (S.nom.trim() ? S.nom.trim() + ', ' : '') + ESP[S.esp].un;
    $('#r-dates').textContent = maj(phraseDates());
    $('#r-garde').textContent = maj(gardeTxt());
    var dd = $('#d-dates'), dg = $('#d-garde');
    if (dd) dd.textContent = phraseDates(); if (dg) dg.textContent = gardeTxt();
  }
  $('#env-copie').addEventListener('click', function () {
    var t = texteMessage(), fin = function () { $('#copie-ok').textContent = 'Message copié : collez-le dans votre messagerie.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(fin, fin); else fin();
  });
  function rendreTout() { rendreDeroule(); rendreMsg(); }

  /* ---------------- départ ---------------- */
  montrer(pageDe(location.hash) || 'accueil');
  rendreTout();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { mesurer(); });
  window.addEventListener('load', function () { mesurer(); if (lenis) lenis.resize(); });

  /* la vraie hauteur de la ligne du prospect : l'accueil tient pile dans l'écran sous elle (boutons jamais coupés) */
  function hauteurProspect() { var pr = $('.prospect'); if (pr) H.style.setProperty('--pr-h', pr.offsetHeight + 'px'); }
  hauteurProspect();
  window.addEventListener('resize', hauteurProspect);

  /* l'ouverture : un titre de générique sur la première image
     Le nom de l'activité, en très grand au milieu de l'écran, s'allume mot après mot : c'est la jauge (polices et première
     photo réellement attendues). Derrière lui, la première image se devine déjà dans le noir, et une lumière la balaie une
     fois. Puis le grand titre recule et s'efface, l'image s'éclaire en entier, et le vrai titre se pose à sa place avec le
     reste de l'accueil (en disposition b, le cartouche clair monte d'un trait, sans passer par le gris).
     p : chargement, q : transition. ?gel=0.4 fige une image (1.5 : la transition à moitié), pour les captures. */
  function borneO(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return borneO((x - a) / (b - a)); }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(location.search), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
    var tout = Promise.all(o.attendre.map(function (x) { return Promise.resolve(x).catch(function () {}); }));
    tout.then(function () { pret = true; });
    setTimeout(function () { pret = true; }, 2300);
    if (gel) { var g = Math.min(2, +gel[1]); tout.then(function () { requestAnimationFrame(function () { o.rendu(Math.min(g, 1), Math.max(0, g - 1)); }); }); return; }
    (function image(t) {
      var dt = Math.min(64, t - avant); avant = t;
      if (!t1) { p = Math.min(pret ? 1 : 0.88, p + dt / (pret && t - t0 > o.duree ? 240 : o.duree)); if (p >= 1 && t - t0 >= 850) t1 = t; }
      else q = Math.min(1, (t - t1) / o.tr);
      o.rendu(p, q);
      if (q < 1) requestAnimationFrame(image); else o.fin();
    })(t0);
  }
  (function ouverture() {
    if (!H.classList.contains('chargement') || courante !== 'accueil' || !heros) { H.classList.remove('chargement'); return; }
    if (lenis) lenis.stop();
    var titre = $('.heros-texte .t1', heros), mots = $$('.mot', titre), metier = $('.heros-texte .metier', heros);
    var plan = $('.plan.actif', heros), imP = plan && $('img', plan), voile = $('.voile', heros), montage = $('.montage', heros);
    var boite = H.classList.contains('disp-b') ? $('.heros-texte', heros) : null;
    var suite = $$('.heros-texte .devise, .heros-texte .boutons, .heros-texte .gages, .heros-bas .devise, .heros-bas .boutons, .sous-titre, .illu', heros), haut = [tete, $('.prospect')];
    /* le grand titre du générique, posé au-dessus de tout */
    var gt = D.createElement('p'); gt.className = 'ouv-titre'; gt.setAttribute('aria-hidden', 'true');
    gt.innerHTML = F.nom.split(' ').map(function (m) { return '<span>' + e(m) + '</span>'; }).join(' ');
    D.body.appendChild(gt);
    var gmots = $$('span', gt);
    /* la lumière qui balaie l'image */
    var lum = D.createElement('div'); lum.className = 'ouv-lumiere'; lum.setAttribute('aria-hidden', 'true');
    if (montage) montage.appendChild(lum);
    titre.classList.add('vu');
    var tous = mots.concat(suite, haut, [metier, plan, voile, boite]).filter(Boolean);
    tous.forEach(function (x) { x.style.transition = 'none'; });
    ouvrir({
      duree: 1200, tr: 1500,
      attendre: [D.fonts ? D.fonts.ready : 0, imP && imP.decode ? imP.decode() : 0],
      rendu: function (p, q) {
        /* les mots du grand titre s'allument un à un : c'est la jauge ; puis il recule et s'efface */
        var n = gmots.length;
        gmots.forEach(function (m, i) {
          var k = sortie(seg(p, .04 + .86 * i / n, .04 + .86 * (i + 1) / n));
          m.style.opacity = (.1 + .9 * k).toFixed(3);
          m.style.filter = k < 1 ? 'blur(' + (6 * (1 - k)).toFixed(2) + 'px)' : '';
        });
        var r = doux(seg(q, 0, .5));
        gt.style.opacity = (1 - r).toFixed(3);
        gt.style.transform = 'translate(-50%,-50%) scale(' + (1 + .03 * sortie(p) - .12 * r).toFixed(4) + ')';
        if (q > 0) gt.style.filter = 'blur(' + (10 * r).toFixed(1) + 'px)';
        /* l'image se devine dès le début, la lumière la balaie, puis elle s'éclaire en entier */
        var f = doux(seg(q, .05, .7)), dev = .5 * sortie(seg(p, 0, .5));
        if (plan) { plan.style.opacity = (dev + (1 - dev) * f).toFixed(3); plan.style.filter = f < 1 ? 'brightness(' + (.55 + .45 * f).toFixed(3) + ')' : ''; }
        lum.style.backgroundPosition = (115 - 130 * doux(seg(p, .05, 1))).toFixed(1) + '% 0';
        lum.style.opacity = (1 - seg(q, 0, .5)).toFixed(3);
        if (voile) voile.style.opacity = sortie(seg(q, .1, .6)).toFixed(3);
        /* le vrai titre se pose à sa place */
        mots.forEach(function (m, i) {
          var k = sortie(seg(q, .3 + i * .05, .75 + i * .05));
          m.style.opacity = k.toFixed(3);
          m.style.filter = k < 1 ? 'blur(' + (6 * (1 - k)).toFixed(2) + 'px)' : '';
          m.style.transform = 'translate3d(0,' + (.3 * (1 - k)).toFixed(3) + 'em,0)';
        });
        if (metier) metier.style.opacity = (.85 * sortie(seg(q, .25, .7))).toFixed(3);
        /* disposition b : le cartouche clair monte d'un trait */
        if (boite) boite.style.clipPath = 'inset(' + (100 * (1 - doux(seg(q, .15, .6)))).toFixed(2) + '% 0 0 0)';
        suite.forEach(function (x, i) { var k = sortie(seg(q, .45 + i * .06, .9 + i * .02)); x.style.opacity = k.toFixed(3); x.style.transform = 'translate3d(0,' + (18 * (1 - k)).toFixed(1) + 'px,0)'; });
        haut.forEach(function (x) { if (x) x.style.opacity = q > 0 ? sortie(seg(q, .5, 1)).toFixed(3) : 0; });
      },
      fin: function () {
        gt.remove(); lum.remove();
        tous.forEach(function (x) { x.style.opacity = ''; x.style.transform = ''; x.style.filter = ''; x.style.clipPath = ''; });
        requestAnimationFrame(function () { tous.forEach(function (x) { x.style.transition = ''; }); });
        H.classList.remove('chargement');
        if (lenis) lenis.start();
      }
    });
  })();
})();

/* 10/12 (passe qualité) : typographie française partout, même dans les textes écrits plus tard par le script :
   espace insécable devant : ; ! ? » et après «, pour qu'aucun signe ne reste seul en début de ligne. */
(function () {
  var RX = / ([:;!?»])/g, RX2 = /« /g;
  function fix(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (v.indexOf(' ') >= 0) { var w = v.replace(RX, ' $1').replace(RX2, '« '); if (w !== v) n.nodeValue = w; } }
    else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT|PRE)$/.test(n.nodeName)) { for (var c = n.firstChild; c; c = c.nextSibling) fix(c); }
  }
  function go() {
    fix(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
