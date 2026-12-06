/* Fleuristes, DA « La maison » (05/12/2026), archétype sobre et classique.
   La papeterie d'une maison de fleurs : papier ivoire, serif classique, monogramme, filets fins, grandes photos en
   passe-partout. Chaque page s'ouvre comme une carte pliée. La page entière est écrite ici à partir de window.FICHE.
   Toujours animé (on ne lit jamais prefers-reduced-motion) ; ?calme=1 coupe le mouvement ; ?sansbonjour saute l'ouverture. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;'); }
  function heure(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var calme = H.classList.contains('calme');

  /* ---------------- forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z-]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var GRAINE = F.graine || 7;

  /* ---------------- les données de la fiche ---------------- */
  var nom = F.nom || 'Votre boutique', ville = F.ville || '', prenom = F.prenom || '';
  var tel = F.tel || '', telLien = F.telLien ? 'href="tel:' + F.telLien + '"' : '';
  var adr = F.adresse || '', HOR = F.horaires || null;
  var aVille = ville ? (/^[AEIOUYÉÈÂÎ]/i.test(ville) ? 'à ' + ville : 'à ' + ville) : '';
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&]+$/.test(m) && m !== '&') r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

  /* le monogramme : l'initiale de la boutique (ou les deux, pour « Fleurs & Racines ») */
  var MONO = (function () {
    var vides = /^(le|la|les|l|au|aux|chez|sarl|sas|sasu|eurl|de|du|des|d|un|une|the|maison|fleuriste|fleuristes|fleurs?|atelier|artisan|mon|ma|mes)$/i;
    function lettre(mots, strict) {
      for (var i = 0; i < mots.length; i++) {
        var m = mots[i].replace(/^[ldLD][’']/, '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '');
        if (m && (!strict || !vides.test(m))) return m.charAt(0).toUpperCase();
      }
      return '';
    }
    var parts = nom.split(/\s*&\s*|\s+et\s+|\s+and\s+/i).filter(function (x) { return x.trim(); });
    if (parts.length === 2) {
      var a = lettre(parts[0].split(/\s+/), true) || lettre(parts[0].split(/\s+/)), b = lettre(parts[1].split(/\s+/), true) || lettre(parts[1].split(/\s+/));
      if (a && b) return [a, b];
    }
    var w = nom.split(/\s+/);
    return [lettre(w, true) || lettre(w) || 'F'];
  })();
  function mono(cls) {
    return '<span class="mono ' + (cls || '') + '" aria-hidden="true"><span class="mono-f"></span><span class="mono-l">' +
      (MONO.length === 2 ? '<i>' + e(MONO[0]) + '</i><b>&amp;</b><i>' + e(MONO[1]) + '</i>' : '<i>' + e(MONO[0]) + '</i>') + '</span><span class="mono-f"></span></span>';
  }

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, NB = F.nb || {}, PERSO = (F.photos || []).slice();
  function cle(g, i) { return g + '-' + (i < 10 ? '0' : '') + i; }
  function fixe(g, i) { var n = NB[g] || 0; return n ? cle(g, ((i - 1) % n) + 1) : null; }
  var ALT = { maison: 'Une boutique de fleurs', bouquet: 'Un bouquet de fleurs', mains: 'Des mains de fleuriste qui composent un bouquet', mariage: 'Des fleurs de mariage', mariee: 'Un bouquet de mariée blanc', ceremonie: 'Une arche de fleurs blanches', tables: 'Des fleurs blanches sur une table de mariage', boutonniere: 'Une boutonnière', gerbe: 'Une gerbe de fleurs blanches', naissance: 'Un bouquet tendre pour une naissance', 'blanc-saison': 'Des fleurs blanches de saison', adieu: 'Des fleurs blanches', noces: 'Des fleurs de mariage', deuil: 'Des fleurs blanches', plantes: 'Une plante en pot', langage: 'Une fleur', saison: 'Des fleurs de saison', occasion: 'Un bouquet à offrir' };
  function srcDe(k) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    var s = srcDe(k);
    var a = alt || (typeof k === 'object' ? 'Une création de ' + nom : ALT[k.replace(/-\d+$/, '')] || 'Des fleurs');
    return '<img src="' + s + '-800.webp" srcset="' + s + '-800.webp 800w, ' + s + '.webp 1600w" sizes="' + (tailles || '50vw') + '" alt="' + e(a) + '"' + (charge === 'eager' ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function illu(k) { return k && typeof k !== 'object' ? '<figcaption>photo d’illustration</figcaption>' : ''; }
  // un cadre photo : « pp » = passe-partout, « rv » = se dévoile au défilement, « px » = légère parallaxe
  function cadre(k, cls, tailles, alt, charge, sansLegende) {
    if (!k) return '';
    return '<figure class="ph ' + (cls || '') + '"><div class="ph-i"><div class="ph-m">' + img(k, alt, tailles, charge) + '</div></div>' + (sansLegende ? '' : illu(k)) + '</figure>';
  }
  function legende(html, t) { return html ? html.replace(/<\/figure>$/, '<figcaption class="leg-r">' + t + '<small>photo d’illustration</small></figcaption></figure>') : ''; }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(cat, i) { var l = P[cat] || []; return l.length ? l[i % l.length] : null; }

  /* ---------------- la date, les horaires ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11, 0) : new Date(); })();
  var MAINT = (function () {
    var j = AUJ.getDay(), h = AUJ.getHours() + AUJ.getMinutes() / 60;
    if (!/[?&]date=/.test(Q)) try {
      var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
      j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday); h = (+o.hour) + (+o.minute) / 60;
    } catch (x) {}
    return { j: j, h: h };
  })();
  var MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  function plages(j) { return HOR ? (HOR[j] || HOR[String(j)] || null) : null; }
  function texteJour(j) { var p = plages(j); if (!p || !p.length) return 'Fermé'; return p.map(function (x) { return heure(x[0]) + ' à ' + heure(x[1]); }).join(', '); }
  var ETAT = (function () {
    if (!HOR) return null;
    var p = plages(MAINT.j) || [];
    for (var i = 0; i < p.length; i++) if (MAINT.h >= p[i][0] && MAINT.h < p[i][1]) return { oui: true, t: 'Ouvert en ce moment, jusqu’à ' + heure(p[i][1]) };
    for (i = 0; i < p.length; i++) if (MAINT.h < p[i][0]) return { oui: false, t: 'Fermé pour l’instant, ouvre à ' + heure(p[i][0]) };
    for (var k = 1; k <= 7; k++) { var j = (MAINT.j + k) % 7, q = plages(j); if (q && q.length) return { oui: false, t: 'Fermé pour l’instant, ouvre ' + (k === 1 ? 'demain' : JOURS[j].toLowerCase()) + ' à ' + heure(q[0][0]) }; }
    return null;
  })();
  var ANNEE = +(String(F.creation || '').slice(0, 4)) || 0;
  var DEPUIS = !ANNEE ? '' : (AUJ.getFullYear() - ANNEE >= 2 ? 'Depuis ' + ANNEE : 'Ouverte en ' + ANNEE);

  /* ce qui arrive chez un fleuriste en France, mois par mois */
  var MOIS = [
    ['Amaryllis', 'Hellébores', 'Anémones', 'Renoncules', 'Premières tulipes'],
    ['Mimosa', 'Tulipes', 'Anémones', 'Renoncules', 'Jacinthes'],
    ['Tulipes', 'Jonquilles', 'Renoncules', 'Anémones', 'Branches fleuries'],
    ['Tulipes', 'Lilas', 'Renoncules', 'Anémones', 'Muguet en fin de mois'],
    ['Pivoines', 'Muguet', 'Lilas', 'Roses de jardin', 'Alliums'],
    ['Pivoines', 'Roses', 'Hortensias', 'Pois de senteur', 'Campanules'],
    ['Tournesols', 'Hortensias', 'Lavande', 'Dahlias', 'Zinnias'],
    ['Dahlias', 'Tournesols', 'Zinnias', 'Glaïeuls', 'Lisianthus'],
    ['Dahlias', 'Roses d’automne', 'Asters', 'Amarantes', 'Hortensias'],
    ['Dahlias', 'Chrysanthèmes', 'Baies', 'Physalis', 'Feuillages d’automne'],
    ['Chrysanthèmes', 'Amaryllis', 'Hellébores', 'Houx', 'Eucalyptus'],
    ['Amaryllis', 'Roses de Noël', 'Branches de sapin', 'Houx', 'Ilex à baies rouges']
  ];
  var SAISONS = [
    { id: 'printemps', n: 'Le printemps', m: 'de mars à mai', f: ['Tulipes', 'Renoncules', 'Anémones', 'Lilas', 'Muguet', 'Pivoines en mai'], t: 'Des fleurs légères et fraîches, des couleurs tendres : la saison des mariages en blanc et vert.', fm: ['Tulipes blanches', 'Renoncules', 'Anémones', 'Lilas blanc', 'Muguet', 'Pivoines en mai'], ph: [1, 2], pm: [['blanc-saison', 1], ['mariee', 9]] },
    { id: 'ete', n: 'L’été', m: 'de juin à août', f: ['Roses de jardin', 'Pivoines en juin', 'Hortensias', 'Dahlias', 'Pois de senteur', 'Tournesols'], t: 'La saison la plus généreuse : des bouquets pleins, des couleurs franches ou très douces.', fm: ['Pivoines en juin', 'Roses de jardin', 'Hortensias', 'Pois de senteur', 'Gypsophile', 'Lisianthus'], ph: [3, 4], pm: [['blanc-saison', 2], ['blanc-saison', 3]] },
    { id: 'automne', n: 'L’automne', m: 'de septembre à novembre', f: ['Dahlias', 'Roses d’automne', 'Chrysanthèmes', 'Asters', 'Baies', 'Feuillages roux'], t: 'Des tons chauds, des feuillages, des baies : des fleurs qui ont du caractère.', fm: ['Dahlias blancs', 'Roses d’automne', 'Hortensias', 'Asters', 'Eucalyptus', 'Feuillages'], ph: [5, 6], pm: [['blanc-saison', 4], ['blanc-saison', 5]] },
    { id: 'hiver', n: 'L’hiver', m: 'de décembre à février', f: ['Amaryllis', 'Hellébores', 'Anémones', 'Renoncules', 'Mimosa en février', 'Eucalyptus'], t: 'Du blanc, du vert, une touche de rouge : l’hiver se prête aux mariages très élégants.', fm: ['Amaryllis blanches', 'Hellébores', 'Anémones', 'Renoncules', 'Roses blanches', 'Eucalyptus'], ph: [7, 8], pm: [['blanc-saison', 6], ['blanc-saison', 7]] }
  ];
  function phM(s, i) { var x = s.pm && s.pm[i]; return x && (NB[x[0]] || 0) >= x[1] ? cle(x[0], x[1]) : fixe('saison', s.ph[i]); }
  function saisonDe(m) { return m >= 2 && m <= 4 ? 0 : m >= 5 && m <= 7 ? 1 : m >= 8 && m <= 10 ? 2 : 3; }
  var S_ICI = saisonDe(AUJ.getMonth());

  /* les fêtes où l'on offre des fleurs */
  function paques(a) { var b = a % 19, c = Math.floor(a / 100), d = a % 100, f = Math.floor(c / 4), g = c % 4, h = Math.floor((c + 8) / 25), i = Math.floor((c - h + 1) / 3), k = (19 * b + c - f - i + 15) % 30, l = Math.floor(d / 4), m = d % 4, n = (32 + 2 * g + 2 * l - k - m) % 7, o = Math.floor((b + 11 * k + 22 * n) / 451), mo = Math.floor((k + n - 7 * o + 114) / 31), j = ((k + n - 7 * o + 114) % 31) + 1; return new Date(a, mo - 1, j); }
  function dimanche(a, mois, rang) { var d = new Date(a, mois, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (rang - 1)); return d; }
  function dernierDimanche(a, mois) { var d = new Date(a, mois + 1, 0); while (d.getDay() !== 0) d.setDate(d.getDate() - 1); return d; }
  function fetes(a) {
    var meres = dernierDimanche(a, 4), pent = paques(a); pent.setDate(pent.getDate() + 49);
    if (meres.getMonth() === pent.getMonth() && meres.getDate() === pent.getDate()) meres = dimanche(a, 5, 1);
    return [['la Saint-Valentin', new Date(a, 1, 14)], ['la fête des grands-mères', dimanche(a, 2, 1)], ['le 1er mai', new Date(a, 4, 1)], ['la fête des mères', meres], ['la fête des pères', dimanche(a, 5, 3)], ['la Toussaint', new Date(a, 10, 1)], ['Noël', new Date(a, 11, 25)]];
  }
  var jour0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var FETE = fetes(AUJ.getFullYear()).concat(fetes(AUJ.getFullYear() + 1)).filter(function (x) { return x[1] >= jour0; })[0];
  function dans(d) { var n = Math.round((d - jour0) / 864e5); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  function dateLongue(d) { return JOURS[d.getDay()].toLowerCase() + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS_NOMS[d.getMonth()]; }
  function dateDe(v) { if (!v) return null; var p = v.split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }

  /* ---------------- les contenus propres au métier ---------------- */
  var OCC = [
    { id: 'anniversaire', n: 'Un anniversaire', t: 'Un bouquet qui ressemble à la personne : ses couleurs, ses fleurs préférées, un mot sur la carte.', ph: fixe('occasion', 2), ph2: fixe('occasion', 1) },
    { id: 'naissance', n: 'Une naissance', t: 'Des tons tendres et légers, pour la maman et pour la maison : renoncules, roses poudrées, gypsophile.', ph: tire('naissance', 0) || fixe('occasion', 5), ph2: tire('naissance', 1) || fixe('occasion', 3) },
    { id: 'merci', n: 'Un merci', t: 'Pour une hôtesse, une maîtresse, un voisin : un bouquet dit merci mieux qu’un long discours.', ph: fixe('occasion', 6), ph2: fixe('occasion', 9) },
    { id: 'amour', n: 'Je t’aime', t: 'Des roses rouges, bien sûr. Ou ses fleurs à elle, à lui, celles qu’on connaît par cœur.', ph: fixe('langage', 1), ph2: tire('bouquet', 1) },
    { id: 'plaisir', n: 'Pour le plaisir', t: 'Des fleurs de saison pour la table du dimanche, ou simplement pour soi.', ph: fixe('occasion', 8), ph2: fixe('occasion', 4) },
    { id: 'mariage', n: 'Un mariage', t: 'Le bouquet de la mariée, les boutonnières, la cérémonie, les tables : en blanc, ivoire ou poudré, tout se prépare ensemble.', ph: tire('mariee', 0), lien: 'mariages' },
    { id: 'deuil', n: 'Un deuil', t: 'Dire au revoir avec des fleurs blanches, simplement et dignement : gerbes, couronnes, coussins.', ph: tire('deuil', 0), lien: 'deuil' }
  ];
  var LANGAGE = [
    { s: 'Je t’aime', f: 'La rose rouge', ph: 1, t: 'Depuis toujours, la rose rouge dit l’amour, sans détour. Une seule, ou une brassée.' },
    { s: 'M’aimes-tu ?', f: 'La marguerite', ph: 8, t: 'Un peu, beaucoup, passionnément : la fleur qu’on effeuille pour savoir. Fraîche, simple et gaie.' },
    { s: 'Toute ma tendresse', f: 'La tulipe', ph: 10, t: 'Rouge, elle déclare sa flamme ; rose, elle dit une affection tendre. La fleur du printemps.' },
    { s: 'Vous êtes charmante', f: 'La renoncule', ph: 9, t: 'Pétales serrés comme du papier de soie : on dit de la renoncule qu’elle parle de charme.' },
    { s: 'Soyez heureux', f: 'Le muguet', ph: 7, t: 'Le porte-bonheur du 1er mai, qui promet le retour des beaux jours.' },
    { s: 'Tous mes vœux', f: 'La pivoine', ph: 5, t: 'Généreuse et parfumée, la pivoine souhaite le bonheur. Elle n’est là qu’en mai et juin.' },
    { s: 'Je vous admire', f: 'Le tournesol', ph: 4, t: 'Il suit le soleil des yeux : on l’offre pour dire son admiration, ou pour féliciter.' },
    { s: 'J’ai un message', f: 'L’iris', ph: 6, t: 'Il porte le nom de la messagère des dieux : l’iris annonce une bonne nouvelle.' },
    { s: 'Ne m’oubliez pas', f: 'Le myosotis', ph: 3, t: 'Son nom dit tout, en anglais comme en allemand : la petite fleur bleue du souvenir fidèle.' },
    { s: 'Avec respect', f: 'Le lys blanc', ph: 2, t: 'Pureté, respect, élégance : le lys accompagne les grands moments, les plus heureux comme les plus graves.' }
  ];
  var FACONS = [
    ['Le bouquet rond', 'Serré, équilibré, rassurant : le classique qui plaît à tout le monde, pour offrir sans hésiter.'],
    ['Le champêtre', 'Des fleurs de saison en liberté, des herbes, du mouvement : comme cueilli le matin dans un jardin.'],
    ['La composition', 'Dans une coupe, un panier ou une boîte, prête à poser : pas besoin de vase chez la personne.'],
    ['Carte blanche', 'Vous donnez l’occasion, quelques couleurs, votre budget : le fleuriste fait le reste avec les fleurs du jour.']
  ];
  var FLEURIR = [
    ['bouquet', 'Le bouquet de la mariée', 'Rond, tombant, champêtre : il se pense avec la robe.'],
    ['boutonnieres', 'Les boutonnières', 'Pour le marié, les témoins, les pères.'],
    ['cortege', 'Le cortège', 'Petits bouquets, couronnes de fleurs pour les enfants.'],
    ['ceremonie', 'La cérémonie', 'L’église, la mairie, la cérémonie laïque, l’arche.'],
    ['tables', 'Les tables', 'Centres de table, table d’honneur, le buffet.'],
    ['voiture', 'La voiture', 'Une composition discrète sur le capot ou les poignées.'],
    ['cheveux', 'La coiffure', 'Une couronne, un peigne fleuri, quelques fleurs piquées.'],
    ['petales', 'La sortie', 'Des pétales à lancer, des cônes pour les invités.']
  ];
  var DEUIL = [
    ['Le dessus de cercueil', 'Une composition longue, posée sur le cercueil, offerte en général par la famille proche.'],
    ['La gerbe', 'Des fleurs longues liées ensemble, posées sur le cercueil ou à ses pieds.'],
    ['La couronne', 'Ronde, sans fin, comme le souvenir : on l’offre souvent à plusieurs, collègues ou amis.'],
    ['Le coussin, le cœur', 'Une composition plate et dense, qui peut porter un ruban.'],
    ['Le bouquet, la plante', 'Pour la famille, à la maison : un geste qui dure après la cérémonie.'],
    ['Les fleurs de la tombe', 'À la Toussaint, à un anniversaire : une composition ou une plante pour le cimetière.']
  ];
  var RUBANS = ['À notre maman', 'À notre papa', 'À notre ami', 'À notre collègue', 'Tes petits-enfants', 'Souvenir affectueux', 'Regrets'];
  var COULEURS_RUBAN = [['blanc', 'Blanc'], ['ivoire', 'Ivoire'], ['violet', 'Violet'], ['gris', 'Gris perle']];

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', nom: 'La maison' },
    { id: 'bouquets', nom: 'Bouquets' },
    { id: 'mariages', nom: 'Mariages' },
    { id: 'deuil', nom: 'Deuil' },
    { id: 'boutique', nom: 'La boutique' },
    { id: 'commander', nom: 'Commander' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function nomPage(id) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i].id === id) return PAGES[i].nom; return ''; }

  // un titre de section : chaque ligne monte depuis son filet (mots jamais coupés)
  function titre(tag, lignes, cls) {
    return '<' + tag + ' class="lt ' + (cls || '') + '">' + lignes.map(function (l, i) { return '<span class="lt-l" style="--d:' + (i * .12) + 's"><span>' + fr(l) + '</span></span>'; }).join('') + '</' + tag + '>';
  }
  function etiquette(t, cls) { return '<p class="etq ' + (cls || '') + '"><span class="fil"></span><span>' + t + '</span><span class="fil"></span></p>'; }
  function boutons(cmd, extra) {
    return '<div class="bts">' + (cmd !== false ? '<a class="bt plein" href="#commander">' + (cmd || 'Commander un bouquet') + '</a>' : '') +
      (tel ? '<a class="bt" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + (extra || '') + '</div>';
  }

  var CONTENUS = {};
  var heroPh = [sienne() || tire('maison', 0), DISPO === 'a' ? (sienne() || tire('bouquet', 0)) : tire('bouquet', 0)];
  var sousTitre = 'Bouquets, mariages, deuil, plantes. Des fleurs pour les grands et les petits jours' + (ville ? ', ' + e(aVille) : '') + '.';
  var faits = [DEPUIS, adr ? e(adr) : '', ETAT ? '<span class="pt ' + (ETAT.oui ? 'ouv' : '') + '"></span>' + ETAT.t : ''].filter(Boolean);

  /* ----- accueil ----- */
  (function () {
    var tete = '<div class="h-txt">' + mono('h-mono') + etiquette('Fleuriste ' + e(aVille).replace(/(\S*-\S*)/g, '<span class="nw">$1</span>'), 'h-etq') +
      '<h1 class="nom-h"><span class="vh">' + e(nom) + '</span><span class="nom-l" aria-hidden="true"></span></h1>' +
      '<p class="h-sous">' + fr(sousTitre) + '</p>' + boutons() + '</div>';
    var hero;
    if (DISPO === 'a') {
      hero = '<section class="hero hero-a">' + cadre(heroPh[0], 'pp h-ph g', '(max-width: 900px) 50vw, 28vw', null, 'eager') + tete +
        cadre(heroPh[1], 'pp h-ph d', '(max-width: 900px) 50vw, 28vw', null, 'eager') +
        (faits.length ? '<p class="h-faits">' + faits.join('<span class="sep"></span>') + '</p>' : '') + '</section>';
    } else if (DISPO === 'b') {
      hero = '<section class="hero hero-b">' + tete + cadre(heroPh[0], 'pp h-ph large', '100vw', null, 'eager') +
        (faits.length ? '<p class="h-faits">' + faits.join('<span class="sep"></span>') + '</p>' : '') + '</section>';
    } else {
      hero = '<section class="hero hero-c">' + cadre(heroPh[0], 'h-ph moitie', '(max-width: 900px) 100vw, 50vw', null, 'eager') +
        '<div class="h-droite">' + tete +
        '<div class="carte-h" aria-hidden="true"><div class="carte-h-i">' + mono('petit') + '<p>Un mot sur la carte ?</p><p class="it">Dites-le, nous l’écrivons pour vous.</p></div></div>' +
        (faits.length ? '<p class="h-faits">' + faits.join('<span class="sep"></span>') + '</p>' : '') + '</div></section>';
    }

    var desc = F.description ? '<blockquote class="cit ap"><p>«&nbsp;' + fr(e(F.description)) + '&nbsp;»</p>' + (prenom ? '<cite>' + e(prenom) + '</cite>' : '') + '</blockquote>' : '';
    var phM = [sienne() || tire('maison', 2), sienne() || tire('mains', 0)];
    var maison = '<section class="bloc maison"><div class="l g-maison">' +
      '<div class="m-txt">' + etiquette('La maison') + titre('h2', ['Une boutique de fleurs', ville ? aVille + '.' : 'près de chez vous.']) +
      (desc || '<p class="p ap">Ici, on choisit ses fleurs une à une, ou l’on se laisse conseiller. Les bouquets sont composés à la demande, pour offrir ou pour soi, et les grands jours se préparent ensemble&nbsp;: mariages, baptêmes, deuils.</p>') +
      '<dl class="faits ap">' +
      '<div><dt>La maison</dt><dd>' + (DEPUIS || ici('Votre date d’ouverture')) + '</dd></div>' +
      '<div><dt>L’adresse</dt><dd>' + (adr ? e(adr) : ici('Votre adresse')) + (ville ? '<br>' + e(F.cp ? F.cp + ' ' : '') + e(ville) : '') + '</dd></div>' +
      '<div><dt>Aujourd’hui</dt><dd>' + (HOR ? texteJour(MAINT.j) : ici('Vos horaires')) + '</dd></div></dl></div>' +
      '<div class="m-ph">' + cadre(phM[0], 'rv px grand', '(max-width: 900px) 100vw, 40vw') + cadre(phM[1], 'pp rv petit', '(max-width: 900px) 60vw, 18vw') + '</div>' +
      '</div></section>';

    var occ = '<section class="bloc occ" id="occasions"><div class="l">' +
      '<div class="tete-s">' + etiquette('Pour chaque occasion') + titre('h2', ['À chaque moment, ses fleurs']) + '</div>' +
      '<div class="occ-g"><ol class="occ-l" id="occL">' + OCC.map(function (o, i) {
        var lien = o.lien ? '#' + o.lien : '#commander';
        return '<li class="ap" style="--d:' + (i * .06) + 's"><button type="button" class="occ-b' + (i === 0 ? ' on' : '') + '" data-i="' + i + '" aria-expanded="' + (i === 0) + '"><span class="occ-n">' + fr(o.n) + '</span><span class="occ-v">' + cadre(o.ph, '', '90px', null, null, true) + '</span></button>' +
          '<div class="occ-d"><p>' + fr(o.t) + '</p><a class="lien" href="' + lien + '" data-occ="' + o.id + '">' + (o.lien ? 'Voir la page ' + nomPage(o.lien) : 'Commander pour ' + (o.id === 'amour' || o.id === 'plaisir' ? 'cette occasion' : o.n.toLowerCase())) + '</a></div></li>';
      }).join('') + '</ol>' +
      '<div class="occ-ph" aria-hidden="true"><div class="occ-cadre pp">' + OCC.map(function (o, i) { return '<div class="occ-im' + (i === 0 ? ' on' : '') + '">' + img(o.ph, '', '(max-width: 900px) 1px, 34vw') + '</div>'; }).join('') + '</div><p class="leg">photo d’illustration</p></div>' +
      '</div></div></section>';

    var S = SAISONS[S_ICI];
    var saison = '<section class="bloc saison"><div class="l g-saison">' +
      '<div class="s-txt">' + etiquette('En ce moment') + '<h2 class="mois lt"><span class="lt-l"><span>' + cap(MOIS_NOMS[AUJ.getMonth()]) + '</span></span></h2>' +
      '<ul class="fleurs-mois">' + MOIS[AUJ.getMonth()].map(function (x, i) { return '<li class="ap" style="--d:' + (i * .07) + 's">' + e(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="p ap">' + fr(S.t) + ' Ce qui arrive à la boutique change chaque semaine, selon les arrivages.</p>' +
      (FETE ? '<p class="fete ap"><span>Prochaine fête à fleurs</span>' + cap(FETE[0]) + ', ' + dateLongue(FETE[1]) + ', <em>' + dans(FETE[1]) + '</em>.</p>' : '') + '</div>' +
      '<div class="s-ph">' + cadre(fixe('saison', S.ph[0]), 'pp rv', '(max-width: 900px) 70vw, 26vw') + cadre(fixe('saison', S.ph[1]), 'rv dec', '(max-width: 900px) 50vw, 18vw') + '</div>' +
      '</div></section>';

    var creations = PERSO.length - persoPris >= 3 ? PERSO.slice(persoPris) : PERSO.slice();
    var crea = creations.length ? '<section class="bloc crea"><div class="l"><div class="tete-s">' + etiquette('Vos créations') + titre('h2', [prenom ? 'Les bouquets de ' + prenom : 'Les bouquets de la maison']) + '</div>' +
      '<div class="galerie n' + Math.min(creations.length, 4) + '">' + creations.slice(0, 8).map(function (p, i) { return cadre(p, 'pp rv', '(max-width: 900px) 50vw, 24vw', 'Une création de ' + nom); }).join('') + '</div></div></section>' : '';

    var avis = '<section class="bloc avis"><div class="l"><div class="avis-c ap">' + etiquette('Ce qu’en disent les clients') +
      '<p class="avis-g">«&nbsp;' + ici('Ici, les mots de vos clients') + '&nbsp;»</p><p class="p">Vos avis Google, recopiés tels quels, avec le prénom de leur auteur. Rien n’est inventé.</p></div></div></section>';

    CONTENUS.accueil = hero + maison + occ + saison + crea + avis + visite('accueil');
  })();

  // le bloc « passer à la boutique » qui clôt plusieurs pages
  function visite(ou) {
    return '<section class="bloc visite"><div class="l"><div class="vis-c">' + mono('petit') + etiquette(ou === 'commander' ? 'La boutique' : 'Passer commande') +
      titre('h2', ou === 'deuil' ? ['Nous sommes là', 'pour vous aider.'] : ou === 'commander' ? ['Une question ?', 'Parlons-en de vive voix.'] : ['Un bouquet pour demain ?', 'Dites-le-nous.']) +
      '<p class="p ap">Par téléphone, par SMS ou à la boutique' + (adr ? ', ' + e(adr) : '') + (ville ? ', ' + e(ville) : '') + '. ' + (ETAT ? ETAT.t + '.' : '') + '</p>' +
      boutons(ou === 'commander' ? false : null) + '</div></div></section>';
  }

  /* ----- bouquets ----- */
  (function () {
    var b = [sienne() || tire('bouquet', 2), sienne() || tire('bouquet', 3), sienne() || tire('bouquet', 4)];
    var tete = '<section class="tete-p"><div class="l">' + etiquette('Bouquets') + titre('h1', ['Pour offrir,', 'ou pour soi']) +
      '<p class="chapo ap">Des fleurs fraîches, composées à la demande. Dites l’occasion et les couleurs, le fleuriste s’occupe du reste.</p>' +
      '<div class="trio">' + b.map(function (k, i) { return cadre(k, 'pp rv' + (i === 1 ? ' haut px' : ''), '(max-width: 900px) 50vw, 26vw'); }).join('') + '</div></div></section>';
    var lang = '<section class="bloc langage"><div class="l">' +
      '<div class="tete-s">' + etiquette('Le langage des fleurs') + titre('h2', ['Que voulez-vous dire ?']) + '<p class="chapo ap">Choisissez une phrase : voici la fleur qui, selon la tradition, la dit pour vous.</p></div>' +
      '<div class="lg-g"><ul class="lg-l" id="lgL" role="list">' + LANGAGE.map(function (x, i) { return '<li><button type="button" class="lg-b' + (i === 0 ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '">«&nbsp;' + fr(x.s) + '&nbsp;»</button></li>'; }).join('') + '</ul>' +
      '<div class="lg-v" aria-live="polite"><div class="lg-cadre pp">' + LANGAGE.map(function (x, i) { return '<div class="lg-im' + (i === 0 ? ' on' : '') + '">' + img(fixe('langage', x.ph), x.f, '(max-width: 900px) 80vw, 30vw') + '</div>'; }).join('') + '</div>' +
      '<div class="lg-t"><p class="lg-f" id="lgF">' + LANGAGE[0].f + '</p><p class="p" id="lgT">' + fr(LANGAGE[0].t) + '</p><a class="bt plein" href="#commander" id="lgC">Composer un bouquet dans ce sens</a></div></div></div>' +
      '<p class="note ap">Le langage des fleurs est une tradition, pas une règle&nbsp;: on peut aussi offrir, tout simplement, les fleurs qu’on aime.</p></div></section>';
    var faconsPh = [sienne() || tire('bouquet', 5), tire('mains', 1), tire('bouquet', 6), tire('mains', 2)];
    var facons = '<section class="bloc facons"><div class="l"><div class="tete-s">' + etiquette('Les façons de faire') + titre('h2', ['Quatre écritures,', 'mille bouquets']) + '</div>' +
      FACONS.map(function (x, i) { return '<div class="fac' + (i % 2 ? ' inv' : '') + '">' + cadre(faconsPh[i], 'rv' + (i % 2 ? '' : ' pp'), '(max-width: 900px) 100vw, 34vw') + '<div class="fac-t ap"><h3>' + fr(x[0]) + '</h3><p class="p">' + fr(x[1]) + '</p></div></div>'; }).join('') +
      '</div></section>';
    var dure = '<section class="bloc dure"><div class="l"><div class="dure-c">' + etiquette('Pour qu’il dure') +
      '<p class="dure-p ap">À la maison, <em>recoupez les tiges en biais</em> de deux centimètres, dans un vase bien propre. <em>Changez l’eau tous les deux jours</em> et retirez les feuilles qui trempent. Et gardez le bouquet <em>loin du soleil, des radiateurs et de la corbeille de fruits</em>&nbsp;: les fruits qui mûrissent font faner les fleurs.</p></div></div></section>';
    CONTENUS.bouquets = tete + lang + facons + dure + visite('bouquets');
  })();

  /* ----- mariages ----- */
  (function () {
    var m0 = sienne() || tire('mariee', 1);
    var tete = '<section class="tete-p tete-mar"><div class="l"><div class="mar-g">' + cadre(m0, 'pp rv px', '(max-width: 900px) 100vw, 44vw', null, null) +
      '<div class="mar-t">' + etiquette('Mariages') + titre('h1', ['Le plus beau', 'des bouquets']) +
      '<p class="chapo ap">Le bouquet, les boutonnières, la mairie, l’église, les tables&nbsp;: les fleurs d’un mariage se pensent ensemble, à vos couleurs et à votre saison.</p>' +
      '<a class="bt plein ap" href="#faire-part">Préparer notre demande</a></div></div></div></section>';
    var fp = '<section class="bloc fleurir" id="faire-part"><div class="l"><div class="tete-s">' + etiquette('Ce que l’on fleurit') + titre('h2', ['Cochez, le faire-part', 's’écrit tout seul']) + '</div>' +
      '<div class="fl-g"><div class="fl-choix"><ul class="coches" id="mCoches">' + FLEURIR.map(function (x, i) {
        return '<li class="ap" style="--d:' + (i * .05) + 's"><button type="button" class="coche" data-v="' + x[0] + '" aria-pressed="' + (i < 2) + '"><span class="case" aria-hidden="true"></span><span><b>' + fr(x[1]) + '</b><small>' + fr(x[2]) + '</small></span></button></li>';
      }).join('') + '</ul>' +
      '<div class="champs"><label><span>Vos prénoms</span><input id="mNoms" type="text" autocomplete="off" placeholder="Claire et Julien"></label>' +
      '<label><span>La date</span><input id="mDate" type="date"></label>' +
      '<label><span>Le lieu</span><input id="mLieu" type="text" autocomplete="off" placeholder="La mairie, le domaine..."></label>' +
      '<label><span>Les invités, à peu près</span><input id="mInv" type="text" inputmode="numeric" autocomplete="off" placeholder="Nombre"></label></div></div>' +
      '<div class="fl-fp"><div class="fp" id="fp"><div class="fp-i">' + mono('petit') + '<p class="fp-a">Le mariage de</p><p class="fp-n" id="fpN">' + ici('vos prénoms') + '</p><p class="fp-d" id="fpD">' + ici('votre date') + '</p><p class="fp-l" id="fpL"></p><span class="fp-fil"></span><p class="fp-a">Des fleurs pour</p><p class="fp-c" id="fpC"></p></div></div>' +
      '<div class="bts" id="mBts"></div></div></div></div></section>';
    var sa = '<section class="bloc saisons-m"><div class="l"><div class="tete-s">' + etiquette('La saison de votre mariage') + titre('h2', ['Chaque saison', 'a ses fleurs']) + '</div>' +
      '<div class="onglets" role="tablist" id="sOng">' + SAISONS.map(function (s, i) { return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + e(s.n) + '</button>'; }).join('') + '</div>' +
      '<div class="sm-g">' + SAISONS.map(function (s, i) {
        return '<div class="sm' + (i === 0 ? ' on' : '') + '" data-i="' + i + '">' + cadre(phM(s, 0), 'pp', '(max-width: 900px) 60vw, 24vw') + cadre(phM(s, 1), '', '(max-width: 900px) 40vw, 16vw') +
          '<div class="sm-t"><p class="sm-m">' + e(cap(s.m)) + '</p><ul>' + (s.fm || s.f).map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul><p class="p">' + fr(s.t) + '</p></div></div>';
      }).join('') + '</div></div></section>';
    var g = [[tire('boutonniere', 0), 'La boutonnière'], [tire('mariee', 2), 'Le bouquet de la mariée'], [tire('ceremonie', 0), 'La cérémonie'], [tire('tables', 0), 'Les tables']].filter(function (x) { return x[0]; });
    var comment = '<section class="bloc comment"><div class="l"><div class="cm-g"><div class="cm-t">' + etiquette('Comment on s’y prend') + titre('h2', ['Un rendez-vous,', 'puis le grand jour']) +
      '<p class="p ap">On commence par se rencontrer, de préférence plusieurs mois avant&nbsp;: vous parlez de vous, du lieu, de vos couleurs, de la robe. Le fleuriste vous propose ensuite des fleurs et une façon de faire, par écrit, pour que tout soit clair. Le jour venu, les fleurs sont prêtes à l’heure, là où il faut.</p></div>' +
      '<div class="cm-ph cm-4">' + g.map(function (x, i) { return legende(cadre(x[0], 'rv' + (i === 1 ? ' pp' : ''), '(max-width: 900px) 45vw, 14vw', null, null, true), x[1]); }).join('') + '</div></div></div></section>';
    CONTENUS.mariages = tete + fp + sa + comment + visite('mariages');
  })();

  /* ----- deuil ----- */
  (function () {
    var d0 = tire('deuil', 1), d1 = tire('gerbe', 0) || tire('deuil', 2);
    var tete = '<section class="tete-p tete-deuil"><div class="l"><div class="dl-g"><div class="dl-t">' + etiquette('Deuil') + titre('h1', ['Accompagner', 'un dernier hommage']) +
      '<p class="chapo ap">Quand on perd quelqu’un, on n’a ni le temps ni le cœur de chercher. Appelez, ou écrivez simplement&nbsp;: on s’occupe des fleurs avec soin et discrétion, et on les fait porter là où il faut.</p>' +
      (tel ? '<a class="tel-g ap" ' + telLien + '><small>Le plus simple, appeler</small>' + e(tel) + '</a>' : '') + '</div>' +
      cadre(d0, 'pp rv', '(max-width: 900px) 100vw, 36vw') + '</div></div></section>';
    var compo = '<section class="bloc compos"><div class="l"><div class="cp-g"><div><div class="tete-s gauche">' + etiquette('Ce que l’on peut envoyer') + titre('h2', ['Les compositions']) + '</div>' +
      '<dl class="liste-d">' + DEUIL.map(function (x, i) { return '<div class="ap" style="--d:' + (i * .05) + 's"><dt>' + fr(x[0]) + '</dt><dd>' + fr(x[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
      cadre(d1, 'rv cp-ph', '(max-width: 900px) 80vw, 30vw') + '</div></div></section>';
    var ruban = '<section class="bloc ruban-s" id="ruban"><div class="l"><div class="tete-s">' + etiquette('L’inscription du ruban') + titre('h2', ['Les mots du ruban']) +
      '<p class="chapo ap">Sur une couronne ou une gerbe, un ruban porte quelques mots. Écrivez-les&nbsp;: vous les voyez tels qu’ils seront.</p></div>' +
      '<div class="ruban-v" aria-hidden="true"><div class="ruban" id="ruban-r" data-c="blanc"><span class="ruban-x" id="rubanX">À notre ami</span></div></div>' +
      '<div class="rb-g"><div class="rb-c"><label class="grand"><span>L’inscription</span><input id="rTxt" type="text" maxlength="48" autocomplete="off" value="À notre ami"></label>' +
      '<div class="puces" id="rSug">' + RUBANS.map(function (x) { return '<button type="button" data-v="' + e(x) + '">' + e(x) + '</button>'; }).join('') + '</div>' +
      '<p class="q">La couleur du ruban</p><div class="puces" id="rCoul">' + COULEURS_RUBAN.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === 0) + '"><span class="pastille r-' + x[0] + '"></span>' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="rb-c"><label><span>Pour les obsèques de</span><input id="rPour" type="text" autocomplete="off" placeholder="Le nom de la personne"></label>' +
      '<label><span>Le jour de la cérémonie</span><input id="rDate" type="date"></label>' +
      '<label><span>Le lieu</span><input id="rLieu" type="text" autocomplete="off" placeholder="Église, funérarium, cimetière..."></label>' +
      '<p class="q">La composition</p><div class="puces" id="rCompo">' + ['Une couronne', 'Une gerbe', 'Un dessus de cercueil', 'Un coussin', 'Un bouquet', 'Je ne sais pas encore'].map(function (x, i) { return '<button type="button" data-v="' + e(x) + '" aria-pressed="' + (i === 0) + '">' + e(x) + '</button>'; }).join('') + '</div>' +
      '<label><span>De la part de</span><input id="rDe" type="text" autocomplete="off" placeholder="Vos noms"></label></div></div>' +
      '<div class="message ap"><p class="q">Votre message, prêt à partir</p><p class="msg" id="rMsg"></p><div class="bts" id="rBts"></div></div></div></section>';
    var blancs = [['Les lys', 'Lilium'], ['Les roses blanches', 'Rosa'], ['Les chrysanthèmes blancs', 'Chrysanthemum'], ['Les orchidées', 'Phalaenopsis'], ['Le feuillage', 'Eucalyptus, ruscus']];
    var sv = [[tire('gerbe', 1), 'Une gerbe de fleurs blanches'], [tire('deuil', 2), 'Des fleurs blanches, pour la famille'], [tire('deuil', 0), 'Pour la maison, après la cérémonie']].filter(function (x) { return x[0]; });
    var souvenir = '<section class="bloc comment souvenir"><div class="l"><div class="cm-g"><div class="cm-t">' + etiquette('Les fleurs du souvenir') + titre('h2', ['Des fleurs blanches,', 'le plus souvent']) +
      '<p class="p ap">Le blanc, le crème, un vert tendre&nbsp;: ce sont les couleurs que l’on choisit le plus pour dire au revoir. Les fleurs préférées de la personne ont aussi toute leur place&nbsp;: dites-le simplement.</p>' +
      '<ul class="blancs ap">' + blancs.map(function (x) { return '<li><b>' + e(x[0]) + '</b><i>' + e(x[1]) + '</i></li>'; }).join('') + '</ul></div>' +
      '<div class="cm-ph">' + sv.map(function (x, i) { return legende(cadre(x[0], 'rv' + (i === 1 ? ' pp' : ''), '(max-width: 900px) 33vw, 16vw', null, null, true), x[1]); }).join('') + '</div></div></div></section>';
    CONTENUS.deuil = tete + compo + souvenir + ruban + visite('deuil');
  })();

  /* ----- la boutique ----- */
  (function () {
    var itin = adr ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(nom + ', ' + adr + ', ' + (F.cp || '') + ' ' + ville) : '';
    var tete = '<section class="tete-p tete-bout"><div class="l">' + etiquette('La boutique') +
      '<h1 class="adr-g lt"><span class="lt-l"><span>' + (adr ? fr(e(adr)) : ici('Votre adresse')) + '</span></span>' + (ville ? '<span class="lt-l" style="--d:.12s"><span><em>' + e(F.cp ? F.cp + ' ' : '') + e(ville) + '</em></span></span>' : '') + '</h1>' +
      (ETAT ? '<p class="etat ap"><span class="pt ' + (ETAT.oui ? 'ouv' : '') + '"></span>' + ETAT.t + '</p>' : '') +
      '<div class="bts centre ap">' + (itin ? '<a class="bt plein" href="' + itin + '" target="_blank" rel="noopener">L’itinéraire</a>' : '') + (tel ? '<a class="bt" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + '</div></div></section>';
    var bp = [tire('maison', 3), sienne() || tire('maison', 4)];
    var hor = '<section class="bloc horaires-s"><div class="l"><div class="hs-g">' + cadre(bp[0], 'pp rv px', '(max-width: 900px) 100vw, 36vw') +
      '<div class="hs-t"><div class="tete-s gauche">' + etiquette('Les horaires') + titre('h2', ['Quand passer']) + '</div>' +
      (HOR ? '<table class="hor ap"><tbody>' + ORDRE.map(function (j) { return '<tr' + (j === MAINT.j ? ' class="auj"' : '') + '><th>' + JOURS[j] + '</th><td>' + texteJour(j) + '</td></tr>'; }).join('') + '</tbody></table><p class="note">Horaires relevés sur OpenStreetMap, à confirmer ensemble.</p>'
        : '<table class="hor vide ap"><tbody>' + ORDRE.map(function (j) { return '<tr><th>' + JOURS[j] + '</th><td>' + ici('vos horaires') + '</td></tr>'; }).join('') + '</tbody></table>') +
      '</div></div></div></section>';
    var liv = '<section class="bloc livraison"><div class="l"><div class="lv-g"><div><div class="tete-s gauche">' + etiquette('La livraison') + titre('h2', ['Porté jusqu’à la porte']) + '</div>' +
      '<p class="p ap">Un bouquet peut être livré chez la personne, au bureau, à la salle ou au lieu d’une cérémonie. Dites l’adresse et l’heure qui conviennent&nbsp;; les conditions se voient ensemble.</p>' +
      (F.communes && F.communes.length ? '<ul class="communes ap">' + (ville ? '<li>' + e(ville) + '</li>' : '') + F.communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p class="p ap">' + ici('Ici, les communes où vous livrez') + '</p>') + '</div>' +
      '<div><div class="tete-s gauche">' + etiquette('À la boutique aussi') + titre('h2', ['Des plantes', 'et des attentions']) + '</div>' +
      '<ul class="mots ap">' + ['Plantes vertes', 'Orchidées', 'Plantes fleuries', 'Fleurs séchées', 'Cache-pots', 'Petites cartes'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="pl-ph">' + cadre(tire('plantes', 0), 'rv', '(max-width: 900px) 45vw, 16vw') + cadre(tire('plantes', 1), 'pp rv', '(max-width: 900px) 45vw, 16vw') + '</div></div></div></div></section>';
    var reseaux = [];
    if (tel) reseaux.push('<a ' + telLien + '><small>Téléphone</small>' + e(tel) + '</a>');
    if (F.mail) reseaux.push('<a href="mailto:' + e(F.mail) + '"><small>Courriel</small>' + e(F.mail) + '</a>');
    if (F.facebook) reseaux.push('<a href="' + e(F.facebook) + '" target="_blank" rel="noopener"><small>Facebook</small>La page de la boutique</a>');
    if (F.instagram) reseaux.push('<a href="' + e(F.instagram) + '" target="_blank" rel="noopener"><small>Instagram</small>Les photos du moment</a>');
    var contact = reseaux.length ? '<section class="bloc contact-s"><div class="l"><div class="tete-s">' + etiquette('Nous joindre') + '</div><div class="contacts ap">' + reseaux.join('') + '</div></div></section>' : '';
    CONTENUS.boutique = tete + hor + liv + contact;
  })();

  /* ----- commander ----- */
  var C_OCC = [['anniversaire', 'Un anniversaire'], ['naissance', 'Une naissance'], ['merci', 'Un merci'], ['amour', 'Je t’aime'], ['retablissement', 'Un prompt rétablissement'], ['fete', 'Une fête'], ['plaisir', 'Pour le plaisir'], ['autre', 'Autre chose']];
  var C_STYLE = [['rond', 'Un bouquet rond'], ['champetre', 'Un champêtre'], ['compo', 'Une composition'], ['blanche', 'Carte blanche']];
  var C_TONS = [['blancs', 'Blancs et verts', '#efece2', '#8d9a7c'], ['tendres', 'Tendres', '#efc9c3', '#f3d9c4'], ['vifs', 'Vifs', '#c8372d', '#e8a33a'], ['saison', 'De saison', '#b98b4e', '#7d8a5a'], ['libre', 'Au choix du fleuriste', '#d9d2c3', '#d9d2c3']];
  var C_TAILLE = [['petit', 'Petit'], ['moyen', 'Moyen'], ['genereux', 'Généreux']];
  /* ce que l'occasion propose : les tons, les fleurs, le mot d'exemple */
  var C_GUIDE = {
    anniversaire: ['tendres', 'ses fleurs préférées, ou celles du moment', 'Joyeux anniversaire, ma chérie !'],
    naissance: ['tendres', 'renoncules, roses poudrées, gypsophile, pois de senteur', 'Bienvenue, petite Jeanne !'],
    merci: ['saison', 'un bouquet de saison, champêtre ou rond', 'Merci pour tout !'],
    amour: ['vifs', 'roses rouges, pivoines, renoncules', 'Je t’aime.'],
    retablissement: ['tendres', 'tulipes, renoncules, des couleurs douces et gaies', 'Prends bien soin de toi.'],
    fete: ['tendres', 'pivoines et roses de jardin pour les mères, muguet le 1er mai, amaryllis à Noël', 'Bonne fête, maman !'],
    plaisir: ['saison', 'les fleurs du moment : ' + MOIS[AUJ.getMonth()].slice(0, 3).join(', ').toLowerCase(), 'Un petit mot, si vous voulez.'],
    autre: ['libre', '', 'Quelques mots, écrits à la main.']
  };
  (function () {
    function puces(id, l, sel, extra) { return '<div class="puces" id="' + id + '">' + l.map(function (x) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (x[0] === sel) + '">' + (extra ? extra(x) : '') + fr(x[1]) + '</button>'; }).join('') + '</div>'; }
    var tete = '<section class="tete-p tete-cmd"><div class="l">' + etiquette('Commander') + titre('h1', ['La carte', 'qui accompagne']) +
      '<p class="chapo ap">Dites l’occasion, le style, le jour et le mot à écrire&nbsp;: votre demande se compose ici, puis part par SMS ou par mail depuis votre téléphone. ' + e(nom) + ' vous répond avec le prix et confirme.</p></div></section>';
    var cmp = '<section class="bloc compo"><div class="l"><div class="cmd-g">' +
      '<div class="cmd-v"><div class="cmd-coll"><div class="enveloppe" aria-hidden="true"><div class="env-d"></div><div class="carte" id="carte"><div class="carte-i">' + mono('petit') +
      '<p class="c-pour" id="cPourV">' + ici('Pour qui ?') + '</p><p class="c-mot" id="cMotV">Votre mot, écrit à la main sur la carte.</p><p class="c-de" id="cDeV"></p></div></div><div class="env-f"></div></div>' +
      '<p class="recap" id="recap"></p></div></div>' +
      '<div class="cmd-f">' +
      '<div class="q-b"><p class="q">L’occasion</p>' + puces('cOcc', C_OCC, 'anniversaire') + '<p class="idee" id="cIdee"></p><p class="petit">Un mariage ou un deuil&nbsp;? Voyez les pages <a href="#mariages">Mariages</a> (bouquet de mariée, boutonnières, tables) et <a href="#deuil">Deuil</a> (gerbes, couronnes, coussins de fleurs blanches).</p></div>' +
      '<div class="q-b"><p class="q">Le style</p>' + puces('cStyle', C_STYLE, 'rond') + '</div>' +
      '<div class="q-b"><p class="q">Les tons</p>' + puces('cTons', C_TONS, 'tendres', function (x) { return '<span class="pastille" style="background:linear-gradient(135deg,' + x[2] + ' 50%,' + x[3] + ' 50%)"></span>'; }) + '</div>' +
      '<div class="q-b"><p class="q">La taille</p>' + puces('cTaille', C_TAILLE, 'moyen') + '<label class="lig"><span>Votre budget, si vous voulez</span><input id="cBudget" type="text" inputmode="numeric" autocomplete="off" placeholder="en euros"></label></div>' +
      '<div class="q-b"><p class="q">Le jour</p><div class="champs deux"><label><span>Pour le</span><input id="cDate" type="date"></label>' +
      '<div class="puces" id="cMode"><button type="button" data-v="retrait" aria-pressed="true">À retirer à la boutique</button><button type="button" data-v="livraison" aria-pressed="false">À livrer</button></div></div>' +
      '<label class="lig" id="cAdrL" hidden><span>L’adresse de livraison</span><input id="cAdr" type="text" autocomplete="off" placeholder="Rue, commune"></label></div>' +
      '<div class="q-b"><p class="q">La carte</p><div class="champs deux"><label><span>Pour</span><input id="cPour" type="text" autocomplete="off" placeholder="Son prénom"></label><label><span>De la part de</span><input id="cDe" type="text" autocomplete="off" placeholder="Votre prénom"></label></div>' +
      '<label class="lig"><span>Le mot sur la carte</span><textarea id="cMot" rows="3" maxlength="220" placeholder="Joyeux anniversaire, ma chérie !"></textarea></label></div>' +
      '<div class="message"><p class="q">Votre demande, prête à partir</p><p class="msg" id="cMsg"></p><div class="bts" id="cBts"></div><p class="petit">Rien n’est envoyé tout seul, rien n’est payé ici&nbsp;: c’est un message, depuis votre téléphone.</p></div>' +
      '</div></div></div></section>';
    CONTENUS.commander = tete + cmp + visite('commander');
  })();

  /* ---------------- l'assemblage ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var kz = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';
  var navG = ['bouquets', 'mariages', 'deuil'], navD = ['boutique'];
  function lienNav(id) { return '<a href="#' + id + '" data-lien="' + id + '">' + e(nomPage(id)) + '</a>'; }
  var plus = ['Abonnement de fleurs', 'Fleurs pour les entreprises', 'Ateliers d’art floral', 'Fleurs séchées', 'Cartes cadeaux', 'Événements'];
  var html =
    '<p class="apercu">Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages&nbsp;: tout se modifie selon vos goûts. ' + kz + '</p>' +
    '<header class="tete" id="tete"><div class="tete-l">' +
    '<nav class="nav g" aria-label="Pages">' + navG.map(lienNav).join('') + '</nav>' +
    (tel ? '<a class="t-tel" ' + telLien + '>Appeler</a>' : '<span class="t-tel"></span>') +
    '<a class="marque" href="#accueil" data-lien="accueil">' + mono('mini') + '<span class="m-n">' + e(nom) + '</span><small>Fleuriste ' + e(aVille) + '</small></a>' +
    '<nav class="nav d" aria-label="Pages, suite">' + navD.map(lienNav).join('') + '<a class="bt plein petit" href="#commander" data-lien="commander">Commander</a></nav>' +
    '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-i">' + mono() + '<nav>' + PAGES.map(function (p) { return '<a href="#' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (tel ? '<a class="bt plein" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + '<button type="button" class="fermer" id="fermer">Fermer</button></div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '">' + CONTENUS[p.id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="l">' + mono() + '<p class="p-nom">' + e(nom) + '</p><p class="p-sous">Fleuriste ' + e(aVille) + (adr ? ', ' + e(adr) : '') + (tel ? '<br><a ' + telLien + '>' + e(tel) + '</a>' : '') + '</p>' +
    '<div class="p-col"><div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h3>Et d’autres, si vous voulez</h3><ul>' + plus.map(function (t) { return '<li class="plus">' + e(t) + '</li>'; }).join('') + '</ul></div>' +
    '<div><h3>Ce site</h3><p class="note">Ce site peut avoir autant de pages que vous le souhaitez. Rien n’est en ligne, rien n’est figé&nbsp;: textes, photos et couleurs se modifient.</p></div></div>' +
    '<p class="credits">' + (PERSO.length ? 'Les photos de vos créations sont les vôtres. ' : '') + 'Photos d’illustration, à remplacer par les vôtres&nbsp;: Pexels (' + e((F.credits || []).join(', ')) + ').</p>' +
    '<p class="sign">' + kz + '</p><p class="fin">Cette maquette vous plaît&nbsp;? Répondez simplement au message.</p></div></footer>' +
    '<div class="barre" id="barre">' + (tel ? '<a class="bt" ' + telLien + '>Appeler</a>' : '') + '<a class="bt plein" href="#commander">Commander</a></div>' +
    '<div class="voile' + (H.classList.contains('bonjour-actif') ? ' ferme bonjour' : '') + '" id="voile" aria-hidden="true"><div class="v-h"><span class="v-cadre"></span></div><div class="v-b"><span class="v-cadre"></span></div>' +
    '<div class="v-c">' + mono('v-mono') + '<p class="v-p" id="vP"></p></div>' +
    '<div class="bj"><span class="bj-cadre"><i></i><i></i><i></i><i></i></span>' + mono('bj-mono') + '<p class="bj-b"><span>Bonjour' + (prenom ? ' ' + e(prenom) : '') + ',</span></p><p class="bj-s">voici le site de ' + e(nom) + '</p></div></div>';
  document.body.insertAdjacentHTML('afterbegin', html);

  /* ---------------- le nom en grand : la plus grande taille qui tient, coupé entre les mots ---------------- */
  var hNom = $('.nom-l');
  var mesureur = document.createElement('div');
  mesureur.className = 'nom-h mesure';
  mesureur.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;font-size:100px;white-space:nowrap';
  document.body.appendChild(mesureur);
  var cache = {};
  function largeur(txt, acc) {
    var k = (acc ? '1' : '0') + txt;
    if (cache[k] == null) { mesureur.innerHTML = '<span class="ln' + (acc ? ' acc' : '') + '">' + e(txt) + '</span>'; cache[k] = mesureur.firstChild.getBoundingClientRect().width; }
    return cache[k];
  }
  function decoupes(mots, n) {
    if (n === 1) return [[mots]];
    var r = [];
    for (var i = 1; i <= mots.length - n + 1; i++) decoupes(mots.slice(i), n - 1).forEach(function (s) { r.push([mots.slice(0, i)].concat(s)); });
    return r;
  }
  var nomCle = '';
  var PETITS_MOTS = /^(de|des|du|la|le|les|et|&|aux|au|en|sur|à|a|pour|par|d’|l’|d'|l')$/i;
  function ajusterNom() {
    if (!hNom) return;
    var W = hNom.parentNode.getBoundingClientRect().width;
    var large = innerWidth >= 900;
    var Hmax = large ? innerHeight * (DISPO === 'b' ? .24 : .26) : innerHeight * .24;
    var maxPx = large ? (DISPO === 'b' ? 190 : 150) : 96;
    var best = null, nMax = Math.min(3, MOTS_NOM.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS_NOM, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return largeur(m.join(' '), n > 1 && i === n - 1); }));
      var t = Math.min(W * 100 / (w * 1.04), Hmax / (n * 1.0), maxPx);
      var score = t * (n === 2 ? 1.1 : 1);
      // une ligne faite d'un seul petit mot (« La », « Le », « Au ») ou qui finit sur un mot de liaison se lit mal
      if (n > 1 && l.some(function (m, i) { return (m.length === 1 && m[0].length <= 3) || (i < n - 1 && PETITS_MOTS.test(m[m.length - 1])); })) score *= .72;
      if (!best || score > best.s) best = { s: score, t: t, l: l };
    });
    if (!best) return;
    hNom.style.fontSize = Math.floor(best.t) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k === nomCle) return;
    nomCle = k;
    hNom.innerHTML = best.l.map(function (m, i) {
      return '<span class="ln' + (best.l.length > 1 && i === best.l.length - 1 ? ' acc' : '') + '" style="--d:' + (i * .14) + 's"><span>' + m.map(function (mot) { return '<span class="mot">' + e(mot) + '</span>'; }).join(' ') + '</span></span>';
    }).join('');
  }
  ajusterNom();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { cache = {}; nomCle = ''; ajusterNom(); mesurer(); });

  /* ---------------- apparitions ---------------- */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -7% 0px', threshold: .01 }) : null;
  function observer(page) {
    $$('.rv, .ap, .lt, .etq, .fp, .ruban-v', page).forEach(function (el) {
      if (calme || !vigie) el.classList.add('vu'); else if (!el.classList.contains('vu')) vigie.observe(el);
    });
  }

  /* ---------------- défilement doux, parallaxe légère ---------------- */
  var lenis = null;
  if (!calme && window.Lenis && !/[?&]fixe=1/.test(location.search)) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.1 });
  var flottants = [], hautVue = innerHeight, barre = $('#barre'), tete = $('#tete'), dernierY = -1;
  function mesurer() {
    hautVue = innerHeight;
    flottants = (innerWidth >= 900 && !calme && !/[?&]fixe=1/.test(location.search)) ? $$('.page.on .px .ph-m').map(function (el) { el.style.transform = ''; var r = el.parentNode.getBoundingClientRect(); return { el: el, c: r.top + scrollY + r.height / 2, h: r.height }; }) : [];
    dernierY = -1;
  }
  function auDefilement(y) {
    if (y === dernierY) return;
    dernierY = y;
    for (var i = 0; i < flottants.length; i++) {
      var f = flottants[i], d = f.c - (y + hautVue / 2);
      if (Math.abs(d) < hautVue * 1.3) f.el.style.transform = 'translate3d(0,' + (borne(d * -.06, -f.h * .05, f.h * .05)).toFixed(1) + 'px,0)';
    }
    var bas = y > 520;
    if (barre.classList.contains('on') !== bas) barre.classList.toggle('on', bas);
    var tasse = y > 40;
    if (tete.classList.contains('tasse') !== tasse) tete.classList.toggle('tasse', tasse);
  }
  function boucle(t) { if (lenis) lenis.raf(t); auDefilement(window.scrollY); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  var tRes;
  addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajusterNom(); mesurer(); }, 150); });
  addEventListener('load', mesurer);
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- les pages, la carte qui se ferme puis s'ouvre ---------------- */
  var voile = $('#voile'), vP = $('#vP'), courante = null, enCours = false;
  function montrer(id) {
    courante = id;
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    document.body.setAttribute('data-p', id);
    var pg = $('.page.on');
    observer(pg);
    document.title = (id === 'accueil' ? '' : nomPage(id) + ', ') + (F.titre || nom);
    setTimeout(mesurer, 60);
  }
  function aller(id, sousCible) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) {
      if (sousCible) { var c = document.getElementById(sousCible); if (c) { if (lenis) lenis.scrollTo(c, { offset: -90 }); else c.scrollIntoView(); } }
      else if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0);
      return;
    }
    if (calme || enCours) { montrer(id); enHaut(); if (sousCible) vers(sousCible); return; }
    enCours = true;
    vP.textContent = nomPage(id);
    voile.className = 'voile ferme';
    setTimeout(function () {
      montrer(id); enHaut();
      if (sousCible) vers(sousCible);
      setTimeout(function () { voile.className = 'voile ferme ouvre'; }, 260);
      setTimeout(function () { voile.className = 'voile'; enCours = false; }, 1150);
    }, 640);
  }
  function vers(cible) { setTimeout(function () { var c = document.getElementById(cible); if (!c) return; var y = c.getBoundingClientRect().top + scrollY - 90; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); window.scrollTo(0, y); }, 30); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1);
    if (!h) return;
    var page = IDS.indexOf(h) >= 0 ? h : null, sous = null;
    if (!page) { var el = document.getElementById(h); var pg = el && el.closest('.page'); if (!pg) return; page = pg.getAttribute('data-page'); sous = h; }
    ev.preventDefault();
    var occ = a.getAttribute('data-occ'); if (occ) choisirOccasion(occ);
    if (location.hash.slice(1) !== page) history.pushState(null, '', '#' + page);
    aller(page, sous);
  });
  addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil'); });

  /* menu du téléphone */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 300); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- les moments interactifs ---------------- */
  function presser(boite, v) { $$('button', boite).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  function choix(id, rappel) { var b = $('#' + id); if (!b) return; b.addEventListener('click', function (ev) { var x = ev.target.closest('button'); if (!x) return; presser(b, x.getAttribute('data-v')); rappel(x.getAttribute('data-v')); }); }
  function smsLien(msg) { return 'sms:' + F.sms + '?&body=' + encodeURIComponent(msg); }
  function mailLien(sujet, msg) { return 'mailto:' + F.mail + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(msg); }
  function envois(boite, sujet, msg, rdv) {
    var h = '';
    if (F.sms) h += '<a class="bt plein" href="' + e(smsLien(msg)) + '">' + (rdv ? 'Demander un rendez-vous par SMS' : 'Envoyer par SMS') + '</a>';
    if (F.mail) h += '<a class="bt' + (F.sms ? '' : ' plein') + '" href="' + e(mailLien(sujet, msg)) + '">Envoyer par mail</a>';
    if (!F.sms && tel) h += '<a class="bt' + (F.mail ? '' : ' plein') + '" ' + telLien + '>Appeler, ' + e(tel) + '</a>';
    if (!F.sms && !F.mail && !tel) h += '<span class="ici">Ici, votre numéro de portable : la demande partira vers lui</span>';
    h += '<button type="button" class="bt copier">Copier le texte</button>';
    boite.innerHTML = h;
    var cp = $('.copier', boite);
    cp.addEventListener('click', function () { try { navigator.clipboard.writeText(msg).then(function () { cp.textContent = 'Texte copié'; }); } catch (x) {} });
  }
  function val(id) { var x = $('#' + id); return x ? x.value.trim() : ''; }
  function trouver(l, v) { for (var i = 0; i < l.length; i++) if (l[i][0] === v) return l[i]; return l[0]; }

  /* l'index des occasions (accueil) */
  (function () {
    var l = $('#occL'); if (!l) return;
    var ims = $$('.occ-im');
    function act(i) {
      $$('.occ-b', l).forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-expanded', String(k === i)); });
      ims.forEach(function (m, k) { m.classList.toggle('on', k === i); });
    }
    $$('.occ-b', l).forEach(function (b, i) {
      b.addEventListener('click', function () { act(i); });
      b.addEventListener('mouseenter', function () { if (innerWidth >= 900) act(i); });
      b.addEventListener('focus', function () { act(i); });
    });
  })();

  /* le langage des fleurs */
  var lgIdx = 0;
  (function () {
    var l = $('#lgL'); if (!l) return;
    var ims = $$('.lg-im'), f = $('#lgF'), t = $('#lgT'), txt = $('.lg-t');
    l.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var i = +b.getAttribute('data-i'); if (i === lgIdx) return; lgIdx = i;
      $$('button', l).forEach(function (x, k) { x.classList.toggle('on', k === i); x.setAttribute('aria-pressed', String(k === i)); });
      ims.forEach(function (m, k) { m.classList.toggle('on', k === i); });
      txt.classList.remove('neuf'); void txt.offsetWidth; txt.classList.add('neuf');
      f.textContent = LANGAGE[i].f; t.innerHTML = fr(LANGAGE[i].t);
    });
    $('#lgC').addEventListener('click', function () { var m = $('#cMot'); if (m && !m.value) m.value = LANGAGE[lgIdx].s.replace(/ \?$/, ' ?'); if (window.__majC) window.__majC(); });
  })();

  /* les mariages : le faire-part qui s'écrit */
  (function () {
    var co = $('#mCoches'); if (!co) return;
    function maj() {
      var pris = $$('button[aria-pressed="true"]', co).map(function (b) { return trouver(FLEURIR, b.getAttribute('data-v'))[1]; });
      var noms = val('mNoms'), d = dateDe(val('mDate')), lieu = val('mLieu'), inv = val('mInv');
      $('#fpN').innerHTML = noms ? e(noms) : ici('vos prénoms');
      $('#fpD').innerHTML = d ? cap(dateLongue(d)) + ' ' + d.getFullYear() : ici('votre date');
      $('#fpL').textContent = lieu ? lieu : '';
      $('#fpC').innerHTML = pris.length ? pris.map(function (x) { return e(x.replace(/^(Le|La|Les) /, '').replace(/^L’/, '')); }).join(', ') : ici('cochez ce que l’on fleurit');
      if (d) { var s = saisonDe(d.getMonth()); choisirSaison(s); }
      var msg = 'Bonjour ' + nom + ', ' + (noms ? 'nous sommes ' + noms + ' et ' : '') + 'nous nous marions' + (d ? ' le ' + dateLongue(d) + ' ' + d.getFullYear() : '') + (lieu ? ', à ' + lieu : '') + '. ' +
        (pris.length ? 'Nous aimerions parler des fleurs : ' + pris.map(function (x) { return x.toLowerCase(); }).join(', ') + '. ' : 'Nous aimerions parler des fleurs. ') +
        (inv ? 'Nous serons environ ' + inv + '. ' : '') + 'Pouvez-vous nous proposer un rendez-vous ? Merci !';
      envois($('#mBts'), 'Notre mariage', msg, true);
      var fp = $('#fp'); fp.classList.remove('frem'); void fp.offsetWidth; fp.classList.add('frem');
    }
    co.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); maj(); });
    ['mNoms', 'mDate', 'mLieu', 'mInv'].forEach(function (id) { $('#' + id).addEventListener('input', maj); });
    maj();
  })();
  function choisirSaison(i) {
    var o = $('#sOng'); if (!o) return;
    $$('button', o).forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); });
    $$('.sm').forEach(function (s, k) { s.classList.toggle('on', k === i); });
  }
  (function () { var o = $('#sOng'); if (!o) return; o.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) choisirSaison(+b.getAttribute('data-i')); }); })();

  /* le deuil : les mots du ruban */
  (function () {
    var inp = $('#rTxt'); if (!inp) return;
    var X = $('#rubanX'), R = $('#ruban-r'), compo = 'Une couronne';
    function maj() {
      var t = inp.value.trim();
      X.textContent = t || 'Vos mots';
      X.style.fontSize = '';
      var pour = val('rPour'), d = dateDe(val('rDate')), lieu = val('rLieu'), de = val('rDe');
      var coul = ($('#rCoul button[aria-pressed="true"]') || {}).textContent || 'Blanc';
      var msg = 'Bonjour, je souhaite faire porter des fleurs pour les obsèques' + (pour ? ' de ' + pour : '') + (d ? ', le ' + dateLongue(d) : '') + (lieu ? ', à ' + lieu : '') + '. ' +
        (compo === 'Je ne sais pas encore' ? 'Je ne sais pas encore quelle composition choisir. ' : 'Je pense à ' + compo.toLowerCase() + '. ') +
        (t ? 'Avec un ruban ' + coul.toLowerCase() + ' : « ' + t + ' ». ' : '') + (de ? 'De la part de ' + de + '. ' : '') + 'Pouvez-vous me rappeler pour en parler ? Merci.';
      $('#rMsg').textContent = msg;
      envois($('#rBts'), 'Des fleurs pour des obsèques', msg);
    }
    inp.addEventListener('input', maj);
    ['rPour', 'rDate', 'rLieu', 'rDe'].forEach(function (id) { $('#' + id).addEventListener('input', maj); });
    $('#rSug').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; inp.value = b.getAttribute('data-v'); R.classList.remove('neuf'); void R.offsetWidth; R.classList.add('neuf'); maj(); });
    choix('rCoul', function (v) { R.setAttribute('data-c', v); maj(); });
    choix('rCompo', function (v) { compo = v; maj(); });
    maj();
  })();

  /* commander : la carte qui accompagne */
  var CS = { occ: 'anniversaire', style: 'rond', tons: 'tendres', taille: 'moyen', mode: 'retrait' };
  function choisirOccasion(id) {
    if (id === 'mariage' || id === 'deuil') return;
    var ok = C_OCC.some(function (x) { return x[0] === id; }); if (!ok) return;
    CS.occ = id; var b = $('#cOcc'); if (b) presser(b, id); if (window.__guideC) window.__guideC(id); if (window.__majC) window.__majC(true);
  }
  (function () {
    if (!$('#cOcc')) return;
    var carte = $('#carte');
    function maj(glisse) {
      var o = trouver(C_OCC, CS.occ)[1], st = trouver(C_STYLE, CS.style)[1], tn = trouver(C_TONS, CS.tons)[1], ta = trouver(C_TAILLE, CS.taille)[1];
      var d = dateDe(val('cDate')), pour = val('cPour'), de = val('cDe'), mot = val('cMot'), bud = val('cBudget'), adrL = val('cAdr');
      $('#cPourV').innerHTML = pour ? 'Pour ' + e(pour) : ici('Pour qui ?');
      $('#cMotV').textContent = mot || 'Votre mot, écrit à la main sur la carte.';
      $('#cMotV').classList.toggle('vide', !mot);
      $('#cDeV').textContent = de ? 'de la part de ' + de : '';
      $('#recap').innerHTML = [st, tn.toLowerCase(), ta.toLowerCase(), d ? dateLongue(d) : '', CS.mode === 'retrait' ? 'à retirer' : 'à livrer'].filter(Boolean).map(e).join('<span class="sep"></span>');
      var occTxt = { anniversaire: 'pour un anniversaire', naissance: 'pour une naissance', merci: 'pour dire merci', amour: 'pour dire je t’aime', retablissement: 'pour souhaiter un prompt rétablissement', fete: 'pour une fête', plaisir: 'pour le plaisir', autre: '' }[CS.occ];
      var quoi = CS.style === 'blanche' ? 'un bouquet, carte blanche' : CS.style === 'compo' ? 'une composition' : CS.style === 'champetre' ? 'un bouquet champêtre' : 'un bouquet rond';
      var msg = 'Bonjour ' + nom + ', je voudrais ' + quoi + (CS.tons === 'libre' ? ', les couleurs à votre choix' : ', dans les tons ' + tn.toLowerCase()) + ', taille ' + ta.toLowerCase() + (occTxt ? ', ' + occTxt : '') + '. ' + (CS.occ === 'amour' && CS.tons === 'vifs' ? 'Des roses rouges, si possible. ' : CS.occ === 'naissance' ? 'Des fleurs tendres pour la maman, si possible. ' : '') +
        (bud ? 'Mon budget : environ ' + bud + (/€|eur/i.test(bud) ? '' : ' €') + '. ' : '') +
        (d ? 'Pour le ' + dateLongue(d) + ', ' : 'Pour ') + (CS.mode === 'retrait' ? 'à retirer à la boutique. ' : 'à livrer' + (adrL ? ' : ' + adrL : '') + '. ') +
        (mot ? 'Sur la carte : « ' + mot + ' »' + (pour ? ', pour ' + pour : '') + (de ? ', de la part de ' + de : '') + '. ' : (pour ? 'C’est pour ' + pour + '. ' : '')) +
        'Pouvez-vous me dire si c’est possible, et à quel prix ? Merci' + (de ? ', ' + de : '') + '.';
      $('#cMsg').textContent = msg;
      envois($('#cBts'), 'Une commande de fleurs', msg);
      if (glisse && !calme) { carte.classList.remove('glisse'); void carte.offsetWidth; carte.classList.add('glisse'); }
    }
    window.__majC = maj;
    function guide(v) {
      var g = C_GUIDE[v] || C_GUIDE.autre, m = $('#cMot'), i = $('#cIdee');
      CS.tons = g[0]; presser($('#cTons'), g[0]); m.placeholder = g[2];
      i.innerHTML = g[1] ? '<span>Les fleurs que l’on choisit souvent</span>' + e(g[1]) : ''; i.hidden = !g[1];
    }
    window.__guideC = guide;
    choix('cOcc', function (v) { CS.occ = v; guide(v); maj(true); });
    guide(CS.occ);
    choix('cStyle', function (v) { CS.style = v; maj(); });
    choix('cTons', function (v) { CS.tons = v; maj(); });
    choix('cTaille', function (v) { CS.taille = v; maj(); });
    choix('cMode', function (v) { CS.mode = v; $('#cAdrL').hidden = v !== 'livraison'; maj(); });
    ['cDate', 'cPour', 'cDe', 'cMot', 'cBudget', 'cAdr'].forEach(function (id) { $('#' + id).addEventListener('input', function () { maj(); }); });
    maj();
  })();

  /* ---------------- départ : la page de l'adresse, le volet Bonjour ---------------- */
  var dep = location.hash.slice(1);
  var depPage = IDS.indexOf(dep) >= 0 ? dep : 'accueil';
  montrer(depPage);
  function pret() { document.body.classList.add('pret'); var h = $('.hero'); if (h) h.classList.add('vu'); mesurer(); }
  if (H.classList.contains('bonjour-actif') && !calme) {
    var t0 = 0;
    voile.classList.add('b1');
    setTimeout(function () { voile.classList.add('b2'); }, 450);
    setTimeout(function () { voile.classList.add('b3'); }, 800);
    setTimeout(function () { voile.classList.add('b4'); }, 1550);
    setTimeout(function () { voile.classList.add('b5'); }, 2250);
    setTimeout(function () { voile.className = 'voile ferme ouvre'; pret(); }, 2550);
    setTimeout(function () { voile.className = 'voile'; H.classList.remove('bonjour-actif'); }, 3450);
  } else {
    voile.className = 'voile'; H.classList.remove('bonjour-actif'); pret();
  }
})();
