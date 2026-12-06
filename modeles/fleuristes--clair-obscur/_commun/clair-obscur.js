/* Famille « fleuristes, Clair-obscur » (05/12/2026). La page entière est écrite ici à partir de window.FICHE.
   L'idée : une nature morte. Fonds profonds, une lumière rare venue de la gauche, chaque fleur sort de l'ombre.
   Script classique (pas de module) : la page s'ouvre aussi depuis le disque en file://.
   Jamais de lecture de prefers-reduced-motion : ?calme=1 (classe « calme » sur html) coupe le mouvement. */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, D = document, W = window;
  var Q = new URLSearchParams(location.search);
  if (Q.get('palette')) H.setAttribute('data-palette', Q.get('palette'));
  if (Q.get('polices')) H.setAttribute('data-polices', Q.get('polices'));
  if (Q.get('dispo')) H.className = H.className.replace(/\bdisp-\w+/g, '') + ' disp-' + Q.get('dispo');
  var DISP = (H.className.match(/\bdisp-(\w)/) || [0, 'a'])[1];
  var CALME = H.classList.contains('calme');
  var AUJ = /^\d{4}-\d\d-\d\d$/.test(Q.get('date') || '') ? new Date(Q.get('date') + 'T10:30:00') : new Date();
  var PERSO = F.photos || [];
  var G = F.graine || 7;
  var NOM = F.nom || 'Votre boutique', VILLE = F.ville || '', PRENOM = F.prenom || '';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var P = '../_commun/photos/';

  function e(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function liste(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
  function ville2(v) { return /^[AEIOUYÉÈÂÎH]/i.test(v) ? 'd’' + v : 'de ' + v; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------- photos ---------- */
  var RT = F.rt || {};
  // une photo : clé Pexels (« sombre-04 ») ou photo du fleuriste ({f: "photos/01", r: 1.33})
  function ph(k) {
    if (k && typeof k === 'object') return { s: k.f + '.webp', p: k.f + '-800.webp', r: k.r || 1.33, perso: true };
    return { s: P + k + '.webp', p: P + k + '-800.webp', r: RT[k] || 1.4, perso: false };
  }
  function img(k, tailles, alt, prio) {
    var o = ph(k);
    return '<img src="' + e(o.p) + '" srcset="' + e(o.p) + ' 800w, ' + e(o.s) + ' 1600w" sizes="' + (tailles || '(max-width: 760px) 100vw, 50vw') +
      '" alt="' + e(alt || (o.perso ? 'Une création de ' + NOM : 'Fleurs, photo d’illustration')) + '" decoding="async"' + (prio ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
  }
  var PH = F.ph || {};
  function pool(cat, i) { var a = PH[cat] || []; return a.length ? a[i % a.length] : null; }
  // les photos du fleuriste passent avant les photos d'illustration
  var nPerso = 0;
  function persoOu(cat, i) { return nPerso < PERSO.length ? PERSO[nPerso++] : pool(cat, i); }
  function grp(g) { var n = (F.nb || {})[g] || 0, a = []; for (var i = 1; i <= n; i++) a.push(g + '-' + (i < 10 ? '0' : '') + i); return a; }

  /* ---------- contact ---------- */
  var TEL = F.tel || '', TEL_L = F.telLien ? 'tel:' + F.telLien : '';
  function lienSms(t) { return F.sms ? 'sms:' + F.sms + '?&body=' + encodeURIComponent(t) : ''; }
  function lienMail(sujet, t) { return F.mail ? 'mailto:' + F.mail + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(t) : ''; }
  function btAppel(cls) { return TEL_L ? '<a class="bt ' + (cls || '') + '" href="' + TEL_L + '">Appeler, ' + e(TEL) + '</a>' : (F.mail ? '<a class="bt ' + (cls || '') + '" href="mailto:' + e(F.mail) + '">Écrire</a>' : ''); }

  /* ---------- le nom : coupé entre les mots, jamais dans un mot ---------- */
  var PETITS = /^(de|des|du|la|le|les|et|&|aux|au|en|sur|à|pour|par|chez|un|une|-|·)$/i;
  function motHtml(m) {
    if (PETITS.test(m)) return '<i>' + e(m) + '</i>';
    var x = m.match(/^([dlDL][’'])(.+)$/);
    return x ? '<i>' + e(x[1]) + '</i>' + e(x[2]) : e(m);
  }
  function nomHtml(lignes) {
    return lignes.map(function (l) { return '<span class="l">' + l.map(motHtml).join(' ') + '</span>'; }).join('');
  }
  function coupes(n, k) {
    // toutes les façons de couper n mots en k lignes (n petit) ; au-delà de 11 mots, une coupe équilibrée
    var res = [];
    if (n > 11) {
      var par = Math.ceil(n / k), c = [];
      for (var i = 1; i < k; i++) c.push(Math.min(n - (k - i), i * par));
      return [c];
    }
    (function rec(debut, reste, acc) {
      if (reste === 0) { res.push(acc); return; }
      for (var p = debut + 1; p <= n - reste; p++) rec(p, reste - 1, acc.concat(p));
    })(0, k - 1, []);
    return res;
  }
  var mesureur;
  function ajusteNom(h) {
    var mots = (h.getAttribute('data-nom') || '').split(/\s+/).filter(Boolean);
    var Lb = h.clientWidth, Hb = Math.max(80, parseFloat(h.getAttribute('data-h')) * innerHeight / 100);
    var maxi = parseFloat(h.getAttribute('data-max')) || 240, LH = 1.02;
    if (!Lb || !mots.length) return;
    if (!mesureur) { mesureur = D.createElement('span'); mesureur.className = 'mesure'; }
    h.appendChild(mesureur);
    var cache = {};
    function larg(l) {
      var t = l.join(' ');
      if (!(t in cache)) { mesureur.innerHTML = l.map(motHtml).join(' '); cache[t] = mesureur.getBoundingClientRect().width / 100; }
      return cache[t];
    }
    var best = null;
    for (var k = 1; k <= Math.min(4, mots.length); k++) {
      coupes(mots.length, k).forEach(function (c) {
        var lignes = [], d = 0;
        c.concat(mots.length).forEach(function (f) { lignes.push(mots.slice(d, f)); d = f; });
        var lw = Math.max.apply(null, lignes.map(larg));
        var taille = Math.min(maxi, Lb / lw * 0.98, Hb / (k * LH));
        var note = taille * (k === 2 ? 1.07 : k === 1 ? 1 : k === 3 ? 0.98 : 0.94);
        // une ligne d'un seul petit mot est laide
        if (lignes.some(function (l) { return l.length === 1 && PETITS.test(l[0]); })) note *= 0.8;
        if (!best || note > best.note) best = { note: note, taille: taille, lignes: lignes };
      });
    }
    mesureur.remove();
    h.style.fontSize = Math.floor(best.taille) + 'px';
    h.innerHTML = nomHtml(best.lignes);
  }

  /* ---------- horaires (format { jour: [[9, 12.5], [14, 19]] }, 0 = dimanche) ---------- */
  var HOR = F.horaires || null;
  function hh(x) { var h = Math.floor(x), m = Math.round((x - h) * 60); return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  function plages(j) { return HOR && HOR[j] ? HOR[j] : []; }
  function etat() {
    if (!HOR) return null;
    var j = AUJ.getDay(), t = AUJ.getHours() + AUJ.getMinutes() / 60;
    var pl = plages(j);
    for (var i = 0; i < pl.length; i++) if (t >= pl[i][0] && t < pl[i][1]) return { ouvert: true, txt: 'Ouvert en ce moment, jusqu’à ' + hh(pl[i][1]) };
    for (var d = 0; d < 8; d++) {
      var jj = (j + d) % 7, p2 = plages(jj);
      for (var k = 0; k < p2.length; k++) if (d > 0 || p2[k][0] > t)
        return { ouvert: false, txt: 'Fermé en ce moment, réouverture ' + (d === 0 ? 'aujourd’hui' : d === 1 ? 'demain' : JOURS[jj]) + ' à ' + hh(p2[k][0]) };
    }
    return { ouvert: false, txt: 'Fermé en ce moment' };
  }

  /* ---------- les fêtes à fleurs, calculées à partir du jour ---------- */
  function paques(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), f0 = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * f0 + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function nieme(y, mo, n) { // n-ième dimanche du mois (n = -1 : le dernier)
    if (n > 0) { var d = new Date(y, mo, 1); d.setDate(1 + (7 - d.getDay()) % 7 + 7 * (n - 1)); return d; }
    var z = new Date(y, mo + 1, 0); z.setDate(z.getDate() - z.getDay()); return z;
  }
  function fetes(y) {
    var pente = paques(y); pente.setDate(pente.getDate() + 49);
    var meres = nieme(y, 4, -1); if (meres.getTime() === pente.getTime()) meres = nieme(y, 5, 1);
    return [
      ['Saint-Valentin', new Date(y, 1, 14), 'Des roses rouges, ou tout autre chose qui lui ressemble.', 'fete-valentin'],
      ['Fête des grands-mères', nieme(y, 2, 1), 'Tulipes, renoncules, anémones : le printemps qui arrive.', 'fete-printemps'],
      ['Premier mai', new Date(y, 4, 1), 'Le brin de muguet, et quelques fleurs autour.', 'fete-muguet'],
      ['Fête des mères', meres, 'Pivoines, roses de jardin, le bouquet qu’on n’oublie pas.', 'fete-meres'],
      ['Fête des pères', nieme(y, 5, 3), 'Une plante, ou un bouquet haut et graphique.', 'tige-lys'],
      ['Toussaint', new Date(y, 10, 1), 'Chrysanthèmes blancs et compositions pour se souvenir.', 'fete-toussaint'],
      ['Noël', new Date(y, 11, 25), 'Amaryllis, houx, sapin : la table et la porte en fête.', 'fete-noel']
    ];
  }
  function prochainesFetes(n) {
    var j0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
    return fetes(j0.getFullYear()).concat(fetes(j0.getFullYear() + 1)).filter(function (f) { return f[1] >= j0; })
      .slice(0, n).map(function (f) { return f.slice(0, 3).concat(Math.round((f[1] - j0) / 864e5), f[3]); });
  }
  function phFete(g) {
    var a = grp(g);
    if (g === 'fete-toussaint') a = a.filter(function (k) { return k !== 'fete-toussaint-01'; });
    if (g === 'tige-lys') a = a.filter(function (k) { return k === 'tige-lys-01'; });
    return a.length ? a[G % a.length] : null;
  }
  function dans(n) { return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  function dateLongue(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()]; }

  /* ---------- les fleurs (photos sur fond noir, communes à toutes les pages) ---------- */
  var FLEURS = [
    { id: 'rose', nom: 'Roses', min: 'roses', lat: 'Rosa', g: 'tige-rose', mois: [5, 6, 7, 8, 9, 10], quand: 'de mai aux premières gelées' },
    { id: 'pivoine', nom: 'Pivoines', min: 'pivoines', lat: 'Paeonia lactiflora', g: 'tige-pivoine', mois: [4, 5, 6], quand: 'de fin avril à juin' },
    { id: 'renoncule', nom: 'Renoncules', min: 'renoncules', lat: 'Ranunculus asiaticus', g: 'tige-renoncule', mois: [1, 2, 3, 4, 12], quand: 'de l’hiver au printemps' },
    { id: 'tulipe', nom: 'Tulipes', min: 'tulipes', lat: 'Tulipa', g: 'tige-tulipe', mois: [1, 2, 3, 4], quand: 'de janvier à avril' },
    { id: 'anemone', nom: 'Anémones', min: 'anémones', lat: 'Anemone coronaria', g: 'tige-anemone', mois: [11, 12, 1, 2, 3, 9], quand: 'de l’automne au printemps' },
    { id: 'dahlia', nom: 'Dahlias', min: 'dahlias', lat: 'Dahlia', g: 'tige-dahlia', mois: [7, 8, 9, 10], quand: 'de juillet aux gelées' },
    { id: 'hortensia', nom: 'Hortensias', min: 'hortensias', lat: 'Hydrangea macrophylla', g: 'tige-hortensia', mois: [6, 7, 8, 9, 10, 11], quand: 'l’été, puis séchés à l’automne' },
    { id: 'arum', nom: 'Arums', min: 'arums', lat: 'Zantedeschia aethiopica', g: 'tige-lys', k: [1], mois: [3, 4, 5, 6, 12], quand: 'du printemps à l’été' },
    { id: 'lys', nom: 'Lys', min: 'lys', lat: 'Lilium', g: 'tige-lys', k: [3], mois: [6, 7, 8] , quand: 'au cœur de l’été' },
    { id: 'orchidee', nom: 'Orchidées', min: 'orchidées', lat: 'Phalaenopsis', g: 'tige-orchidee', mois: [11, 12, 1, 2], quand: 'toute l’année, en pot' },
    { id: 'chrysantheme', nom: 'Chrysanthèmes', min: 'chrysanthèmes blancs', lat: 'Chrysanthemum', g: 'tige-chrysantheme', mois: [10, 11], quand: 'à l’automne', occ: true },
    { id: 'gypsophile', nom: 'Gypsophile', min: 'gypsophile', lat: 'Gypsophila paniculata', g: 'tige-gypsophile', k: [1], mois: [5, 6, 7, 8, 9], quand: 'de mai à septembre', occ: true },
    { id: 'feuillage', nom: 'Eucalyptus', min: 'eucalyptus', lat: 'Eucalyptus gunnii', g: 'tige-feuillage', k: [1, 2], mois: [10, 11, 12, 1, 2], quand: 'toute l’année', fond: true }
  ];
  FLEURS.forEach(function (f, i) {
    var a = grp(f.g);
    if (f.k) a = f.k.map(function (n) { return f.g + '-0' + n; }).filter(function (k) { return grp(f.g).indexOf(k) >= 0; });
    f.ks = a; f.k1 = a.length ? a[(G + i) % a.length] : null;
  });
  FLEURS = FLEURS.filter(function (f) { return f.k1; });
  // la même fleur en blanc (deuil, mariage) ou en rouge (je t'aime), si la photo existe
  var EN_BLANC = { rose: 'tige-rose-02', renoncule: 'tige-renoncule-02', tulipe: 'tige-tulipe-01', orchidee: 'tige-orchidee-03', lys: 'adieu-03', hortensia: 'tige-hortensia-02', arum: 'tige-lys-01' };
  var EN_ROUGE = { rose: 'tige-rose-01' };
  function existe(k) { var g = k.replace(/-\d+$/, ''), n = +k.slice(-2); return ((F.nb || {})[g] || 0) >= n; }
  FLEURS.forEach(function (f) { if (EN_BLANC[f.id] && existe(EN_BLANC[f.id])) f.kb = EN_BLANC[f.id]; if (EN_ROUGE[f.id] && existe(EN_ROUGE[f.id])) f.kr = EN_ROUGE[f.id]; });
  // ce que l'occasion propose : les fleurs, la teinte, ce qu'on écrit
  var OCC_FL = {
    'Un deuil': ['lys', 'rose', 'chrysantheme', 'orchidee', 'arum', 'feuillage'],
    'Un mariage': ['pivoine', 'rose', 'renoncule', 'gypsophile', 'arum', 'feuillage'],
    'Une naissance': ['renoncule', 'pivoine', 'rose', 'tulipe', 'gypsophile'],
    'Un amour': ['rose', 'pivoine', 'renoncule', 'tulipe', 'anemone']
  };
  var OCC_TEINTE = { 'Un deuil': 'Blanc et vert', 'Un mariage': 'Blanc et vert', 'Une naissance': 'Poudré', 'Un amour': 'Vif' };
  function teinteOcc() { return CHOIX.occasion === 'Un deuil' || CHOIX.occasion === 'Un mariage' ? 'b' : CHOIX.occasion === 'Un amour' ? 'r' : ''; }
  function kFleur(f) { var t = teinteOcc(); return (t === 'b' && f.kb) || (t === 'r' && f.kr) || f.k1; }
  function fleur(id) { for (var i = 0; i < FLEURS.length; i++) if (FLEURS[i].id === id) return FLEURS[i]; return null; }
  var MOIS_N = AUJ.getMonth() + 1;
  var SAISON = FLEURS.filter(function (f) { return !f.occ && f.mois.indexOf(MOIS_N) >= 0; });
  if (SAISON.length < 4) SAISON = SAISON.concat(FLEURS.filter(function (f) { return SAISON.indexOf(f) < 0 && !f.fond && !f.occ; })).slice(0, 4);
  SAISON = SAISON.slice(0, 4);

  /* ---------- les harmonies du nuancier (page Mariages et événements) ---------- */
  var HARMO = [
    { id: 'blanc', nom: 'Blanc et vert', c: '#e9e6da', mots: 'Roses blanches, renoncules, arums, eucalyptus et fougère : la lumière toute seule.' },
    { id: 'poudre', nom: 'Poudré', c: '#e3b5b7', mots: 'Pivoines, roses anciennes, lisianthus : des roses très doux, presque de la peau.' },
    { id: 'rouge', nom: 'Rouge profond', c: '#8e1c24', mots: 'Roses grenat, dahlias, renoncules : une table de fête, le soir, aux bougies.' },
    { id: 'ambre', nom: 'Ambre et rouille', c: '#c87533', mots: 'Dahlias, roses orangées, feuillages d’automne : la saison des mariages de septembre.' },
    { id: 'prune', nom: 'Prune', c: '#5b2a4c', mots: 'Tulipes violines, anémones, hortensias : profond, élégant, un peu théâtral.' }
  ];
  var NU = grp('nuance');
  HARMO.forEach(function (h, i) { h.k = NU[i] || pool('sombre', i); });

  /* ---------- volet Bonjour ---------- */
  var HEROS_K = DISP === 'c' && !PERSO.length ? pool('sombre', 1) : (PERSO[0] || pool('sombre', 0));
  var bonjour = H.classList.contains('bonjour-actif') && !CALME;

  /* ---------- la page ---------- */
  var PAGES = [['accueil', 'Accueil'], ['bouquets', 'Bouquets'], ['evenements', 'Mariages et événements'], ['deuil', 'Deuil'], ['composer', 'Composer'], ['boutique', 'La boutique']];
  var nomPage = {}; PAGES.forEach(function (p) { nomPage[p[0]] = p[1]; });
  var METIER = 'Fleuriste' + (VILLE ? ' à ' + VILLE : '');
  var ADR = F.adresse ? F.adresse + (VILLE ? ', ' + (F.cp ? F.cp + ' ' : '') + VILLE : '') : '';
  var ET = etat();

  function nav(cls) {
    return PAGES.filter(function (p) { return p[0] !== 'accueil' && p[0] !== 'composer'; })
      .map(function (p) { return '<a href="#' + p[0] + '" data-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  }

  // un tableau qui sort de l'ombre au défilement
  function clair(k, cls, cartel, tailles, prio) {
    return '<figure class="clair ' + (cls || '') + '"><div class="toile">' + img(k, tailles, null, prio) + '<span class="voile" aria-hidden="true"></span></div>' +
      (cartel ? '<figcaption class="cartel">' + cartel + '</figcaption>' : '') + '</figure>';
  }
  function cartel(titre, sous, perso) {
    return '<b>' + titre + '</b>' + (sous ? '<span>' + sous + '</span>' : '') + (perso ? '' : '<span class="illu">photo d’illustration</span>');
  }
  // un cadre accroché au mur : la photo claire du fleuriste garde ses couleurs, sur un passe-partout
  function cadre(k, cls, cart, h) {
    var o = ph(k);
    var genre = o.perso ? 'photo' : 'peinture';
    return '<figure class="cadre ' + genre + ' ' + (cls || '') + '" style="--r:' + o.r + (h ? ';--h:' + h : '') + '">' +
      '<span class="lampe" aria-hidden="true"></span><div class="baguette"><div class="pp">' + img(k, '(max-width: 760px) 80vw, 34vw') + '</div></div>' +
      (cart ? '<figcaption class="cartel">' + cart + '</figcaption>' : '') + '</figure>';
  }
  function titre(sur, t, cls) {
    return '<header class="entete monte ' + (cls || '') + '"><p class="sur">' + sur + '</p><h2 class="titre">' + t + '</h2></header>';
  }

  /* --- ACCUEIL --- */
  function heros() {
    var chapo = 'Bouquets, mariages et événements, deuil. <b>Des fleurs choisies une à une, composées pour vous</b>' + (F.adresse ? ', au ' + e(F.adresse) : (VILLE ? ', à ' + e(VILLE) : '')) + '.';
    var texte = '<div class="heros-texte"><p class="sur monte">' + e(METIER) + '</p>' +
      '<h1 class="nom nom-ajuste" data-nom="' + e(NOM) + '" data-h="' + (DISP === 'c' ? 26 : 40) + '" data-max="' + (DISP === 'c' ? 170 : 190) + '" aria-label="' + e(NOM) + '">' + e(NOM) + '</h1>' +
      '<p class="chapo monte">' + chapo + '</p><div class="actions monte"><a class="bt plein" href="#composer">Composer un bouquet</a>' + btAppel() + '</div></div>';
    var fig;
    if (DISP === 'c') {
      var ks = PERSO.length >= 3 ? PERSO.slice(0, 3) : [pool('sombre', 1), pool('sombre', 2), pool('sombre', 3)];
      if (PERSO.length >= 3) nPerso = 3;
      fig = '<div class="triptyque' + (PERSO.length >= 3 ? ' cadres' : '') + '">' + ks.map(function (k, i) {
        return PERSO.length >= 3 ? cadre(k, 'volet-' + i, null) : clair(k, 'volet-' + i + ' intro', null, '(max-width: 760px) 33vw, 22vw', i === 1);
      }).join('') + '</div>';
    } else if (DISP === 'b' || PERSO.length) {
      if (PERSO.length) nPerso = 1;
      fig = '<div class="heros-mur">' + cadre(HEROS_K, 'grand intro', cartel(PERSO.length ? 'Chez ' + e(NOM) : 'Nature morte aux fleurs de saison', e(METIER), !!PERSO.length)) + '</div>';
    } else {
      fig = clair(HEROS_K, 'heros-toile intro', cartel('Nature morte aux fleurs de saison', 'composée pour ' + e(NOM)), '(max-width: 760px) 100vw, 60vw', true);
    }
    return '<section class="heros heros-' + (DISP === 'a' && PERSO.length ? 'b' : DISP) + '"><span class="faisceau" aria-hidden="true"></span>' + (DISP === 'c' ? fig + texte : texte + fig) + '</section>';
  }

  // un tableau accroché au mur du salon : cadre doré, ou baguette noire et passe-partout pour les photos du fleuriste
  function tableau(k, i, cart) {
    var o = ph(k);
    return '<figure class="tab ' + (o.perso ? 'photo' : 'peinture') + ' t' + (i % 6) + '" data-hh="' + (1 / o.r + (cart ? .22 : .06) + (o.perso ? .12 : 0)).toFixed(3) + '"><span class="lampe" aria-hidden="true"></span><div class="baguette"><div class="pp">' +
      '<div class="tab-img" style="aspect-ratio:' + o.r + '">' + img(k, '(max-width: 760px) 50vw, 32vw') + '</div></div></div>' +
      (cart ? '<figcaption class="cartel">' + cart + '</figcaption>' : '') + '</figure>';
  }
  var NOMS_B = ['Bouquet de saison', 'Composition du soir', 'Bouquet champêtre', 'Bouquet à offrir', 'Composition de table', 'Bouquet rond', 'Haut et graphique', 'Bouquet du marché', 'Petit bouquet', 'Composition basse'];

  // le mur des bouquets : toutes les photos du fleuriste (jusqu'à max), complétées par des illustrations s'il en a peu
  function mur(max, cls) {
    var reste = PERSO.slice(nPerso, nPerso + max), ks = reste.slice();
    nPerso += reste.length;
    var mini = 6;
    for (var i = 0; ks.length < mini; i++) ks.push(pool('sombre', 4 + i));
    return '<div class="mur-nuit ' + (cls || '') + '"><span class="mur-rayon" aria-hidden="true"></span><div class="mur-cols">' +
      ks.map(function (k, i) { return tableau(k, i, typeof k === 'object' ? null : cartel(NOMS_B[i % NOMS_B.length], '')); }).join('') + '</div></div>';
  }
  function bouquetsAccueil() {
    var n = PERSO.length - nPerso;
    var t = n > 0 ? 'Ce que <i>' + e(NOM) + '</i> compose' : 'Composés pour vous, <i>tige par tige</i>';
    var c = n > 0 ? 'Les créations de la boutique, accrochées comme des tableaux.' :
      'Chaque fleur est choisie pour sa couleur, son port de tête, la façon dont elle prendra la lumière. Puis on compose, lentement, jusqu’à ce que le bouquet vous ressemble.';
    return '<section class="bouquets-a bande"><div class="ba-tete">' + titre('Les bouquets', t) + '<div class="ba-droite monte"><p class="chapo">' + c + '</p>' +
      '<div class="actions"><a class="bt plein" href="#composer">Composer le vôtre</a><a class="bt" href="#bouquets">Tous les bouquets</a></div></div></div>' +
      mur(9) + (n > 9 ? '<p class="note monte"><a href="#bouquets">Les ' + (n - 9) + ' autres créations, sur la page Bouquets</a></p>' : '') + '</section>';
  }

  function parole() {
    if (!F.description) return '';
    return '<section class="parole bande"><blockquote class="monte"><p>« ' + e(F.description) + ' »</p>' +
      (PRENOM ? '<footer>' + e(PRENOM) + ', fleuriste' + (VILLE ? ' à ' + e(VILLE) : '') + '</footer>' : '') + '</blockquote></section>';
  }

  // les fleurs du souvenir : chaque photo porte le nom de la fleur qu'elle montre
  var SOUV = [['Lys', 'Lilium', ['adieu-03', 'deuil-01', 'deuil-02']], ['Roses blanches', 'Rosa', ['deuil-03', 'adieu-01']], ['Orchidées', 'Phalaenopsis', ['adieu-04', 'adieu-05']],
    ['Chrysanthèmes', 'Chrysanthemum', ['adieu-06', 'adieu-07', 'adieu-08']], ['Arums', 'Zantedeschia', ['adieu-10']], ['Renoncules blanches', 'Ranunculus', ['adieu-02']]]
    .map(function (x, i) { var a = x[2].filter(existe); return a.length ? { n: x[0], lat: x[1], k: a[(G + i) % a.length] } : null; }).filter(Boolean);
  // les occasions : de grandes salles, chacune sa lumière
  function salons() {
    var S = [
      { id: 'composer', occ: 'Un anniversaire', nom: 'Offrir', mot: 'Un anniversaire, un merci, une naissance, un amour : dites pour qui, on compose pour elle, pour lui.', va: 'Composer un bouquet à offrir', k: pool('offrir', 0) || pool('macro', 0), d: pool('offrir', 1) || pool('macro', 2) },
      { id: 'evenements', nom: 'Les mariages', mot: 'Le bouquet de la mariée, l’arche, les tables, la voiture : les fleurs d’un grand jour, à vos couleurs et à votre saison.', va: 'Préparer le jour J', k: pool('mariee', 0) || pool('mariage', 0), d: pool('mariage', 0) },
      { id: 'deuil', nom: 'Le deuil', mot: 'Gerbes, couronnes, compositions : des fleurs pour accompagner, préparées avec soin et sans hâte.', va: 'Fleurs de deuil', k: pool('deuil', 0), cls: 'salon-deuil', petits: SOUV.filter(function (x) { return x.k !== pool('deuil', 0); }).slice(0, 3) },
      { id: 'bouquets', nom: 'Pour la maison', mot: 'La table du dimanche, l’entrée, le bureau : des fleurs de saison qui changent avec les semaines.', va: 'Voir les bouquets', k: pool('sombre', 11), d: pool('macro', 1) }
    ];
    return '<section class="salons">' + '<div class="bande salons-tete">' + titre('Les occasions', 'Pour offrir, pour fêter, <i>pour se souvenir</i>') + '</div>' +
      S.map(function (s, i) {
        return '<article class="salon' + (i % 2 ? ' inv' : '') + (s.d ? ' avec-detail' : '') + (s.cls ? ' ' + s.cls : '') + '">' +
          '<a class="salon-lien" href="#' + s.id + '"' + (s.occ ? ' data-occ="' + e(s.occ) + '"' : '') + ' aria-label="' + e(s.nom) + '">' +
          clair(s.k, 'salon-ph', null, '(max-width: 760px) 100vw, 66vw') +
          (s.d ? '<span class="salon-detail" aria-hidden="true">' + img(s.d, '(max-width: 760px) 40vw, 20vw') + '</span>' : '') +
          '<span class="salon-texte monte"><span class="salon-nom">' + s.nom + '</span><span class="salon-mot">' + s.mot + '</span><span class="salon-va">' + s.va + '</span></span></a>' +
          (s.petits && s.petits.length ? '<div class="salon-petits">' + s.petits.map(function (x) { return clair(x.k, 'petit-tab', cartel(x.n, '<em>' + x.lat + '</em>'), '(max-width: 760px) 33vw, 16vw'); }).join('') + '</div>' : '') + '</article>';
      }).join('') + '</section>';
  }

  // la nature morte du mois : les fleurs de saison, posées ensemble dans la même ombre
  var NM_PLACES = [[40, 48, 60], [66, 36, 46], [70, 68, 40], [28, 70, 38]];
  function natureMorte() {
    return '<section class="nm bande"><div class="nm-grille"><div class="nm-scene" aria-hidden="true"><span class="nm-table"></span>' +
      SAISON.map(function (f, i) { var p = NM_PLACES[i]; return '<span class="nm-f f' + i + '" style="left:' + p[0] + '%;top:' + p[1] + '%;width:' + p[2] + '%">' + img(f.k1, '(max-width: 760px) 70vw, 30vw', f.nom) + '</span>'; }).join('') +
      '</div><div class="nm-texte">' + titre('La saison', 'Nature morte <i>' + (/^[aeiouy]/.test(MOIS[AUJ.getMonth()]) ? 'd’' : 'de ') + MOIS[AUJ.getMonth()] + '</i>') +
      '<p class="chapo monte">Les fleurs du mois, telles qu’elles arrivent du marché et des producteurs. ' + e(NOM) + ' vous dira ce qui est là cette semaine.</p>' +
      '<ul class="nm-liste monte">' + SAISON.map(function (f) { return '<li><b>' + f.nom + '</b><span><em>' + f.lat + '</em>, ' + f.quand + '</span></li>'; }).join('') + '</ul>' +
      '<div class="actions monte"><button type="button" class="bt plein nm-prendre">Les mettre dans mon bouquet</button></div></div></div></section>';
  }

  function commander() {
    var f = prochainesFetes(1)[0];
    var L = [['#composer', 'Composer en ligne', 'les fleurs, la teinte, le papier : la demande part de votre téléphone']];
    if (TEL_L) L.push([TEL_L, 'Appeler', e(TEL)]);
    else if (F.mail) L.push(['mailto:' + e(F.mail), 'Écrire', e(F.mail)]);
    L.push(['#boutique', 'Passer à la boutique', ADR ? e(ADR) : 'l’adresse et les horaires']);
    return '<section class="cmd bande"><div class="cmd-grille"><div>' + titre('Commander', 'Un bouquet pour demain, <i>ou pour samedi</i>') +
      (f ? '<p class="cmd-fete monte">Prochaine fête à fleurs : <b>' + f[0] + '</b>, ' + JOURS[f[1].getDay()] + ' ' + f[1].getDate() + (f[1].getDate() === 1 ? 'er' : '') + ' ' + MOIS[f[1].getMonth()] + ', ' + dans(f[3]) + '.</p>' : '') +
      '</div><nav class="cmd-liste" aria-label="Commander">' + L.map(function (l) {
        return '<a class="cmd-l monte" href="' + l[0] + '"><span class="cmd-nom">' + l[1] + '</span><span class="cmd-mot">' + l[2] + '</span><span class="cmd-fl" aria-hidden="true">→</span></a>';
      }).join('') + '</nav></div></section>';
  }

  function venir() {
    var k = persoOu('atelier', 0);
    var it = F.adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(F.adresse + ' ' + (F.cp || '') + ' ' + VILLE) : '';
    var auj = HOR ? plages(AUJ.getDay()) : null;
    return '<section class="venir">' + clair(k, 'venir-ph', null, '100vw') + '<div class="venir-texte"><p class="sur monte">Venir</p><p class="adresse monte">' +
      (F.adresse ? e(F.adresse) + '<span>' + e((F.cp ? F.cp + ' ' : '') + VILLE) + '</span>' : e(VILLE) + '<span>' + (F.cp ? e(F.cp) : '') + '</span>') + '</p>' +
      (ET ? '<p class="etat monte ' + (ET.ouvert ? 'ouvert' : '') + '">' + e(ET.txt) + '</p>' : '') +
      (auj ? '<p class="venir-auj monte">Aujourd’hui : ' + (auj.length ? auj.map(function (p) { return hh(p[0]) + ' à ' + hh(p[1]); }).join(', ') : 'fermé') + '</p>' : '') +
      (F.communes && F.communes.length ? '<p class="venir-auj monte">Livraison à ' + e(liste(F.communes)) + '</p>' : '') +
      '<div class="actions monte">' + (it ? '<a class="bt plein" href="' + e(it) + '" target="_blank" rel="noopener">L’itinéraire</a>' : '') + '<a class="bt" href="#boutique">Horaires et contact</a></div></div></section>';
  }

  function horairesHtml() {
    if (!HOR) return '<p class="vide-txt">Ici, <i>vos horaires</i> : jour par jour, et ce qui change en été.</p>';
    var j0 = AUJ.getDay();
    return '<ul class="horaires">' + [1, 2, 3, 4, 5, 6, 0].map(function (j) {
      var pl = plages(j);
      return '<li' + (j === j0 ? ' class="auj"' : '') + '><span>' + maj(JOURS[j]) + '</span><span>' + (pl.length ? pl.map(function (p) { return hh(p[0]) + ' à ' + hh(p[1]); }).join(', ') : 'fermé') + '</span></li>';
    }).join('') + '</ul><p class="petit">Horaires à confirmer auprès de la boutique.</p>';
  }

  /* --- BOUQUETS --- */
  function creations() {
    if (PERSO.length < 2) return '';
    return '<section class="bouquets-a bande">' + titre('Les créations', 'Sorties de <i>l’atelier</i>') + '<div class="mur-nuit"><span class="mur-rayon" aria-hidden="true"></span><div class="mur-cols">' +
      PERSO.map(function (k, i) { return tableau(k, i, null); }).join('') + '</div></div></section>';
  }
  function pageBouquets() {
    var ECR = [
      ['Champêtre', 'Des tiges libres, des fleurs du jardin, des herbes : comme cueilli le matin même, et pourtant pensé tige par tige.', pool('sombre', 7)],
      ['Rond et serré', 'Le bouquet classique, généreux, tenu court : il se pose dans un vase sans qu’on ait à y toucher.', pool('macro', 2)],
      ['Haut et graphique', 'Quelques grandes tiges, des feuillages, du vide autour : un bouquet qui se regarde comme une sculpture.', pool('sombre', 8)],
      ['Monochrome', 'Une seule couleur en plusieurs fleurs : tout blanc, tout rouge, tout pêche. Le plus simple, et souvent le plus fort.', pool('macro', 3)]
    ];
    var F3 = prochainesFetes(3);
    return '<div class="entete-page bande">' + titre('Les bouquets', 'Chaque bouquet, <i>une nature morte</i> qui vit') +
      '<p class="chapo monte">Des fleurs de saison, choisies une à une au marché et chez les producteurs, puis composées pour vous : pour offrir, pour la maison, pour dire merci.</p></div>' +
      clair(pool('sombre', 10), 'large', cartel('Bouquet de saison', 'la lumière du soir sur la table'), '100vw') + creations() +
      '<section class="ecritures bande">' + titre('Quatre écritures', 'Une même fleur, <i>quatre façons</i> de la dire') +
      ECR.map(function (x, i) {
        return '<div class="ecriture ' + (i % 2 ? 'inv' : '') + '">' + clair(x[2], '', null, '(max-width: 760px) 100vw, 46vw') +
          '<div class="ecriture-texte monte"><h3>' + x[0] + '</h3><p>' + x[1] + '</p></div></div>';
      }).join('') + '</section>' +
      '<section class="tenir bande">' + titre('Pour qu’il tienne', 'Trois gestes, <i>et il vous dira merci</i>') +
      '<p class="prose monte"><em>De l’eau fraîche,</em> changée tous les deux jours, dans un vase bien propre. <em>Les tiges recoupées</em> en biais, d’un ou deux centimètres, avec un couteau qui coupe net. <em>Loin du soleil, du radiateur et de la corbeille de fruits,</em> qui font faner plus vite. Chaque bouquet part avec son conseil.</p></section>' +
      '<section class="fetes bande">' + titre('Offrir', 'Les prochaines <i>fêtes à fleurs</i>') + '<div class="fetes-liste">' +
      F3.map(function (f) {
        var fk = phFete(f[4]);
        return '<div class="fete monte">' + (fk ? '<figure class="fete-ph clair"><div class="toile">' + img(fk, '(max-width: 760px) 60vw, 22vw', f[0]) + '<span class="voile" aria-hidden="true"></span></div></figure>' : '') + '<p class="fete-date">' + f[1].getDate() + (f[1].getDate() === 1 ? '<sup>er</sup>' : '') + ' ' + MOIS[f[1].getMonth()] + '</p><p class="fete-nom">' + f[0] + '</p><p class="fete-dans">' + maj(JOURS[f[1].getDay()]) + ', ' + dans(f[3]) + '</p><p class="fete-mot">' + f[2] + '</p></div>';
      }).join('') + '</div><p class="cta monte"><a class="bt plein" href="#composer">Composer le sien</a></p></section>';
  }

  /* --- MARIAGES ET ÉVÉNEMENTS --- */
  function pageEvenements() {
    var LISTE = [['Le bouquet de la mariée', 'et ses boutonnières'], ['La cérémonie', 'l’arche, l’allée, l’église ou la mairie'], ['Les tables', 'centres de table, chemins, petits vases'],
      ['La voiture', 'et les cheveux, les poignets, les témoins'], ['Les fêtes', 'anniversaires, baptêmes, dîners'], ['Les entreprises', 'lancements, vitrines, accueils, réceptions']];
    var h0 = HARMO[0];
    return '<div class="entete-page bande">' + titre('Mariages et événements', 'Le jour J, <i>mis en lumière</i>') +
      '<p class="chapo monte">Le bouquet de la mariée, l’arche, les tables, la voiture : les fleurs d’un grand jour se pensent ensemble, à vos couleurs, à votre saison, à votre lieu. Le plus souvent en blanc, ivoire ou poudré : pivoines, roses de jardin, renoncules, gypsophile.</p></div>' +
      clair(pool('mariage', 1), 'large', cartel('Une table, le soir', 'fleurs et bougies'), '100vw') +
      '<section class="fleurir bande">' + titre('Ce que l’on fleurit', 'Du premier bouquet <i>à la dernière table</i>') +
      '<div class="fl-tabs">' + [[pool('mariee', 1), 'Le bouquet de la mariée', 'blanc, ivoire ou poudré'], [pool('boutonniere', 0), 'La boutonnière', 'pour le marié et les témoins'], [pool('mariage', 2), 'Les tables', 'aux bougies']].filter(function (x) { return x[0]; })
        .map(function (x, i) { return clair(x[0], 'fl-tab t' + i, cartel(x[1], x[2]), '(max-width: 760px) 100vw, 30vw'); }).join('') + '</div>' +
      '<ul class="index monte">' + LISTE.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="nuancier bande" id="nuancier">' + titre('Le nuancier', 'Choisissez <i>votre lumière</i>') +
      '<div class="nu-grille"><div class="nu-toile"><figure class="clair nu-fig"><div class="toile">' +
      HARMO.map(function (h, i) { return '<div class="nu-ph' + (i ? '' : ' on') + '" data-h="' + h.id + '">' + img(h.k, '(max-width: 760px) 100vw, 55vw') + '</div>'; }).join('') +
      '<span class="voile" aria-hidden="true"></span></div><figcaption class="cartel"><b class="nu-titre">' + h0.nom + '</b><span class="illu">photo d’illustration</span></figcaption></figure></div>' +
      '<div class="nu-choix"><p class="nu-q">Quelle harmonie pour votre jour ?</p><div class="nu-boutons" role="radiogroup" aria-label="Harmonie">' +
      HARMO.map(function (h, i) { return '<button type="button" role="radio" aria-checked="' + (i ? 'false' : 'true') + '" data-h="' + h.id + '"><span class="pastille" style="background:' + h.c + '"></span>' + h.nom + '</button>'; }).join('') +
      '</div><p class="nu-mots">' + h0.mots + '</p><div class="nu-actions"></div></div></div></section>' +
      '<section class="facon bande">' + titre('La façon de travailler', 'Lentement, <i>et ensemble</i>') +
      '<div class="facon-grille">' + clair(pool('mariee', 2) || pool('mariage', 0), 'facon-ph', null, '(max-width: 760px) 100vw, 40vw') +
      '<div class="prose-col monte"><p><em>D’abord, une rencontre.</em> Vous racontez le lieu, la saison, les couleurs, la robe, le nombre de tables. On regarde des photos, on parle des fleurs qui seront là ce mois-là.</p>' +
      '<p><em>Puis, une proposition.</em> Les fleurs, les quantités, le prix : tout est écrit, et se reprend autant de fois qu’il le faut.</p>' +
      '<p><em>Le jour venu,</em> les fleurs arrivent fraîches, l’arche se monte, les tables se dressent. Vous n’avez qu’à vous marier.</p></div></div></section>';
  }

  /* --- DEUIL --- */
  function pageDeuil() {
    var C = [['Le bouquet', 'pour la maison, pour la famille'], ['La gerbe', 'portée ou posée'], ['La couronne', 'ronde, fleurie ou feuillue'], ['Le dessus de cercueil', 'une composition longue et basse'],
      ['Le coussin, le cœur', 'des formes qui disent l’attachement'], ['La plante', 'qui reste, après']];
    return '<section class="deuil bande"><div class="deuil-col">' + titre('Le deuil', 'Quand les mots <i>manquent</i>') +
      '<p class="chapo monte">Des fleurs pour accompagner, préparées avec soin et sans hâte. Dites simplement ce que vous souhaitez : on s’occupe du reste, avec délicatesse.</p>' +
      '<ul class="index seul monte">' + C.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul>' +
      '<p class="prose monte">La livraison au funérarium, à l’église, au cimetière ou à la maison se prévoit ensemble, par téléphone : le jour, l’heure, le mot sur le ruban.</p>' +
      (TEL ? '<p class="tel-grand monte"><a href="' + TEL_L + '">' + e(TEL) + '</a><span>Un appel suffit, à toute heure d’ouverture.</span></p>' : '') +
      '</div>' + clair(pool('deuil', 1) || pool('deuil', 0), 'deuil-ph', cartel('Fleurs blanches', 'pour se souvenir'), '(max-width: 760px) 100vw, 44vw') + '</section>' +
      '<section class="souvenir bande">' + titre('Les fleurs du souvenir', 'Des fleurs blanches, <i>le plus souvent</i>') +
      '<p class="chapo monte">Le blanc, le crème, un vert tendre : ce sont les couleurs que l’on choisit le plus pour dire au revoir. Les fleurs préférées de la personne ont aussi toute leur place : dites-le simplement.</p>' +
      '<div class="souv-mur">' + SOUV.filter(function (x) { return x.k !== (pool('deuil', 1) || pool('deuil', 0)); }).slice(0, 5).map(function (x, i) { return clair(x.k, 'souv t' + i, cartel(x.n, '<em>' + x.lat + '</em>'), '(max-width: 760px) 50vw, 20vw'); }).join('') + '</div>' +
      '<p class="cta monte"><a class="bt plein" href="#composer" data-occ="Un deuil">Préparer une demande</a></p></section>';
  }

  /* --- COMPOSER --- */
  var CHOIX = { fleurs: [], teinte: 'Comme sur le tableau', taille: 'Moyen', papier: 'Kraft', forme: 'Une gerbe', occasion: 'Pour le plaisir', jour: '', mode: 'À retirer à la boutique', mot: '', qui: '' };
  ['rose', 'pivoine', 'feuillage'].forEach(function (id) { if (fleur(id)) CHOIX.fleurs.push(id); });
  if (CHOIX.fleurs.length < 2) CHOIX.fleurs = FLEURS.slice(0, 3).map(function (f) { return f.id; });
  function pastilles(nom, opts) {
    return '<div class="pastilles" role="radiogroup" data-choix="' + nom + '">' + opts.map(function (o) {
      return '<button type="button" role="radio" aria-checked="' + (CHOIX[nom] === o) + '" data-v="' + e(o) + '">' + e(o) + '</button>';
    }).join('') + '</div>';
  }
  function pageComposer() {
    var min = AUJ.toISOString().slice(0, 10);
    return '<section class="composer bande">' + titre('Composer', 'Votre bouquet, <i>comme un tableau</i>') +
      '<p class="chapo monte">Choisissez les fleurs : elles viennent se poser dans le tableau. La demande s’écrit toute seule, et vous l’envoyez depuis votre téléphone. ' + e(NOM) + ' vous répond avec le prix et la date.</p>' +
      '<div class="atelier-c"><div class="c-gauche"><figure class="c-tableau"><div class="baguette"><div class="c-toile" aria-live="polite"><span class="c-table" aria-hidden="true"></span></div></div>' +
      '<figcaption class="cartel c-cartel"><b></b><span></span><span class="illu">photos d’illustration, le bouquet suit vos choix</span></figcaption></figure></div>' +
      '<form class="c-form" onsubmit="return false"><fieldset><legend>Pour quoi ?</legend><select class="c-occ" aria-label="L’occasion">' + ['Pour le plaisir', 'Un anniversaire', 'Un remerciement', 'Une naissance', 'Un amour', 'Un deuil', 'Un mariage', 'Une fête'].map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select><p class="petit c-occ-mot"></p></fieldset>' +
      '<fieldset><legend>Les fleurs <span class="c-compte"></span></legend><div class="c-fleurs">' +
      FLEURS.map(function (f) {
        return '<button type="button" class="c-f" aria-pressed="' + (CHOIX.fleurs.indexOf(f.id) >= 0) + '" data-f="' + f.id + '"' + (f.occ ? ' hidden' : '') + '><span class="c-f-ph">' + img(f.k1, '90px', f.nom) + '</span><span class="c-f-nom">' + f.nom + '</span></button>';
      }).join('') + '</div><p class="petit">Jusqu’à cinq fleurs. Le reste, on vous le proposera selon les arrivages.</p></fieldset>' +
      '<fieldset><legend>La teinte</legend>' + pastilles('teinte', ['Comme sur le tableau', 'Blanc et vert', 'Poudré', 'Vif', 'Profond', 'Solaire']) + '</fieldset>' +
      '<fieldset><legend>La taille</legend>' + pastilles('taille', ['Petit', 'Moyen', 'Généreux']) + '</fieldset>' +
      '<fieldset class="c-papier"><legend>Le papier</legend>' + pastilles('papier', ['Kraft', 'Papier de soie', 'Papier noir', 'À votre idée']) + '</fieldset>' +
      '<fieldset class="c-forme" hidden><legend>La composition</legend>' + pastilles('forme', ['Une gerbe', 'Une couronne', 'Un coussin', 'Un dessus de cercueil', 'Un bouquet']) + '</fieldset>' +
      '<fieldset class="duo"><div><legend>Le jour</legend><input type="date" class="c-jour" min="' + min + '" aria-label="Le jour"></div><div><legend>Retrait ou livraison</legend>' + pastilles('mode', ['À retirer à la boutique', 'En livraison']) + '</div></fieldset>' +
      '<fieldset class="c-mot-f"><legend class="c-mot-l">Le mot sur la carte</legend><textarea class="c-mot" rows="2" maxlength="220" placeholder="Quelques mots, ou rien du tout"></textarea></fieldset>' +
      '<fieldset><legend>Votre prénom</legend><input type="text" class="c-qui" maxlength="60" autocomplete="given-name" placeholder="Pour signer la demande"></fieldset>' +
      '<div class="c-message"><p class="c-message-titre">Votre demande</p><p class="c-texte"></p></div><div class="c-envoi"></div>' +
      '<p class="petit">Rien n’est envoyé tout seul : le message s’ouvre sur votre téléphone, vous le relisez, vous l’envoyez. Aucun paiement ici.</p></form></div></section>';
  }

  /* --- LA BOUTIQUE --- */
  function pageBoutique() {
    var liens = [];
    if (TEL_L) liens.push('<a href="' + TEL_L + '">Appeler, ' + e(TEL) + '</a>');
    if (F.sms) liens.push('<a href="' + lienSms('Bonjour, ') + '">Envoyer un SMS</a>');
    if (F.mail) liens.push('<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>');
    if (F.facebook) liens.push('<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>');
    if (F.instagram) liens.push('<a href="' + e(/^http/.test(F.instagram) ? F.instagram : 'https://instagram.com/' + F.instagram.replace('@', '')) + '" target="_blank" rel="noopener">Instagram</a>');
    return '<section class="boutique bande"><div class="b-texte">' + titre('La boutique', F.adresse ? 'Poussez <i>la porte</i>' : 'Venir <i>' + e(ville2(VILLE)) + '</i>') +
      '<p class="adresse monte">' + (F.adresse ? e(F.adresse) + '<span>' + e((F.cp ? F.cp + ' ' : '') + VILLE) + '</span>' : e(VILLE) + '<span>Ici, <i>votre adresse</i></span>') + '</p>' +
      (ET ? '<p class="etat monte ' + (ET.ouvert ? 'ouvert' : '') + '">' + e(ET.txt) + '</p>' : '') +
      '<div class="b-cols"><div class="monte"><h3>Les horaires</h3>' + horairesHtml() + '</div><div class="monte"><h3>Nous joindre</h3><ul class="liens">' + liens.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
      (F.communes && F.communes.length ? '<h3>On livre aussi à</h3><p class="communes">' + e(liste(F.communes)) + '</p>' : '<h3>La livraison</h3><p class="communes">Ici, <i>les communes livrées</i> autour ' + e(ville2(VILLE)) + '.</p>') +
      '</div></div></div>' + cadre(persoOu('atelier', 2), 'b-cadre', PERSO.length ? null : cartel('La boutique', 'en attendant la vôtre')) + '</section>';
  }

  function pied() {
    var proposees = ['Les plantes et les pots', 'L’abonnement floral des entreprises', 'Les ateliers d’art floral', 'Les fleurs séchées', 'La galerie des mariages', 'La livraison, commune par commune'];
    return '<footer class="pied"><div class="pied-haut"><p class="pied-nom">' + e(NOM) + '</p><p class="pied-metier">' + e(METIER) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</p>' +
      '<nav class="pied-nav">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav></div>' +
      '<div class="pied-pages"><p>Ce site peut avoir autant de pages que vous le souhaitez. Par exemple :</p><ul>' + proposees.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' +
      '<div class="pied-bas"><p class="credits">Photos d’illustration (Pexels), à remplacer par les vôtres : ' + e((F.credits || []).join(', ')) + '.</p>' +
      '<p class="pied-kz">Site créé par ' + KZ + '</p></div>' +
      '<p class="prospect-bas">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>';
  }

  /* ---------- écriture ---------- */
  var appel = btAppel('fin');
  // typographie française : espace insécable avant ? ! : ; » et après «, dans le texte seulement
  function typo(h) { return h.replace(/>([^<]+)</g, function (m, t) { return '>' + t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ') + '<'; }); }
  D.body.insertAdjacentHTML('afterbegin', typo(
    '<div class="apercu"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' + KZ + '</div>' +
    '<header class="tete"><a class="logo" href="#accueil" data-lien="accueil"><span class="logo-nom">' + e(NOM) + '</span><span class="logo-sous">' + e(METIER) + '</span></a>' +
    '<nav class="nav" aria-label="Menu">' + nav() + '</nav><div class="tete-d"><a class="bt plein petit-bt" href="#composer" data-lien="composer">Composer</a>' + (appel ? appel.replace('class="bt fin"', 'class="bt fin petit-bt appel-tete"') : '') +
    '<button class="burger" type="button" aria-expanded="false" aria-controls="menu-tel">Menu</button></div></header>' +
    '<main>' +
    '<div class="page" data-page="accueil">' + heros() + bouquetsAccueil() + parole() + salons() + natureMorte() + commander() + venir() + '</div>' +
    '<div class="page" data-page="bouquets" hidden>' + pageBouquets() + '</div>' +
    '<div class="page" data-page="evenements" hidden>' + pageEvenements() + '</div>' +
    '<div class="page" data-page="deuil" hidden>' + pageDeuil() + '</div>' +
    '<div class="page" data-page="composer" hidden>' + pageComposer() + '</div>' +
    '<div class="page" data-page="boutique" hidden>' + pageBoutique() + '</div>' +
    '</main>' + pied() +
    '<div class="menu-tel" id="menu-tel" hidden><nav>' + PAGES.map(function (p) { return '<a href="#' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' + (appel ? '<div class="menu-tel-bas">' + appel + '</div>' : '') + '</div>' +
    '<div class="lueur" aria-hidden="true"></div><div class="passe" aria-hidden="true"><span class="passe-ombre"></span><p class="passe-nom"></p></div>' +
    (bonjour ? '<div class="bonjour" aria-label="Bienvenue"><span class="bj-fente" aria-hidden="true"></span><figure class="bj-fleur"><div class="toile">' + img(HEROS_K, '60vw', '', true) + '<span class="voile"></span></div></figure>' +
      '<div class="bj-textes"><p class="bj-mot">Bonjour' + (PRENOM ? ' ' + e(PRENOM) : '') + ',</p><p class="bj-nom">voici le site de <b>' + e(NOM) + '</b>, ' + 'fleuriste' + (VILLE ? ' à ' + e(VILLE) : '') + '</p></div></div>' : '')));

  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (!CALME && W.Lenis) {
    lenis = new W.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(performance.now());
  }
  function haut(imm) { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else W.scrollTo(0, 0); }

  /* ---------- la lumière au défilement : un voile d'ombre glisse et découvre la photo ---------- */
  var CL = [], vis = new Set(), vh = innerHeight, tete = $('.tete'), colle = false, lueur = $('.lueur'), lueurP = -1;
  function geo() {
    vh = innerHeight;
    var y = W.scrollY;
    CL.forEach(function (c) { var r = c.el.getBoundingClientRect(); c.top = r.top + y; c.h = r.height; });
  }
  function eclaire(y) {
    vis.forEach(function (c) {
      var p = c.bal ? (y + vh - c.top) / (c.h + vh * 0.6) : (y + vh * 1.06 - c.top) / (vh * 0.5);
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      p = p * p * (3 - 2 * p);
      if (Math.abs(p - c.p) > 0.002) { c.p = p; c.el.style.setProperty('--l', p.toFixed(3)); }
    });
    if (lueur) { var dh = D.documentElement.scrollHeight - vh, sp = dh > 0 ? y / dh : 0; if (Math.abs(sp - lueurP) > 0.001) { lueurP = sp; lueur.style.setProperty('--sp', sp.toFixed(4)); } }
    var c2 = y > 30;
    if (c2 !== colle) { colle = c2; tete.classList.toggle('colle', c2); }
  }
  var ioC = new IntersectionObserver(function (es) {
    es.forEach(function (x) { var c = x.target._c; if (x.isIntersecting) vis.add(c); else vis.delete(c); });
    eclaire(lenis ? lenis.animatedScroll : W.scrollY);
  }, { rootMargin: '15% 0px 15% 0px' });
  $$('.clair:not(.intro), .mur-nuit').forEach(function (el) {
    var c = { el: el, top: 0, h: 0, p: -1, bal: el.classList.contains('mur-nuit') }; el._c = c; CL.push(c);
    if (CALME) el.style.setProperty('--l', 1); else ioC.observe(el);
  });
  if (lenis) lenis.on('scroll', function (l) { eclaire(l.animatedScroll); });
  else W.addEventListener('scroll', function () { eclaire(W.scrollY); }, { passive: true });

  // titres, textes et cadres qui arrivent lentement
  var ioM = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); ioM.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  function observeMonte(r) { $$('.monte:not(.vu), .cadre:not(.vu):not(.intro), .tab:not(.vu), .nm-scene:not(.vu), .salon-detail:not(.vu)', r).forEach(function (el) { ioM.observe(el); }); }

  /* ---------- le mur : les tableaux répartis dans la colonne la plus courte ---------- */
  var nColMur = 0;
  function rangeMurs() {
    var n = innerWidth <= 980 ? 2 : 3;
    if (n === nColMur) return; nColMur = n;
    $$('.mur-cols').forEach(function (m) {
      var tabs = $$('.tab', m).sort(function (a, b) { return a._i - b._i; });
      m.innerHTML = '';
      var cols = [], hs = [];
      for (var i = 0; i < n; i++) { var c = D.createElement('div'); c.className = 'mur-col'; m.appendChild(c); cols.push(c); hs.push(i === 1 ? .18 : 0); }
      tabs.forEach(function (t) {
        var j = 0; for (var i = 1; i < n; i++) if (hs[i] < hs[j] - .01) j = i;
        cols[j].appendChild(t); hs[j] += parseFloat(t.getAttribute('data-hh')) || 1.3;
      });
    });
  }
  $$('.tab').forEach(function (t, i) { t._i = i; });
  rangeMurs();

  /* ---------- le nom ---------- */
  function ajusteTout() { $$('.nom-ajuste').forEach(function (h) { if (h.offsetParent) ajusteNom(h); }); }

  /* ---------- pages ---------- */
  var courante = 'accueil', enCours = false;
  function montre(id) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('ici', a.getAttribute('data-lien') === id); });
    courante = id;
    haut();
    ajusteTout();
    geo();
    var pg = $('.page[data-page="' + id + '"]');
    observeMonte(pg);
    $$('.clair.intro', pg).forEach(function (el) { el.classList.add('allume'); });
    eclaire(0);
    D.title = (id === 'accueil' ? '' : nomPage[id] + ', ') + (F.titre || NOM);
  }
  function aller(id, sansOmbre) {
    if (!nomPage[id]) id = 'accueil';
    fermeMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else W.scrollTo(0, 0); return; }
    if (CALME || sansOmbre) { montre(id); return; }
    if (enCours) return;
    enCours = true;
    var pa = $('.passe');
    $('.passe-nom', pa).textContent = nomPage[id];
    pa.classList.remove('va'); void pa.offsetWidth; pa.classList.add('va');
    if (lenis) lenis.stop();
    setTimeout(function () { if (lenis) lenis.start(); montre(id); }, 760);
    setTimeout(function () { pa.classList.remove('va'); enCours = false; }, 1700);
  }
  function hashPage() { return (location.hash || '#accueil').slice(1).split('?')[0]; }
  W.addEventListener('hashchange', function () { aller(hashPage()); });
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!nomPage[id]) return;
    ev.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });
  W.addEventListener('popstate', function () { aller(hashPage()); });

  /* ---------- menu du téléphone ---------- */
  var burger = $('.burger'), menu = $('.menu-tel');
  function fermeMenu() { if (!menu.hidden) { menu.classList.remove('ouvert'); burger.setAttribute('aria-expanded', 'false'); burger.textContent = 'Menu'; setTimeout(function () { menu.hidden = true; }, CALME ? 0 : 500); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    if (!menu.hidden) { fermeMenu(); return; }
    menu.hidden = false; void menu.offsetWidth; menu.classList.add('ouvert');
    burger.setAttribute('aria-expanded', 'true'); burger.textContent = 'Fermer';
    if (lenis) lenis.stop();
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermeMenu(); });

  /* ---------- nuancier ---------- */
  var nuAct = $('.nu-actions');
  function nuChoisit(id) {
    var h = HARMO.filter(function (x) { return x.id === id; })[0] || HARMO[0];
    $$('.nu-ph').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-h') === h.id); });
    $$('.nu-boutons button').forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-h') === h.id ? 'true' : 'false'); });
    $('.nu-titre').textContent = h.nom; $('.nu-mots').textContent = h.mots;
    var fig = $('.nu-fig'); fig.classList.remove('rallume'); void fig.offsetWidth; fig.classList.add('rallume');
    var t = 'Bonjour, nous préparons un mariage (ou un événement) et l’harmonie « ' + h.nom + ' » nous plaît. Pourrions-nous prendre rendez-vous pour en parler ? La date : ' + '..., le lieu : ...';
    var l = [];
    if (F.sms) l.push('<a class="bt plein" href="' + e(lienSms(t)) + '">Demander un rendez-vous</a>');
    else if (F.mail) l.push('<a class="bt plein" href="' + e(lienMail('Un mariage, harmonie ' + h.nom, t)) + '">Demander un rendez-vous</a>');
    if (TEL_L) l.push('<a class="bt" href="' + TEL_L + '">Appeler</a>');
    nuAct.innerHTML = l.join('');
  }
  $$('.nu-boutons button').forEach(function (b) { b.addEventListener('click', function () { nuChoisit(b.getAttribute('data-h')); }); });
  nuChoisit(HARMO[0].id);

  /* ---------- compositeur ---------- */
  var toile = $('.c-toile');
  var PLACES = [[50, 42, 64], [27, 33, 48], [73, 34, 48], [31, 62, 44], [69, 63, 44]];
  function dessine() {
    var fl = CHOIX.fleurs.map(fleur).filter(Boolean);
    var fond = fl.filter(function (f) { return f.fond; }), devant = fl.filter(function (f) { return !f.fond; });
    var deja = {};
    $$('.c-fl', toile).forEach(function (n) { deja[n.getAttribute('data-f')] = n; });
    var garde = {};
    function pose(f, x, y, s, z) {
      garde[f.id] = 1;
      var n = deja[f.id];
      if (!n) {
        n = D.createElement('span'); n.className = 'c-fl'; n.setAttribute('data-f', f.id);
        n.innerHTML = img(kFleur(f), '(max-width: 760px) 60vw, 26vw', f.nom);
        toile.appendChild(n);
        void n.offsetWidth;
      }
      n.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + s + '%;z-index:' + z;
      n.classList.add('pose');
    }
    fond.forEach(function (f, i) { pose(f, 50 + (i ? 14 : 0), 46, 104, 1); });
    devant.forEach(function (f, i) { var p = PLACES[i] || PLACES[0]; pose(f, p[0], p[1], p[2] * (devant.length === 1 ? 1.35 : 1), 10 - i); });
    Object.keys(deja).forEach(function (id) {
      if (!garde[id]) { var n = deja[id]; n.classList.remove('pose'); setTimeout(function () { if (!n.classList.contains('pose')) n.remove(); }, CALME ? 0 : 1100); }
    });
    var noms = fl.map(nomFleur);
    $('.c-cartel b').textContent = noms.length ? 'Nature morte aux ' + liste(noms) : 'La toile attend vos fleurs';
    $('.c-cartel span').textContent = [CHOIX.teinte === 'Comme sur le tableau' ? '' : 'teinte ' + CHOIX.teinte.toLowerCase(), 'taille ' + CHOIX.taille.toLowerCase(), CHOIX.papier === 'À votre idée' ? 'papier à votre idée' : CHOIX.papier.toLowerCase()].filter(Boolean).join(', ');
    $('.c-compte').textContent = fl.length + ' sur 5';
    $$('.c-f').forEach(function (b) { b.setAttribute('aria-pressed', CHOIX.fleurs.indexOf(b.getAttribute('data-f')) >= 0 ? 'true' : 'false'); });
    message();
  }
  function nomFleur(f) { return teinteOcc() === 'b' && f.id === 'rose' ? 'roses blanches' : teinteOcc() === 'r' && f.id === 'rose' ? 'roses rouges' : f.min; }
  var MOTS_OCC = { 'Un deuil': 'Des fleurs blanches, le plus souvent : lys, roses blanches, chrysanthèmes, orchidées.', 'Un mariage': 'Blanc, ivoire, poudré : pivoines, roses de jardin, renoncules, gypsophile. Le reste se prépare en rendez-vous.', 'Une naissance': 'Des tons tendres : renoncules, roses poudrées, gypsophile.', 'Un amour': 'Les roses rouges d’abord, ou ses fleurs préférées.' };
  function appliquerOcc() {
    var o = CHOIX.occasion, l = OCC_FL[o], deu = o === 'Un deuil', mar = o === 'Un mariage';
    $$('.c-f').forEach(function (b) {
      var f = fleur(b.getAttribute('data-f')); if (!f) return;
      b.hidden = l ? l.indexOf(f.id) < 0 : !!f.occ;
      var im = $('img', b), k = kFleur(f), oo = ph(k);
      if (im && im.getAttribute('src') !== oo.p) { im.src = oo.p; im.srcset = oo.p + ' 800w, ' + oo.s + ' 1600w'; }
      if (l) { b.parentNode.appendChild(b); }
    });
    if (l) l.forEach(function (id) { var b = $('.c-f[data-f="' + id + '"]'); if (b) b.parentNode.appendChild(b); });
    if (!l) FLEURS.forEach(function (f) { var b = $('.c-f[data-f="' + f.id + '"]'); if (b) b.parentNode.appendChild(b); });
    var permis = FLEURS.filter(function (f) { return l ? l.indexOf(f.id) >= 0 : !f.occ; }).map(function (f) { return f.id; });
    CHOIX.fleurs = CHOIX.fleurs.filter(function (id) { return permis.indexOf(id) >= 0; });
    if (l && CHOIX.fleurs.length < 2) CHOIX.fleurs = l.filter(function (id) { return fleur(id); }).slice(0, 3);
    if (OCC_TEINTE[o]) { CHOIX.teinte = OCC_TEINTE[o]; $$('[data-choix="teinte"] button').forEach(function (x) { x.setAttribute('aria-checked', x.getAttribute('data-v') === CHOIX.teinte ? 'true' : 'false'); }); }
    $$('.c-fl', toile).forEach(function (n) { n.remove(); });
    $$('[data-choix="teinte"] button').forEach(function (x) { x.hidden = (deu || mar) && ['Vif', 'Profond', 'Solaire'].indexOf(x.getAttribute('data-v')) >= 0; });
    $('.c-papier').hidden = deu || mar; $('.c-forme').hidden = !deu;
    $('.c-mot-f').hidden = mar;
    $('.c-mot-l').textContent = deu ? 'Le mot sur le ruban' : 'Le mot sur la carte';
    $('.c-mot').placeholder = deu ? 'À notre ami, avec toute notre affection.' : o === 'Une naissance' ? 'Bienvenue, petite Jeanne !' : o === 'Un amour' ? 'Je t’aime.' : 'Quelques mots, ou rien du tout';
    $('.c-occ-mot').textContent = MOTS_OCC[o] || '';
    $('.composer').classList.toggle('mode-deuil', deu);
    dessine();
  }
  function message() {
    var fl = CHOIX.fleurs.map(fleur).filter(Boolean).map(nomFleur);
    var mar = CHOIX.occasion === 'Un mariage', deu = CHOIX.occasion === 'Un deuil';
    var t = 'Bonjour, ';
    if (mar) t += 'je prépare un mariage et j’aimerais prendre rendez-vous pour parler des fleurs' + (fl.length ? ' (j’aime les ' + liste(fl) + ')' : '') + '.';
    else if (deu) {
      t += 'je voudrais ' + CHOIX.forme.toLowerCase() + ' pour des obsèques, dans les blancs' + (fl.length ? ', avec ' + liste(fl) : '') + '. ';
      if (CHOIX.jour) t += 'Pour le ' + dateLongue(new Date(CHOIX.jour + 'T12:00:00')) + ', ';
      var md = CHOIX.mode === 'En livraison' ? 'à livrer (je vous donne le lieu).' : 'je passe la chercher.';
      t += CHOIX.jour ? md : md.charAt(0).toUpperCase() + md.slice(1);
      if (CHOIX.mot.trim()) t += ' Sur le ruban : « ' + CHOIX.mot.trim() + ' ».';
      t += ' Pouvez-vous me dire si c’est possible, et à quel prix ?';
    }
    else {
      t += 'je voudrais un bouquet ' + CHOIX.taille.toLowerCase() + (fl.length ? ', avec ' + liste(fl) : '') + (CHOIX.teinte !== 'Comme sur le tableau' ? ', teinte ' + CHOIX.teinte.toLowerCase() : '') +
        ', ' + (CHOIX.papier === 'À votre idée' ? 'le papier à votre idée' : 'papier ' + CHOIX.papier.toLowerCase()) + '. ';
      if (CHOIX.occasion !== 'Pour le plaisir') t += 'C’est pour ' + CHOIX.occasion.toLowerCase() + '. ';
      if (CHOIX.jour) t += 'Pour le ' + dateLongue(new Date(CHOIX.jour + 'T12:00:00')) + ', ';
      var m = CHOIX.mode === 'En livraison' ? 'en livraison (je vous donne l’adresse).' : 'à retirer à la boutique.';
      t += CHOIX.jour ? m : m.charAt(0).toUpperCase() + m.slice(1);
      if (CHOIX.mot.trim()) t += ' Le mot sur la carte : « ' + CHOIX.mot.trim() + ' ».';
      t += ' Pouvez-vous me dire si c’est possible, et à quel prix ?';
    }
    t += ' Merci' + (CHOIX.qui.trim() ? ', ' + CHOIX.qui.trim() : '') + '.';
    $('.c-texte').textContent = t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ');
    var l = [];
    if (F.sms) l.push('<a class="bt plein" href="' + e(lienSms(t)) + '">Envoyer par SMS</a>');
    if (F.mail) l.push('<a class="bt' + (F.sms ? '' : ' plein') + '" href="' + e(lienMail(mar ? 'Un mariage' : deu ? 'Des fleurs pour un deuil' : 'Une demande de bouquet', t)) + '">Envoyer par mail</a>');
    if (TEL_L) l.push('<a class="bt" href="' + TEL_L + '">Appeler, ' + e(TEL) + '</a>');
    if (!l.length) l.push('<p class="petit">Ici, votre numéro et votre adresse mail : la demande partira vers vous.</p>');
    $('.c-envoi').innerHTML = l.join('');
  }
  $$('.c-f').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-f'), i = CHOIX.fleurs.indexOf(id);
      if (i >= 0) CHOIX.fleurs.splice(i, 1);
      else { CHOIX.fleurs.push(id); if (CHOIX.fleurs.length > 5) CHOIX.fleurs.shift(); }
      dessine();
    });
  });
  $$('.pastilles').forEach(function (g) {
    g.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      CHOIX[g.getAttribute('data-choix')] = b.getAttribute('data-v');
      $$('button', g).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      dessine();
    });
  });
  $('.c-occ').addEventListener('change', function (ev) { CHOIX.occasion = ev.target.value; appliquerOcc(); });
  $('.c-jour').addEventListener('change', function (ev) { CHOIX.jour = ev.target.value; message(); });
  $('.c-mot').addEventListener('input', function (ev) { CHOIX.mot = ev.target.value; message(); });
  $('.c-qui').addEventListener('input', function (ev) { CHOIX.qui = ev.target.value; message(); });
  dessine();
  function occasion(o) {
    var sel = $('.c-occ'); if (!sel) return;
    CHOIX.occasion = o; sel.value = o; appliquerOcc();
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-occ]');
    if (a) occasion(a.getAttribute('data-occ'));
  }, true);
  var prendre = $('.nm-prendre');
  if (prendre) prendre.addEventListener('click', function () {
    CHOIX.fleurs = SAISON.map(function (f) { return f.id; }).slice(0, 5); dessine();
    if (location.hash !== '#composer') history.pushState(null, '', '#composer');
    aller('composer');
  });

  /* ---------- démarrage ---------- */
  var depart = hashPage();
  function allumeHeros() {
    H.classList.add('lumiere');
    $$('.page[data-page="' + courante + '"] .clair.intro, .page[data-page="' + courante + '"] .cadre.intro').forEach(function (el) { el.classList.add('allume', 'vu'); });
  }
  function demarre() {
    montre(nomPage[depart] ? depart : 'accueil');
    if (!bonjour) { allumeHeros(); return; }
    var bj = $('.bonjour'), fini = false;
    if (lenis) lenis.stop();
    function fin() {
      if (fini) return; fini = true;
      bj.classList.add('fin'); allumeHeros();
      if (lenis) lenis.start();
      setTimeout(function () { bj.remove(); H.classList.remove('bonjour-actif'); }, 1000);
    }
    requestAnimationFrame(function () { bj.classList.add('joue'); });
    setTimeout(fin, 3000);
    bj.addEventListener('click', fin);
    D.addEventListener('keydown', function k() { fin(); D.removeEventListener('keydown', k); });
  }
  var pret = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  var parti = false;
  function go() { if (parti) return; parti = true; demarre(); }
  pret.then(go); setTimeout(go, 1200);
  var tr;
  W.addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(function () { rangeMurs(); ajusteTout(); geo(); eclaire(lenis ? lenis.animatedScroll : W.scrollY); }, 160); });
  W.addEventListener('load', function () { geo(); eclaire(lenis ? lenis.animatedScroll : W.scrollY); });
  // les images qui arrivent changent les hauteurs : on remesure, sans jamais le faire pendant le défilement
  var tg;
  D.addEventListener('load', function (ev) { if (ev.target.tagName === 'IMG') { clearTimeout(tg); tg = setTimeout(function () { geo(); eclaire(lenis ? lenis.animatedScroll : W.scrollY); }, 200); } }, true);
})();
