/* Famille « ongles », DA « Le vernis » (Kazura, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py et LISEZ-MOI.md).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « réduire les animations » du système n'est jamais lu : seul ?calme=1 calme la page. */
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
  function minus(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function graine(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var rnd = (function (g) { return function () { g = (g + 0x6D2B79F5) | 0; var t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })(graine(F.slug || 'kazura'));

  /* Le sceau Kazura (repris de la famille artisans). */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre onglerie';
  var ville = F.ville || '';
  var metier = F.metier || 'Prothésiste ongulaire';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var metierCourt = metier.replace(/\s*à domicile\s*/i, ' ').replace(/\s+/g, ' ').trim();
  var metierLigne = metierCourt + (domicile ? ' à domicile' : '');
  var ouLigne = domicile ? 'autour de ' + ville : 'à ' + ville;
  var prenom = F.prenom || '';
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe);
  var tel = mobile || fixe;
  var mail = F.mail || '';
  var insta = String(F.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, '').replace(/^@/, '');
  var instaUrl = insta ? 'https://www.instagram.com/' + encodeURIComponent(insta) + '/' : '';
  var communes = (F.communes || []).filter(Boolean);
  var horaires = (F.horaires || []).filter(Boolean);
  var PH = F.ph || {};
  var VOS = F.vos || [];

  /* ================= les prestations ================= */
  var P = {
    gel: { t: 'Pose gel', d: 'Le gel est posé sur l’ongle naturel, ou sur une extension pour gagner en longueur, puis durci sous lampe. La forme est sculptée pour vous : des ongles solides, nets et brillants.', tenue: '3 à 4 semaines, puis remplissage', seance: '1 h 30 à 2 h en général', l: ['Pose gel sur ongles naturels', 'Pose gel avec rallongement', 'Couleur ou french en plus'] },
    capsules: { t: 'Capsules', d: 'Une capsule fixée au bout de l’ongle donne tout de suite la longueur, puis une couche de gel la rend solide et invisible. Des ongles longs, même quand les vôtres sont courts.', tenue: '3 à 4 semaines, puis remplissage', seance: 'environ 2 h', l: ['Pose capsules et gel', 'Capsules avec couleur', 'Réparation d’un ongle'] },
    semi: { t: 'Semi-permanent', d: 'Un vernis qui sèche sous lampe : pas d’attente, pas de trace, et un brillant qui ne s’écaille pas. Posé sur vos ongles naturels, sans rallongement.', tenue: '2 à 3 semaines', seance: '45 min à 1 h', l: ['Semi-permanent mains', 'Semi-permanent pieds', 'French ou effet en plus'] },
    remplissage: { t: 'Remplissage', d: 'L’ongle pousse et laisse un espace à la base. On le comble, on reprend la longueur et la forme, on change de couleur si l’envie vous prend, sans tout refaire.', tenue: 'toutes les 3 à 4 semaines', seance: '1 h à 1 h 30', l: ['Remplissage gel', 'Remplissage et nouvelle couleur', 'Remplissage et nail art'] },
    nailart: { t: 'Nail art', d: 'Dessins, french colorée, effet chrome, baby boomer, paillettes : vos ongles deviennent un petit tableau. Venez avec une photo, elle est adaptée à vos ongles et à votre quotidien.', tenue: 'aussi longtemps que la pose', seance: 'selon le motif', l: ['Déco sur un ou deux ongles', 'Déco sur tous les ongles', 'Effet chrome ou baby boomer'] },
    manucure: { t: 'Manucure', d: 'Le soin des mains : limage, cuticules repoussées en douceur, polissage, crème. Avec un vernis classique, ou simplement des ongles nets.', tenue: 'vernis classique : une semaine environ', seance: '30 à 45 min', l: ['Manucure simple', 'Manucure avec vernis', 'Soin des mains complet'] },
    pedicure: { t: 'Beauté des pieds', d: 'Bain, limage, cuticules, pieds adoucis, et la couleur qui va avec les sandales. Un soin esthétique, à ne pas confondre avec les soins d’un pédicure-podologue.', tenue: 'aux pieds, souvent un mois', seance: '45 min à 1 h', l: ['Beauté des pieds', 'Beauté des pieds et semi-permanent', 'Semi-permanent seul'] },
    depose: { t: 'Dépose', d: 'Le gel ou le semi-permanent se retire en douceur, sans arracher ni abîmer l’ongle. Pour faire une pause, ou repartir sur une nouvelle pose.', tenue: 'vos ongles respirent', seance: '20 à 30 min', l: ['Dépose semi-permanent', 'Dépose gel ou capsules', 'Dépose et soin'] }
  };
  var ORDRE_P = ['gel', 'capsules', 'semi', 'remplissage', 'nailart', 'manucure', 'pedicure', 'depose'];
  var presta = (F.prestations || []).filter(function (k) { return P[k]; });
  if (!presta.length) presta = domicile ? ['semi', 'gel', 'remplissage', 'manucure', 'depose'] : ['gel', 'semi', 'remplissage', 'nailart', 'manucure', 'depose'];
  if (/nail\s*art/i.test(metier) && presta.indexOf('nailart') < 0) presta.push('nailart');
  presta = ORDRE_P.filter(function (k) { return presta.indexOf(k) >= 0; });
  var aNailart = presta.indexOf('nailart') >= 0;

  /* Les teintes du nuancier : de vrais noms de vernis, des couleurs franches. */
  var TEINTES = [
    { n: 'Rouge cerise', c: '#C3142F', s: '#6E0616' },
    { n: 'Nude rosé', c: '#DDA597', s: '#AE7466' },
    { n: 'Lilas laiteux', c: '#C9B7E6', s: '#9580C4' },
    { n: 'Vert pistache', c: '#ABCB8A', s: '#6A9150' },
    { n: 'Jaune beurre', c: '#F3DC86', s: '#C9A94A' },
    { n: 'Blanc lacté', c: '#F6F1EC', s: '#D3C8BF' },
    { n: 'Rose bonbon', c: '#F49DB9', s: '#CF6088' },
    { n: 'Bordeaux', c: '#6A0F22', s: '#2C030C' },
    { n: 'Chocolat', c: '#62392A', s: '#2D1810' },
    { n: 'Corail', c: '#F2705A', s: '#BF3F2C' },
    { n: 'Bleu nuit', c: '#22305E', s: '#0A1131' },
    { n: 'Argent', c: '#D3D5DC', s: '#7A7E8A' },
    { n: 'Noir laqué', c: '#1B191F', s: '#000000' }
  ];
  var PAL = H.getAttribute('data-palette') || 'cerise';
  var PAL_T = { cerise: [0, 6, 7, 1, 9, 5], nude: [1, 5, 9, 8, 6, 0], lilas: [2, 6, 10, 5, 1, 3], pistache: [3, 4, 1, 8, 5, 9], beurre: [4, 9, 3, 1, 6, 5], chrome: [11, 12, 7, 5, 2, 0] }[PAL] || [0, 6, 7, 1, 9, 5];
  function clair(hex) { var n = parseInt(hex.slice(1), 16); var r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150; }

  /* ================= les photos ================= */
  var ORDRE_VOS = ['h1', 'g1', 'h2', 'g2', 'g3', 'sal1', 'g4', 'h3', 'g5', 'g6', 'insta', 'g7'];
  var AUX_VOS = {};
  ORDRE_VOS.forEach(function (slot, i) { if (VOS[i]) AUX_VOS[slot] = VOS[i]; });
  function src(slot, petit) {
    if (AUX_VOS[slot]) return AUX_VOS[slot].f;
    var k = PH[slot]; if (!k) return '';
    return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp';
  }
  function img(slot, alt, vite, petit) {
    var s = src(slot, petit); if (!s) return '';
    var grand = AUX_VOS[slot] || petit ? '' : ' srcset="../_commun/photos/' + PH[slot] + '-800.webp 800w, ../_commun/photos/' + PH[slot] + '.webp 1600w" sizes="(max-width: 700px) 90vw, 50vw"';
    return '<img src="' + s + '"' + grand + ' alt="' + e(alt || '') + '"' + (vite ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  /* Un cadre en forme d'ongle (amande, carré, ballerine, rond), avec le reflet qui glisse au défilement. */
  function ongle(slot, forme, cls, alt, vite, petit) {
    var i = img(slot, alt, vite, petit); if (!i) return '';
    return '<figure class="ph ongle-f f-' + forme + ' ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '">' + i + '<span class="refl" aria-hidden="true"></span></figure>';
  }
  function cadre(slot, cls, alt, vite, petit) {
    var i = img(slot, alt, vite, petit); if (!i) return '';
    return '<figure class="ph ' + (cls || '') + (AUX_VOS[slot] ? ' vos' : '') + '">' + i + '<span class="refl" aria-hidden="true"></span></figure>';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });

  /* ================= les formes du vernis ================= */
  /* Les ongles, en repère local : cuticule en (0,0), pointe vers le haut, largeur 100, longueur naturelle 100. */
  var BASE_O = 'M-50,-8 C-50,7 -28,13 0,13 C28,13 50,7 50,-8 ';
  var FORMES = {
    amande: { n: 'Amande', d: BASE_O + 'L50,-52 C50,-92 21,-127 0,-127 C-21,-127 -50,-92 -50,-52 Z' },
    carre: { n: 'Carré', d: BASE_O + 'L50,-102 Q50,-111 41,-111 L-41,-111 Q-50,-111 -50,-102 Z' },
    ballerine: { n: 'Ballerine', d: BASE_O + 'L50,-58 L31,-125 Q29,-131 21,-131 L-21,-131 Q-29,-131 -31,-125 L-50,-58 Z' },
    rond: { n: 'Rond', d: BASE_O + 'L50,-62 C50,-94 27,-111 0,-111 C-27,-111 -50,-94 -50,-62 Z' }
  };
  var ORDRE_F = ['amande', 'carre', 'ballerine', 'rond'];
  var FINITIONS = { brillant: 'Brillant', mat: 'Mat', chrome: 'Chrome', french: 'French' };

  /* Une capsule (un faux ongle de nuancier) dessinée en SVG : teinte, forme et finition. */
  function capsule(t, forme, fin, cls) {
    var id = 'k' + Math.floor(rnd() * 1e9).toString(36);
    var d = FORMES[forme || 'amande'].d;
    var fond = fin === 'french' ? '#F2D9D2' : t.c;
    var s = '<svg class="capsule ' + (cls || '') + '" viewBox="-62 -140 124 160" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + fond + '"/><stop offset="1" stop-color="' + (fin === 'french' ? '#E2BDB3' : t.s) + '"/></linearGradient>' +
      '<clipPath id="' + id + 'c"><path d="' + d + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + 'c)"><rect x="-62" y="-140" width="124" height="160" fill="url(#' + id + 'a)"/>';
    if (fin === 'french') s += '<path d="M-62,-140 L62,-140 L62,-84 C30,-100 -30,-100 -62,-84 Z" fill="' + t.c + '"/>';
    if (fin === 'chrome') s += '<rect x="-62" y="-140" width="124" height="160" fill="url(#g-chrome)" style="mix-blend-mode:soft-light"/><rect x="-62" y="-140" width="124" height="160" fill="url(#g-chrome2)"/>';
    if (fin === 'mat') s += '<rect x="-62" y="-140" width="124" height="160" fill="#fff" opacity=".1"/>';
    else s += '<ellipse cx="-20" cy="-62" rx="9" ry="36" fill="#fff" opacity=".5"/><ellipse cx="17" cy="-98" rx="5" ry="9" fill="#fff" opacity=".55"/>';
    s += '<rect x="-62" y="-140" width="124" height="160" fill="url(#g-bord)"/></g></svg>';
    return s;
  }

  /* Le vernis qui coule : une bande laquée et ses coulures. Le dessin est refait à la largeur réelle de l'élément
     (les gouttes restent rondes à toutes les tailles), avec un tirage propre à chaque coulure : toujours le même pour
     cette prothésiste. « gauche » raccourcit les gouttes de la moitié gauche (pour ne pas passer sur un texte). */
  var nCoul = 0;
  function coulure(cls, n, hauteur, gauche) {
    nCoul++;
    var Hm = hauteur || 150;
    return '<svg class="coulure ' + (cls || '') + '" data-h="' + Hm + '" data-s="' + (graine(F.slug || 'k') + nCoul * 7919) + '"' + (gauche ? ' data-g="1"' : '') +
      ' viewBox="0 0 1000 ' + Math.round(34 + Hm * 1.15) + '" preserveAspectRatio="none" aria-hidden="true"><path d="M0,0 H1000 V34 H0 Z" fill="url(#g-laque-v)"/><g class="cr"></g></svg>';
  }
  function dessinerCoulure(svg) {
    var w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    if (svg._w === w && svg._h === h) return;
    svg._w = w; svg._h = h;
    var Hm = +svg.getAttribute('data-h'), b = 34, Hv = Math.round(b + Hm * 1.15);
    var W = Math.round(Hv * w / h);
    var g = +svg.getAttribute('data-s') >>> 0;
    var r = function () { g = (g + 0x6D2B79F5) | 0; var t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var n = Math.max(3, Math.round(W / 210)), pas = W / n, gouttes = [];
    for (var i = 0; i < n; i++) {
      var gw = 30 + r() * 40, cx = pas * i + pas * (0.25 + r() * 0.5);
      var L = (i % 3 === 1 ? 0.72 : 0.22) * Hm + r() * Hm * 0.3;
      if (svg.getAttribute('data-g') && (cx < W * 0.52 || w < 1180)) L = Math.min(L, Hm * 0.22);
      gouttes.push({ cx: cx, w: gw, L: Math.max(L, gw * 0.95) });
    }
    var f = function (v) { return v.toFixed(1); };
    var d = 'M0,0 L' + W + ',0 L' + W + ',' + b;
    gouttes.slice().reverse().forEach(function (q) {
      var rr = q.w * 0.42, col = q.w * 0.33, y = b + q.L;
      d += ' L' + f(q.cx + q.w * 1.15) + ',' + b;
      d += ' Q' + f(q.cx + q.w * 0.55) + ',' + (b + 1) + ' ' + f(q.cx + col) + ',' + (b + 12);
      d += ' C' + f(q.cx + col) + ',' + f(b + 20) + ' ' + f(q.cx + col) + ',' + f(y - rr * 2) + ' ' + f(q.cx + rr) + ',' + f(y - rr);
      d += ' A' + f(rr) + ',' + f(rr) + ' 0 0 1 ' + f(q.cx - rr) + ',' + f(y - rr);
      d += ' C' + f(q.cx - col) + ',' + f(y - rr * 2) + ' ' + f(q.cx - col) + ',' + f(b + 20) + ' ' + f(q.cx - col) + ',' + (b + 12);
      d += ' Q' + f(q.cx - q.w * 0.55) + ',' + (b + 1) + ' ' + f(Math.max(0, q.cx - q.w * 1.15)) + ',' + b;
    });
    d += ' L0,' + b + ' Z';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hv);
    svg.firstChild.setAttribute('d', d);
    svg.lastChild.innerHTML = gouttes.map(function (q) { return '<ellipse cx="' + f(q.cx - q.w * 0.14) + '" cy="' + f(b + q.L - q.w * 0.5) + '" rx="' + f(q.w * 0.08) + '" ry="' + f(q.w * 0.17) + '" fill="#fff" opacity=".45"/>'; }).join('');
  }
  function dessinerCoulures() { $$('.page.active .coulure, .pied .coulure').forEach(dessinerCoulure); }

  /* Un « swatch » : la trace d'un coup de pinceau chargé de vernis, comme sur un nuancier. */
  function trace(t, cls) {
    var id = 't' + Math.floor(rnd() * 1e9).toString(36);
    var d = 'M46,22 C18,22 4,52 4,100 C4,148 18,178 46,178 L900,182 C944,182 968,170 982,156 L958,146 L992,132 L962,118 L996,102 L964,88 L992,72 L960,58 L984,40 C970,28 944,18 906,18 Z';
    return '<svg class="trace ' + (cls || '') + '" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + t.c + '"/><stop offset=".55" stop-color="' + t.c + '"/><stop offset="1" stop-color="' + t.s + '"/></linearGradient></defs>' +
      '<path d="' + d + '" fill="url(#' + id + ')"/><path d="M60,52 C200,40 520,38 860,46" stroke="#fff" stroke-opacity=".38" stroke-width="14" stroke-linecap="round" fill="none"/>' +
      '<path d="M120,150 C380,158 640,160 880,152" stroke="#000" stroke-opacity=".08" stroke-width="18" stroke-linecap="round" fill="none"/></svg>';
  }

  var DEFS = '<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="g-laque-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--laque)"/><stop offset=".7" style="stop-color:var(--laque)"/><stop offset="1" style="stop-color:var(--laque2)"/></linearGradient>' +
    '<linearGradient id="g-chrome" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#000"/><stop offset=".22" stop-color="#fff"/><stop offset=".42" stop-color="#000"/><stop offset=".62" stop-color="#fff"/><stop offset=".85" stop-color="#222"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
    '<linearGradient id="g-chrome2" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset=".33" stop-color="#fff" stop-opacity="0"/><stop offset=".66" stop-color="#fff" stop-opacity=".35"/><stop offset=".74" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="g-bord" cx=".5" cy=".55" r=".62"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>' +
    '<clipPath id="f-amande" clipPathUnits="objectBoundingBox"><path d="M0,.55 C0,.24 .31,0 .5,0 C.69,0 1,.24 1,.55 L1,.9 C1,.97 .8,1 .5,1 C.2,1 0,.97 0,.9 Z"/></clipPath>' +
    '<clipPath id="f-carre" clipPathUnits="objectBoundingBox"><path d="M0,.07 Q0,0 .09,0 L.91,0 Q1,0 1,.07 L1,.9 C1,.97 .8,1 .5,1 C.2,1 0,.97 0,.9 Z"/></clipPath>' +
    '<clipPath id="f-ballerine" clipPathUnits="objectBoundingBox"><path d="M0,.46 L.19,.035 Q.21,0 .27,0 L.73,0 Q.79,0 .81,.035 L1,.46 L1,.9 C1,.97 .8,1 .5,1 C.2,1 0,.97 0,.9 Z"/></clipPath>' +
    '<clipPath id="f-rond" clipPathUnits="objectBoundingBox"><path d="M0,.5 C0,.16 .22,0 .5,0 C.78,0 1,.16 1,.5 L1,.9 C1,.97 .8,1 .5,1 C.2,1 0,.97 0,.9 Z"/></clipPath>' +
    ORDRE_F.map(function (f) { return '<clipPath id="o-' + f + '"><path d="' + FORMES[f].d + '"/></clipPath>'; }).join('') +
    '</defs></svg>';

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil'], ['carte', 'La carte'], ['nailart', aNailart ? 'Nail art' : 'Inspirations'], ['tenue', 'Tenue et soin'], ['lieu', domicile ? 'À domicile' : 'Le salon'], ['rdv', 'Rendez-vous']];
  var ids = PAGES.map(function (p) { return p[0]; });
  function bt(t, page, cls, extra) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-page-lien="' + page + '"' + (extra || '') + '>' + t + '</a>'; }
  function lab(t, cls) { return '<p class="lab rv ' + (cls || '') + '">' + t + '</p>'; }
  var btTel = tel ? '<a class="bt" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '';
  function titreMots(t) { return t.split(' ').map(function (m, k) { return '<span class="mot" style="--k:' + k + '">' + e(m) + '</span>'; }).join(' '); }
  var CONTENUS = {};
  var teinteDe = function (i) { return TEINTES[PAL_T[i % PAL_T.length]]; };

  /* ---------------- accueil ---------------- */
  var listeP = presta.slice(0, 3).map(function (k) { return minus(P[k].t); });
  var accroche = F.accroche || (listeP.join(', ').replace(/, ([^,]*)$/, ' et $1').replace(/^./, function (c) { return c.toUpperCase(); }) + (domicile
    ? ' : vos ongles faits chez vous, avec tout le matériel, une lampe et des limes neuves.'
    : ' : des ongles nets, brillants et qui tiennent, dans un salon où l’on prend son temps.'));
  var pill = '<p class="pill rv">' + capsule(teinteDe(0), 'amande', PAL === 'chrome' ? 'chrome' : 'brillant', 'pill-o') + '<span><b>' + e(metierLigne) + '</b> ' + e(ouLigne) + '</span></p>';
  var nomH = '<h1 class="t nom brille rv">' + titreMots(nom) + '</h1>';
  var bts = '<div class="bts rv">' + bt('Choisir ma teinte', 'rdv', 'plein') + (btTel || bt('Voir la carte', 'carte')) + '</div>';
  var disp = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
  var heros;
  if (disp === 'b') {
    heros = '<section class="heros hb"><div class="hb-laque laque">' + pill + nomH + '<div class="hb-reflet" aria-hidden="true"></div></div>' + coulure('hb-coul', 8, 170) +
      '<div class="hb-bas"><div class="hb-txt"><p class="accroche rv">' + e(accroche) + '</p>' + bts + '</div>' +
      '<div class="hb-ph">' + ongle('h1', 'amande', 'hb-o1', 'Mains aux ongles vernis', true) + ongle('h2', 'ballerine', 'hb-o2', 'Flacons de vernis') + ongle('h3', 'carre', 'hb-o3', 'Ongles vernis en gros plan') + '</div></div></section>';
  } else if (disp === 'c') {
    heros = '<section class="heros hc"><div class="h-txt">' + pill + nomH + '<p class="accroche rv">' + e(accroche) + '</p>' + bts + '</div>' +
      '<div class="hc-vis"><div class="eventail" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { var t = TEINTES[(PAL_T.concat([12, 10, 8]))[i]]; return '<span class="ev-c" style="--i:' + (i - 3) + '">' + capsule(t, ORDRE_F[i % 4], i === 3 ? 'chrome' : 'brillant') + '</span>'; }).join('') + '</div>' +
      ongle('h1', 'ballerine', 'hc-o', 'Mains aux ongles vernis', true) + ongle('h2', 'rond', 'hc-o2', 'Flacons de vernis') + '</div></section>';
  } else {
    heros = '<section class="heros ha">' + coulure('ha-coul', 6, 200, true) + '<div class="h-txt">' + pill + nomH + '<p class="accroche rv">' + e(accroche) + '</p>' + bts + '</div>' +
      '<div class="ha-vis">' + ongle('h1', 'amande', 'ha-o1', 'Mains aux ongles vernis', true) + ongle('h2', 'rond', 'ha-o2', 'Flacons de vernis') + '</div></section>';
  }

  var swAccueil = '<section class="sw-acc dom"><div class="sw-acc-t">' + lab('La carte') + '<h2 class="t rv">Une teinte, une forme, <em>une tenue</em>.</h2>' +
    '<p class="rv">' + (domicile ? 'Tout se fait chez vous, sur une table, à la lumière de la lampe.' : 'Chaque prestation, avec ce qu’elle dure en séance et ce qu’elle tient ensuite.') + '</p>' + bt('Toute la carte', 'carte', 'plein rv') + '</div>' +
    '<ul class="sw-acc-l">' + presta.map(function (k, i) {
      var t = teinteDe(i);
      return '<li class="rv" style="--d:' + (i * 0.08) + 's"><a href="#carte" data-page-lien="carte" data-cible="c-' + k + '" class="swl' + (clair(t.c) ? ' sombre' : '') + '">' + trace(t, 'swl-tr') + '<b>' + P[k].t + '</b><small>' + P[k].tenue + '</small></a></li>';
    }).join('') + '</ul></section>';

  var nuancierAcc = '<section class="nu-acc laque dom">' + coulure('nu-coul', 9, 120) + '<div class="nu-acc-g"><div class="nu-acc-t">' + lab('Le nuancier', 'sur') +
    '<h2 class="t rv">Choisissez la teinte, <em>la main se vernit</em>.</h2><p class="rv">Teinte, forme, finition : composez vos ongles avant le rendez-vous.</p>' +
    bt('Ouvrir le nuancier', 'rdv', 'clair rv') + '</div><div class="nu-acc-c" aria-hidden="true">' +
    [0, 1, 2, 3, 4].map(function (i) { return '<span class="nc" style="--i:' + i + '">' + capsule(teinteDe(i), ORDRE_F[i % 4], ['brillant', 'french', 'chrome', 'mat', 'brillant'][i]) + '<i>' + teinteDe(i).n + '</i></span>'; }).join('') +
    '</div></div></section>';

  var hygAcc = '<section class="hy-acc dom">' + cadre('hyg', 'hy-ph rv', 'Table de manucure préparée') + '<div class="hy-t">' + lab('Propre, tout simplement') +
    '<h2 class="t rv">Du matériel désinfecté, <em>des limes neuves</em>.</h2>' +
    '<p class="rv">Les outils sont nettoyés et désinfectés entre deux clientes, les limes et polissoirs servent une seule fois. Ça ne se voit pas sur la photo, mais ça compte.</p>' +
    '<p class="rv">' + bt('Tenue et conseils d’entretien', 'tenue', 'lien') + '</p></div></section>';

  var lieuAcc = '<section class="li-acc dom"><div class="li-g"><div class="li-t">' + lab(domicile ? 'À domicile' : 'Le salon') +
    '<h2 class="t rv">' + (domicile ? 'Je viens <em>chez vous</em>.' : 'Au salon, <em>' + e(ville) + '</em>.') + '</h2>' +
    (domicile ? '<p class="rv">' + (communes.length ? 'À ' + e(ville) + ' et autour : ' + e(communes.slice(0, 6).join(', ')) + (communes.length > 6 ? '…' : '.') : 'À ' + e(ville) + ' et dans les communes autour. ' + ici('Ici, les communes où vous vous déplacez.')) + '</p>'
      : '<p class="rv">' + (F.adresse ? e(F.adresse) : ici('Ici, votre adresse')) + '</p><p class="rv">' + (horaires.length ? e(horaires[0]) + (horaires.length > 1 ? '…' : '') : ici('Ici, vos horaires')) + '</p>') +
    '<p class="rv">' + bt(domicile ? 'Comment ça se passe' : 'Adresse et horaires', 'lieu', 'lien') + '</p></div>' +
    '<a class="ig rv" ' + (instaUrl ? 'href="' + instaUrl + '" target="_blank" rel="noopener"' : 'href="#rdv" data-page-lien="rdv"') + '>' + ongle('insta', 'ballerine', 'ig-ph', 'Ongles vernis') +
    '<span class="ig-t"><small>' + (instaUrl ? 'Les dernières poses, sur Instagram' : 'Votre Instagram ici') + '</small><b>' + (insta ? '@' + e(insta).replace(/([._])/g, '$1<wbr>') : ici('@votre.<wbr>compte')) + '</b></span></a></div></section>';

  CONTENUS.accueil = heros + swAccueil + nuancierAcc + hygAcc + lieuAcc;

  /* ---------------- la carte : chaque prestation est un coup de pinceau ---------------- */
  var formesCarte = ['amande', 'ballerine', 'carre', 'rond'];
  CONTENUS.carte = '<section class="tete-p dom">' + lab('La carte') + '<h1 class="t geant brille rv">' + titreMots('Ce que je pose') + '</h1>' +
    '<p class="intro rv">' + presta.length + ' prestations, ' + (domicile ? 'à domicile.' : 'au salon.') + ' Les durées sont celles d’une séance habituelle ; le temps exact dépend de vos ongles et de ce que vous choisissez.</p>' +
    '<nav class="ct-nav rv" aria-label="Les prestations">' + presta.map(function (k, i) { return '<a href="#carte" data-cible="c-' + k + '" style="--c:' + teinteDe(i).c + '">' + P[k].t + '</a>'; }).join('') + '</nav></section>' +
    presta.map(function (k, i) {
      var t = teinteDe(i), p = P[k];
      return '<article class="sw dom' + (i % 2 ? ' inv' : '') + '" id="c-' + k + '">' +
        '<div class="sw-tr' + (clair(t.c) ? ' sombre' : '') + '">' + trace(t, 'sw-svg') + '<h2 class="t">' + p.t + '</h2><span class="sw-nom">' + t.n + '</span></div>' +
        '<div class="sw-c"><p class="sw-d rv">' + p.d + '</p>' +
        '<dl class="sw-i rv"><div><dt>Tenue</dt><dd>' + p.tenue + '</dd></div><div><dt>En séance</dt><dd>' + p.seance + '</dd></div></dl>' +
        '<ul class="sw-l">' + p.l.map(function (l, j) { return '<li class="rv"><span>' + l + '</span>' + (j === 0 ? ici('Ici, vos tarifs') : '<i class="vide" aria-label="tarif à venir"></i>') + '</li>'; }).join('') + '</ul></div>' +
        ongle('p-' + k, formesCarte[i % 4], 'sw-ph rv', p.t) + '</article>';
    }).join('') +
    '<section class="ct-fin dom"><p class="t rv">Une envie qui n’est pas sur la carte ?</p>' + bt('Composer ma demande', 'rdv', 'plein rv') + '</section>';

  /* ---------------- nail art (ou inspirations) ---------------- */
  var galerie = [];
  ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'].forEach(function (s) { if (src(s)) galerie.push(s); });
  var formesG = ['amande', 'ballerine', 'rond', 'carre', 'amande', 'rond', 'ballerine', 'carre'];
  var plusVos = VOS.slice(ORDRE_VOS.length);
  var FIN_P = [
    ['Brillant', 'brillant', 'Le classique, qui renvoie la lumière comme un miroir.'],
    ['Mat', 'mat', 'Velouté, sans reflet : très chic sur les teintes sombres.'],
    ['Chrome', 'chrome', 'Une poudre polie sur le gel : l’effet métal.'],
    ['French', 'french', 'La pointe soulignée, en blanc ou en couleur.'],
    ['Baby boomer', 'babyboomer', 'Du rose au blanc, sans démarcation.'],
    ['Aura', 'aura', 'Une couleur qui irradie du centre de l’ongle.']
  ];
  function capsuleSpeciale(f, t) {
    if (f === 'babyboomer') return capsule({ c: '#F7F1EE', s: '#E9C9C2' }, 'amande', 'brillant').replace('<rect x="-62" y="-140" width="124" height="160" fill="url(#g-bord)"/>', '<rect x="-62" y="-60" width="124" height="80" fill="#EAB8B0" opacity=".75"/><rect x="-62" y="-140" width="124" height="160" fill="url(#g-bord)"/>');
    if (f === 'aura') return capsule({ c: '#F4E6F0', s: '#E2CBE0' }, 'amande', 'brillant').replace('<ellipse', '<ellipse cx="0" cy="-58" rx="34" ry="46" fill="' + t.c + '" opacity=".8" style="filter:blur(10px)"/><ellipse');
    return capsule(t, 'amande', f);
  }
  CONTENUS.nailart = '<section class="tete-p dom">' + lab(aNailart ? 'Nail art' : 'Inspirations') + '<h1 class="t geant brille rv">' + titreMots(aNailart ? 'Au pinceau' : 'Idées de pose') + '</h1>' +
    '<p class="intro rv">' + (aNailart ? 'Un détail sur un ongle ou un motif sur les dix : on choisit ensemble, à partir d’une photo, d’une couleur, d’une envie.' : 'Teintes, formes, finitions : de quoi trouver ce qui vous ressemble avant le rendez-vous.') + '</p></section>' +
    '<section class="pres dom"><div class="pres-t">' + lab('Les finitions') + '<h2 class="t rv">Six manières de <em>briller</em>, ou pas.</h2></div><ul class="pres-l">' +
    FIN_P.map(function (f, i) { return '<li class="rv" style="--i:' + i + ';--d:' + (i * 0.07) + 's">' + capsuleSpeciale(f[1], teinteDe(i)) + '<b>' + f[0] + '</b><span>' + f[2] + '</span></li>'; }).join('') + '</ul></section>' +
    '<section class="idee laque dom">' + coulure('idee-coul', 7, 110) + '<div class="idee-g"><h2 class="t rv">Une idée vue sur Instagram ?</h2><p class="rv">Montrez-la. Elle est adaptée à la longueur de vos ongles, à votre peau, à votre quotidien : un motif qui vous va, pas une copie qui gêne.</p>' + bt('Composer ma demande', 'rdv', 'clair rv') + '</div></section>' +
    '<section class="gal dom">' + lab(VOS.length ? 'Mes réalisations' : 'En images') + '<div class="gal-g">' +
    galerie.map(function (s, i) { return ongle(s, formesG[i % formesG.length], 'gal-o rv go' + (i % 4), 'Ongles vernis, nail art', false, true); }).join('') +
    plusVos.map(function (v, i) { return '<figure class="ph ongle-f f-' + formesG[(i + 2) % 8] + ' gal-o rv vos go' + (i % 4) + '"><img src="' + v.f + '" alt="Réalisation" loading="lazy" decoding="async"></figure>'; }).join('') +
    '</div>' + (illu && !VOS.length ? '<p class="note rv">Photos d’illustration, à remplacer par les vôtres.</p>' : '') + '</section>';

  /* ---------------- tenue et soin ---------------- */
  var SEMAINES = [
    'Le jour de la pose : la couleur va de la cuticule à la pointe, sans un manque.',
    'Une semaine : rien ne se voit, tout tient.',
    'Deux semaines : un fin liseré apparaît à la base. Un semi-permanent arrive au bout de sa course.',
    'Trois semaines : la repousse se voit. C’est le bon moment pour un remplissage.',
    'Quatre semaines : l’ongle a pris environ 3 mm, le poids part vers la pointe et le risque de casse augmente.',
    'Cinq semaines : on ne force plus. Remplissage ou dépose, sans arracher.'
  ];
  var DUREES = [['Vernis classique', 0.6, 1.2, true]];
  if (presta.indexOf('semi') >= 0 || !presta.length) DUREES.push(['Semi-permanent', 2, 3]);
  if (presta.indexOf('gel') >= 0 || presta.indexOf('capsules') >= 0 || presta.indexOf('remplissage') >= 0) DUREES.push([presta.indexOf('capsules') >= 0 ? 'Gel ou capsules' : 'Gel', 3, 4]);
  if (presta.indexOf('pedicure') >= 0) DUREES.push(['Semi-permanent aux pieds', 3.5, 5]);
  var CONSEILS = [
    ['Des gants pour la vaisselle et le ménage', 'L’eau chaude et les produits ménagers sont les premiers ennemis de la tenue.'],
    ['Une goutte d’huile sur les cuticules', 'Le soir, en massant : la peau reste souple et l’ongle pousse mieux.'],
    ['Vos ongles ne sont pas des outils', 'Pour ouvrir une canette ou décoller une étiquette, prenez une pièce ou des ciseaux.'],
    ['Un ongle qui se soulève, on ne le gratte pas', 'Prévenez plutôt : il se répare en quelques minutes, sans abîmer l’ongle dessous.'],
    ['Pas de dépose à la pince', 'Arracher le gel arrache aussi une couche d’ongle. La dépose se fait en douceur.'],
    ['De la crème pour les mains, souvent', 'Des mains nourries, c’est une couleur qui reste belle plus longtemps.']
  ];
  var pousseSvg = '<svg class="po-svg" viewBox="-90 -170 180 250" aria-hidden="true"><defs><linearGradient id="po-peau" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E3AE98"/><stop offset=".5" stop-color="#F2CDBB"/><stop offset="1" stop-color="#D99F88"/></linearGradient>' +
    '<linearGradient id="po-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--n1)"/><stop offset="1" style="stop-color:var(--n2)"/></linearGradient></defs>' +
    '<path d="M-74,80 L-74,-30 C-74,-92 -40,-118 0,-118 C40,-118 74,-92 74,-30 L74,80 Z" fill="url(#po-peau)"/>' +
    '<g transform="translate(0,14) scale(1.05,1.02)"><g clip-path="url(#o-amande)"><rect x="-62" y="-140" width="124" height="160" fill="#F1CFC4"/><rect x="-62" y="-140" width="124" height="34" fill="#FBF1EC" opacity=".9"/>' +
    '<g class="po-v"><rect x="-62" y="-200" width="124" height="208" fill="url(#po-v)"/><ellipse cx="-20" cy="-62" rx="9" ry="36" fill="#fff" opacity=".5"/><ellipse cx="17" cy="-98" rx="5" ry="9" fill="#fff" opacity=".55"/></g>' +
    '<rect x="-62" y="-140" width="124" height="160" fill="url(#g-bord)"/></g></g>' +
    '<path d="M-56,10 C-40,24 40,24 56,10" stroke="#C98B76" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  var tPrinc = teinteDe(0);
  CONTENUS.tenue = '<section class="tete-p dom">' + lab('Tenue et soin') + '<h1 class="t geant brille rv">' + titreMots('Faire durer la couleur') + '</h1>' +
    '<p class="intro rv">Ce que tient une pose, pourquoi on revient, et les petits gestes qui font durer la couleur.</p></section>' +
    '<section class="po dom" style="--n1:' + tPrinc.c + ';--n2:' + tPrinc.s + '"><div class="po-vis">' + pousseSvg + '<p class="po-sem" aria-hidden="true"><b>0</b> semaine</p></div><div class="po-t">' + lab('L’ongle pousse') +
    '<h2 class="t rv">L’ongle pousse, <em>le vernis le suit</em>.</h2><p class="rv">Un ongle de main pousse d’environ 3 mm par mois. La couleur monte avec lui, et laisse peu à peu un espace à la base. Faites glisser les semaines.</p>' +
    '<label class="po-r rv"><span class="vh">Semaines après la pose</span><input type="range" min="0" max="5" step="1" value="0" id="po-range"></label>' +
    '<div class="po-sems rv" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<button type="button" tabindex="-1" data-s="' + i + '">' + (i ? i + ' sem.' : 'Pose') + '</button>'; }).join('') + '</div>' +
    '<p class="po-msg rv" aria-live="polite">' + SEMAINES[0] + '</p><p class="po-date rv"></p></div></section>' +
    '<section class="du dom">' + lab('Combien de temps ça tient') + '<h2 class="t rv">En semaines, <em>à peu près</em>.</h2><div class="du-g" role="list">' +
    '<div class="du-axe" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<span style="--x:' + (i / 6) + '">' + i + '</span>'; }).join('') + '</div>' +
    DUREES.map(function (d, i) { var t = teinteDe(i + 1); return '<div class="du-l rv" role="listitem" style="--a:' + (d[1] / 6) + ';--b:' + (d[2] / 6) + ';--c:' + t.c + ';--s:' + t.s + ';--d:' + (i * 0.12) + 's"><b>' + d[0] + '</b><span class="du-b" aria-label="de ' + String(d[1]).replace('.', ',') + ' à ' + d[2] + ' semaines"><i></i></span><small>' + (d[3] ? 'une semaine environ' : String(d[1]).replace('.5', ' et demie') + ' à ' + d[2] + ' semaines') + '</small></div>'; }).join('') +
    '</div><p class="note rv">Selon vos ongles, votre peau et votre quotidien : les mains dans l’eau toute la journée n’ont pas la même tenue.</p></section>' +
    '<section class="hy laque dom">' + coulure('hy-coul', 8, 110) + '<div class="hy-g">' + cadre('hyg2', 'hy2-ph rv', 'Outils de manucure') + '<div><h2 class="t rv">L’hygiène, sans discours.</h2><ul class="hy-l">' +
    ['Mains lavées avant chaque pose, table nettoyée', 'Pinces, repousse-cuticules et embouts désinfectés entre deux clientes', 'Limes et polissoirs neufs, utilisés une seule fois', 'Des produits de pose qui viennent de fournisseurs pour professionnels'].map(function (t) { return '<li class="rv">' + t + '</li>'; }).join('') +
    '</ul></div></div></section>' +
    '<section class="cs dom"><div class="cs-t">' + lab('Entre deux rendez-vous') + '<h2 class="t rv">Six gestes <em>qui font durer</em>.</h2>' + cadre('tenue', 'cs-ph rv', 'Soin des mains') + '</div><ul class="cs-l">' +
    CONSEILS.map(function (c, i) { return '<li class="rv">' + capsule(teinteDe(i), ORDRE_F[i % 4], 'brillant', 'cs-o') + '<div><b>' + c[0] + '</b><span>' + c[1] + '</span></div></li>'; }).join('') + '</ul></section>';

  /* ---------------- le salon, ou à domicile ---------------- */
  var JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var horBloc = horaires.length
    ? '<ul class="hor">' + horaires.map(function (h) { var m = String(h).split(/\s*:\s+/); return '<li><b>' + e(m[0]) + '</b><span>' + e(m.slice(1).join(' : ')) + '</span></li>'; }).join('') + '</ul>'
    : '<ul class="hor vide-h">' + JOURS.map(function (j) { return '<li><b>' + j + '</b><span><i class="vide"></i></span></li>'; }).join('') + '</ul><p class="note">' + ici('Ici, vos horaires') + ', jour par jour.</p>';
  var contact = '<div class="co">' + (tel ? '<a class="co-tel" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '<span class="co-tel">' + ici('Ici, votre téléphone') + '</span>') +
    (mail ? '<a class="co-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</div>';
  if (domicile) {
    CONTENUS.lieu = '<section class="tete-p dom">' + lab('À domicile') + '<h1 class="t geant brille rv">' + titreMots('Chez vous') + '</h1>' +
      '<p class="intro rv">La table du salon devient un poste de pose : une lampe, des limes neuves, les flacons, et une heure pour vous.</p></section>' +
      '<section class="zo laque dom">' + coulure('zo-coul', 7, 120) + '<div class="zo-g">' + lab('Où je me déplace', 'sur') + '<p class="zo-v t rv">' + e(ville) + '</p>' +
      '<ul class="zo-l">' + (communes.length ? communes.map(function (c) { return '<li class="rv">' + e(c) + '</li>'; }).join('') : '<li class="rv">' + ici('Ici, les communes autour') + '</li>') + '</ul></div></section>' +
      '<section class="va dom"><div class="va-b">' + cadre('dom1', 'va-ph rv', 'Le matériel de pose') + '<h2 class="t rv">Dans <em>ma valise</em></h2><ul class="va-l">' +
      ['La lampe de pose', 'Les gels, vernis et semi-permanents', 'Limes et polissoirs neufs, pour vous', 'Les outils désinfectés, dans leur pochette', 'Serviette, coussin, tout le confort'].map(function (t) { return '<li class="rv">' + t + '</li>'; }).join('') + '</ul></div>' +
      '<div class="va-b">' + cadre('dom2', 'va-ph rv', 'Des mains au soin') + '<h2 class="t rv">Chez vous, <em>il faut</em></h2><ul class="va-l">' +
      ['Une table et deux chaises', 'Une prise électrique pour la lampe', 'De la lumière, près d’une fenêtre si possible', 'Une heure à une heure et demie au calme'].map(function (t) { return '<li class="rv">' + t + '</li>'; }).join('') + '</ul></div></section>' +
      '<section class="ho dom"><div>' + lab('Les disponibilités') + '<h2 class="t rv">Quand passer <em>chez vous</em>.</h2>' + horBloc + '</div><div>' + lab('Me joindre') + contact + bt('Composer ma demande', 'rdv', 'plein') + '</div></section>';
  } else {
    CONTENUS.lieu = '<section class="tete-p dom">' + lab('Le salon') + '<h1 class="t geant brille rv">' + titreMots('L’adresse') + '</h1>' +
      '<p class="intro rv">Une table, une lampe, des flacons rangés par couleur : on s’assoit, on pose les mains, et on prend son temps.</p></section>' +
      '<section class="sa dom">' + ongle('sal1', 'rond', 'sa-ph1 rv', 'Le salon') + '<div class="sa-i">' + lab('Venir') + '<p class="sa-adr t rv">' + (F.adresse ? e(F.adresse) : ici('Ici, votre adresse')) + '</p><p class="rv">' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' +
      contact + '<div class="plan rv" aria-label="Plan d’accès à venir">' + coulure('plan-coul', 5, 60) + '<span>' + ici('Ici, le plan d’accès') + '</span></div></div></section>' +
      '<section class="ho dom"><div>' + lab('Les horaires') + '<h2 class="t rv">Quand <em>venir</em>.</h2>' + horBloc + '</div><div class="am">' + cadre('sal2', 'am-ph rv', 'Le poste de pose') + cadre('sal3', 'am-ph rv', 'Les flacons') + '</div></section>';
  }

  /* ---------------- rendez-vous : le nuancier ---------------- */
  /* La main (photo dos-01, 1600 x 1067) et ses 8 ongles, mesurés sur la photo : cuticule (x, y), pointe (x, y), largeur. */
  var ONGLES = [[697, 405, 652, 447, 33], [725, 483, 692, 522, 30], [773, 515, 740, 547, 31], [870, 523, 832, 550, 35], [863, 728, 878, 788, 43], [950, 780, 963, 847, 50], [1040, 767, 1060, 833, 52], [1123, 700, 1140, 763, 50]];
  var LONG = { amande: 1, carre: 1.02, ballerine: 1, rond: 1.04 };
  function ongleMain(o, i) {
    var L = Math.sqrt((o[2] - o[0]) * (o[2] - o[0]) + (o[3] - o[1]) * (o[3] - o[1]));
    var th = Math.atan2(o[2] - o[0], -(o[3] - o[1])) * 180 / Math.PI;
    return '<g class="no" data-l="' + (L / 100).toFixed(3) + '" data-w="' + (o[4] / 100).toFixed(3) + '" transform="translate(' + o[0] + ' ' + o[1] + ') rotate(' + th.toFixed(1) + ') scale(' + (o[4] / 100).toFixed(3) + ' ' + (L / 100).toFixed(3) + ')" style="--i:' + i + '">' +
      '<g class="no-c" clip-path="url(#o-amande)"><rect class="no-a" x="-62" y="-140" width="124" height="160" fill="url(#nu-a)"/><rect class="no-n" x="-62" y="-140" width="124" height="160" fill="url(#nu-n)"/>' +
      '<path class="no-fr" d="M-62,-140 L62,-140 L62,-84 C30,-100 -30,-100 -62,-84 Z"/>' +
      '<rect class="no-ch" x="-62" y="-140" width="124" height="160" fill="url(#g-chrome)"/><rect class="no-ch2" x="-62" y="-140" width="124" height="160" fill="url(#g-chrome2)"/>' +
      '<rect class="no-mat" x="-62" y="-140" width="124" height="160" fill="#fff"/><g class="no-gl"><ellipse cx="-20" cy="-62" rx="9" ry="36" fill="#fff" opacity=".5"/><ellipse cx="17" cy="-98" rx="5" ry="9" fill="#fff" opacity=".6"/></g>' +
      '<rect x="-62" y="-140" width="124" height="160" fill="url(#g-bord)"/></g></g>';
  }
  var t0 = PAL === 'chrome' ? 11 : PAL_T[0];
  var main = '<svg class="nu-main fin-' + (PAL === 'chrome' ? 'chrome' : 'brillant') + '" viewBox="590 340 640 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Une main dont les ongles prennent la teinte choisie" style="--a1:' + TEINTES[t0].c + ';--a2:' + TEINTES[t0].s + ';--n1:' + TEINTES[t0].c + ';--n2:' + TEINTES[t0].s + '">' +
    '<defs><linearGradient id="nu-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a1)"/><stop offset="1" style="stop-color:var(--a2)"/></linearGradient>' +
    '<linearGradient id="nu-n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--n1)"/><stop offset="1" style="stop-color:var(--n2)"/></linearGradient></defs>' +
    '<image href="../_commun/photos/dos-01.webp" x="0" y="0" width="1600" height="1067"/>' + ONGLES.map(ongleMain).join('') + '</svg>';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JC = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var JL = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var auj = new Date(); auj.setHours(12, 0, 0, 0);
  var jours = [];
  for (var dj = 1; jours.length < 12 && dj < 20; dj++) { var dd = new Date(auj.getTime() + dj * 864e5); if (dd.getDay() !== 0) jours.push(dd); }
  var MOMENTS = ['Le matin', 'Le midi', 'L’après-midi', 'En fin de journée'];
  var FAQ = [
    ['Combien de temps dure un rendez-vous ?', 'Une heure environ pour un semi-permanent, une heure et demie à deux heures pour une pose gel ou capsules. Le nail art ajoute un peu de temps selon le motif.'],
    ['Je peux venir avec une photo ?', 'Oui, c’est même le plus simple. Envoyez-la avec votre demande : elle sera adaptée à vos ongles.'],
    ['Mes ongles sont courts, abîmés ou rongés : c’est possible ?', 'Souvent, oui. On regarde vos ongles au premier rendez-vous et on choisit la pose qui les respecte, quitte à commencer par un soin.'],
    ['Et si un ongle casse ou se soulève ?', 'Prévenez sans attendre et ne le grattez pas : un ongle se répare vite, et on vous dit comment faire en attendant.'],
    ['Comment annuler ou déplacer ?', 'Par message ou par téléphone, dès que possible : le créneau pourra servir à quelqu’un d’autre.']
  ];
  CONTENUS.rdv = '<section class="tete-p dom">' + lab('Rendez-vous') + '<h1 class="t geant brille rv">' + titreMots('Le nuancier') + '</h1>' +
    '<p class="intro rv">Choisissez la teinte, la forme et la finition : la main se vernit. Puis la prestation et le jour, et envoyez la demande.</p></section>' +
    '<section class="nu dom"><div class="nu-vis"><div class="nu-cadre">' + main + '<div class="nu-reflet" aria-hidden="true"></div></div>' +
    '<p class="nu-res" aria-live="polite"><b id="nu-nom">' + TEINTES[t0].n + '</b><span id="nu-det">amande, ' + (PAL === 'chrome' ? 'chrome' : 'brillant') + '</span></p><p class="note">Photo d’illustration.</p></div>' +
    '<form class="nu-f" id="nu-f" novalidate>' +
    '<fieldset class="q"><legend>La teinte</legend><div class="nu-t">' + TEINTES.map(function (t, i) { return '<button type="button" class="te" data-t="' + i + '" aria-pressed="' + (i === t0) + '" title="' + t.n + '">' + capsule(t, 'amande', 'brillant') + '<span>' + t.n + '</span></button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q"><legend>La forme</legend><div class="nu-fo">' + ORDRE_F.map(function (f, i) { return '<button type="button" class="fo" data-f="' + f + '" aria-pressed="' + (i === 0) + '">' + capsule({ c: '#EED3CB', s: '#D7AFA3' }, f, 'brillant') + '<span>' + FORMES[f].n + '</span></button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q"><legend>La finition</legend><div class="puces">' + Object.keys(FINITIONS).map(function (k) { return '<button type="button" class="pu fi" data-fi="' + k + '" aria-pressed="' + (k === (PAL === 'chrome' ? 'chrome' : 'brillant')) + '">' + FINITIONS[k] + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q"><legend>La prestation</legend><div class="puces">' + presta.map(function (k) { return '<button type="button" class="pu pr" data-p="' + k + '" aria-pressed="false">' + P[k].t + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q"><legend>Le jour souhaité</legend><div class="jours">' + jours.map(function (d, i) { return '<button type="button" class="jr" data-j="' + i + '" aria-pressed="false"><small>' + JC[d.getDay()] + '</small><b>' + d.getDate() + '</b></button>'; }).join('') +
    '<button type="button" class="jr pi" data-j="-1" aria-pressed="false"><small>jour</small><b>Peu importe</b></button></div></fieldset>' +
    '<fieldset class="q"><legend>Le moment</legend><div class="puces">' + MOMENTS.map(function (m, i) { return '<button type="button" class="pu mo" data-m="' + i + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="q ch"><label for="nu-prenom">Votre prénom</label><input id="nu-prenom" type="text" autocomplete="given-name" maxlength="40"></div>' +
    '<div class="q ch"><label for="nu-mot">Un mot <small>facultatif : une photo d’inspiration à venir, une question</small></label><textarea id="nu-mot" rows="2" maxlength="300"></textarea></div>' +
    '<div class="nu-env laque"><p class="lab sur">Votre demande</p><p class="nu-msg" id="nu-msg"></p><div class="nu-bts">' +
    (mobile ? '<a class="bt clair" id="nu-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt ' + (mobile ? 'trait' : 'clair') + '" id="nu-mail" href="#">Envoyer par e-mail</a>' : '') +
    (!mobile && !mail ? (fixe ? '<a class="bt clair" href="tel:' + telUrl(fixe) + '">Appeler le ' + telFr(fixe) + '</a>' : '<span class="ici">Ici, votre numéro ou votre e-mail</span>') : '') +
    '</div></div></form></section>' +
    '<section class="faq dom">' + lab('Questions fréquentes') + '<div class="faq-l">' + FAQ.map(function (q) { return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>';

  /* ================= la page entière ================= */
  var PLUS = ['Les collections de saison', 'La carte cadeau', 'Les ongles de mariée', 'Vos avis clientes', 'Les nouveautés couleur', 'Les formations'];
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var credits = (F.credits || []).join(', ');
  var ouvActive = H.classList.contains('ouverture-active') && !calme;
  document.body.insertAdjacentHTML('afterbegin', DEFS +
    '<div class="apercu"><a class="kz-a" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil" data-page-lien="accueil"><b>' + e(nom) + '</b><small>' + e(metierLigne) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' + bt('Rendez-vous', 'rdv', 'plein petit') +
    '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<nav class="menu laque" id="menu" aria-label="Menu" hidden><div class="menu-l">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '" style="--i:' + i + '">' + p[1] + '</a>'; }).join('') + '</div>' +
    '<div class="menu-b">' + (tel ? '<a class="bt clair" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '') + '<button class="bt trait" type="button" id="menu-f">Fermer</button></div></nav>' +
    '<main id="contenu" tabindex="-1">' + ids.map(function (id) { return '<div class="page" data-page="' + id + '">' + CONTENUS[id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied laque">' + coulure('pied-coul fond', 9, 120) +
    '<div class="pied-g"><div class="pied-n"><p class="t">' + e(nom) + '</p><p>' + e(metierLigne) + ' ' + e(ouLigne) + '</p>' +
    (tel ? '<p><a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></p>' : '') + (mail ? '<p><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    (instaUrl ? '<p><a href="' + instaUrl + '" target="_blank" rel="noopener">Instagram @' + e(insta) + '</a></p>' : '') + '</div>' +
    '<div class="pied-p"><p class="lab sur">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-plus"><p class="lab sur">Votre site peut avoir autant de pages que vous voulez</p><ul>' + PLUS.map(function (t) { return '<li>+ ' + t + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="pied-bas"><p class="cred">' + (credits ? 'Photos : ' + e(credits) + ' (Pexels).' : '') + (illu ? ' Photos d’illustration, à remplacer par les vôtres.' : '') + (presta.indexOf('pedicure') >= 0 ? ' Le soin des pieds proposé ici est esthétique.' : '') + '</p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a>' +
    '<p class="mot-k">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>' +
    '<div class="volet" id="volet" aria-hidden="true"><span class="vb"></span><span class="vb"></span><span class="vb"></span><p class="vt t"></p></div>' +
    (ouvActive ? '<div class="ouv" id="ouv" aria-hidden="true"><canvas class="ouv-cv"></canvas><div class="ouv-nom"><p class="ouv-t t">' + e(nom) + '</p><p class="ouv-m">' + e(metierLigne) + ' ' + e(ouLigne) + '</p></div></div>' : ''));

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.1 });
  function versY(y, vite) { if (lenis) lenis.scrollTo(y, { immediate: !!vite, force: true, duration: 1.2 }); else window.scrollTo(0, y); }
  var tete = $('#tete');

  /* Apparitions au défilement : une seule vigie, et l'élément est oublié une fois vu. */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } }); }, { rootMargin: '0px 0px -7% 0px', threshold: 0.01 }) : null;
  function observer() {
    $$('.page.active .rv:not(.vu), .page.active .ph:not(.vu), .page.active .sw:not(.vu), .page.active .coulure:not(.vu), .page.active .du-l:not(.vu), .pied .coulure:not(.vu)').forEach(function (el) {
      if (el.closest('.heros') && !el.classList.contains('coulure')) return;
      if (vigie && !calme) vigie.observe(el); else el.classList.add('vu');
    });
  }
  function lancerHeros(forcer) {
    if (H.classList.contains('ouverture-active') && !forcer) return;
    $$('.page.active .heros').forEach(function (h) { h.classList.add('lance'); });
    $$('.page.active .heros .rv, .page.active .heros .ph, .page.active .heros .coulure, .page.active .tete-p .rv, .page.active .tete-p .ph').forEach(function (el, i) { el.classList.add('vu'); });
    $$('.page.active .brille').forEach(function (b) { b.classList.remove('luit'); void b.offsetWidth; b.classList.add('luit'); });
  }
  $$('.brille').forEach(function (b) { b.addEventListener('mouseenter', function () { b.classList.remove('luit'); void b.offsetWidth; b.classList.add('luit'); }); });

  /* Défilement : la tête se pose sur un fond dès qu'on descend (une seule écriture, quand l'état change). */
  var colle = false;
  function surDefile(sy) { var c = sy > 40; if (c !== colle) { colle = c; tete.classList.toggle('colle', c); } }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else {
    var attendu = false;
    window.addEventListener('scroll', function () { if (attendu) return; attendu = true; requestAnimationFrame(function () { attendu = false; surDefile(window.scrollY); }); }, { passive: true });
  }

  /* ---------------- les pages, et le pinceau qui passe entre deux pages ---------------- */
  var volet = $('#volet'), enCours = false, actuelle = null;
  function activer(id, cible) {
    actuelle = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-page-lien]').forEach(function (a) { var on = a.dataset.pageLien === id && !!a.closest('.nav, .menu-l'); a.classList.toggle('ici-page', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = (id === 'accueil' ? '' : PAGES[ids.indexOf(id)][1] + ', ') + nom + ', ' + minus(metierCourt) + ' ' + ouLigne;
    var el = cible && document.getElementById(cible);
    if (el) { versY(0, true); requestAnimationFrame(function () { versY(el.getBoundingClientRect().top + window.scrollY - 90, true); }); }
    else versY(0, true);
    dessinerCoulures();
    if (lenis) lenis.resize();
    lancerHeros(); observer();
  }
  function aller(id, cible, sansVolet) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    if (id === actuelle && !cible) { versY(0); return; }
    if (id === actuelle && cible) { var el = document.getElementById(cible); if (el) versY(el.getBoundingClientRect().top + window.scrollY - 90); return; }
    if (sansVolet || calme || enCours) { activer(id, cible); return; }
    enCours = true;
    $('.vt', volet).textContent = '';
    volet.classList.remove('sort'); volet.classList.add('entre');
    setTimeout(function () {
      activer(id, cible);
      volet.classList.add('sort');
      setTimeout(function () { volet.classList.remove('entre', 'sort'); enCours = false; }, 900);
    }, 760);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-page-lien]');
    if (!a) return;
    ev.preventDefault();
    fermerMenu();
    var id = a.dataset.pageLien, cible = a.dataset.cible;
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id, cible);
  });
  $$('.ct-nav a').forEach(function (a) { a.addEventListener('click', function (ev) { ev.preventDefault(); var el = document.getElementById(a.dataset.cible); if (el) versY(el.getBoundingClientRect().top + window.scrollY - 90); }); });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  var tRedim = null;
  window.addEventListener('resize', function () { clearTimeout(tRedim); tRedim = setTimeout(dessinerCoulures, 150); });

  /* ---------------- le menu du téléphone ---------------- */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 500); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (!menu.hidden) { fermerMenu(); return; }
    menu.hidden = false; btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    var a = $('a', menu); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 60);
  });
  $('#menu-f').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- l'ongle qui pousse ---------------- */
  var poR = $('#po-range');
  function pousse(s) {
    s = +s; poR.value = s;
    $('.po-v').style.transform = 'translateY(' + (-s * 7.5) + 'px)';
    $('.po-sem b').textContent = s; $('.po-sem').lastChild.textContent = s > 1 ? ' semaines' : ' semaine';
    $('.po-msg').textContent = SEMAINES[s];
    $$('.po-sems button').forEach(function (b) { b.classList.toggle('on', +b.dataset.s === s); });
  }
  if (poR) {
    poR.addEventListener('input', function () { pousse(poR.value); });
    $$('.po-sems button').forEach(function (b) { b.addEventListener('click', function () { pousse(b.dataset.s); }); });
    var d3 = new Date(auj.getTime() + 21 * 864e5), d4 = new Date(auj.getTime() + 28 * 864e5);
    $('.po-date').innerHTML = 'Une pose faite aujourd’hui : remplissage entre le <b>' + d3.getDate() + ' ' + MOIS[d3.getMonth()] + '</b> et le <b>' + d4.getDate() + ' ' + MOIS[d4.getMonth()] + '</b>.';
    pousse(0);
  }

  /* ---------------- le nuancier, qui devient la demande ---------------- */
  var svgMain = $('.nu-main');
  var S = { t: t0, f: 'amande', fi: PAL === 'chrome' ? 'chrome' : 'brillant', p: [], j: null, m: null };
  if (presta.length === 1) S.p = [presta[0]];
  var peinture = null;
  function vernir() {
    if (!svgMain) return;
    var t = TEINTES[S.t];
    clearTimeout(peinture);
    svgMain.classList.remove('peint');
    svgMain.style.setProperty('--n1', t.c); svgMain.style.setProperty('--n2', t.s);
    void svgMain.getBoundingClientRect();
    svgMain.classList.add('peint');
    peinture = setTimeout(function () { svgMain.style.setProperty('--a1', t.c); svgMain.style.setProperty('--a2', t.s); svgMain.classList.remove('peint'); }, calme ? 0 : 1500);
  }
  function former() {
    $$('.no-c', svgMain).forEach(function (g) { g.setAttribute('clip-path', 'url(#o-' + S.f + ')'); });
    vernir();
  }
  function finir() { ['brillant', 'mat', 'chrome', 'french'].forEach(function (k) { svgMain.classList.toggle('fin-' + k, k === S.fi); }); }
  function presser(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[attr] === String(val))); }); }
  $$('.te').forEach(function (b) { b.addEventListener('click', function () { S.t = +b.dataset.t; presser('.te', 't', S.t); vernir(); composer(); }); });
  $$('.fo').forEach(function (b) { b.addEventListener('click', function () { S.f = b.dataset.f; presser('.fo', 'f', S.f); former(); composer(); }); });
  $$('.fi').forEach(function (b) { b.addEventListener('click', function () { S.fi = b.dataset.fi; presser('.fi', 'fi', S.fi); finir(); vernir(); composer(); }); });
  $$('.pr').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.p, i = S.p.indexOf(k); if (i >= 0) S.p.splice(i, 1); else S.p.push(k); b.setAttribute('aria-pressed', String(i < 0)); composer(); }); });
  $$('.jr').forEach(function (b) { b.addEventListener('click', function () { S.j = +b.dataset.j; presser('.jr', 'j', S.j); composer(); }); });
  $$('.mo').forEach(function (b) { b.addEventListener('click', function () { S.m = +b.dataset.m; presser('.mo', 'm', S.m); composer(); }); });
  $$('#nu-prenom, #nu-mot').forEach(function (x) { x.addEventListener('input', composer); });
  presser('.pr', 'p', S.p[0]);
  function composer() {
    var t = TEINTES[S.t];
    var fin = { brillant: 'brillante', mat: 'mate', chrome: 'effet chrome', french: 'en french' }[S.fi];
    $('#nu-nom').textContent = t.n; $('#nu-det').textContent = FORMES[S.f].n.toLowerCase() + ', ' + FINITIONS[S.fi].toLowerCase();
    var ART = { gel: 'une pose gel', capsules: 'des capsules', semi: 'un semi-permanent', remplissage: 'un remplissage', nailart: 'du nail art', manucure: 'une manucure', pedicure: 'une beauté des pieds', depose: 'une dépose' };
    var pr = S.p.length ? S.p.map(function (k) { return ART[k]; }).join(', ').replace(/, ([^,]*)$/, ' et $1') : 'une pose';
    var jour = S.j === null ? '' : S.j < 0 ? ' Le jour m’importe peu' : ' Plutôt le ' + JL[jours[S.j].getDay()] + ' ' + jours[S.j].getDate() + ' ' + MOIS[jours[S.j].getMonth()];
    var mom = S.m === null ? '' : (jour ? ', ' + minus(MOMENTS[S.m]) : ' ' + MOMENTS[S.m]);
    var pn = ($('#nu-prenom').value || '').trim(), mot = ($('#nu-mot').value || '').trim();
    var msg = 'Bonjour, je souhaite un rendez-vous pour ' + pr + ' : ' + t.n.toLowerCase() + ', forme ' + { amande: 'amande', carre: 'carrée', ballerine: 'ballerine', rond: 'ronde' }[S.f] + ', finition ' + fin + '.' +
      (jour || mom ? jour + mom + '.' : '') + (mot ? ' ' + mot : '') + (pn ? ' ' + pn : '') + ' (demande composée sur votre site)';
    $('#nu-msg').textContent = msg;
    var sms = $('#nu-sms'), ml = $('#nu-mail');
    if (sms) sms.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(msg);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous' + (pn ? ', ' + pn : '')) + '&body=' + encodeURIComponent(msg);
  }
  if (svgMain) { finir(); composer(); }
  var nuF = $('#nu-f'); if (nuF) nuF.addEventListener('submit', function (ev) { ev.preventDefault(); });

  /* ---------------- l'ouverture (07/12) : la goutte de vernis ----------------
     Pendant le chargement, une goutte de laque se forme au bord haut de l'écran et grossit. Quand tout est prêt, elle
     tombe, s'écrase et s'étale en une nappe brillante qui couvre l'écran, puis la nappe remonte en laissant couler
     ses gouttes, et découvre l'accueil (dont les coulures arrivent à leur tour). Dessiné image par image (canevas). */
  var depart = (location.hash || '#accueil').slice(1);
  activer(ids.indexOf(depart) >= 0 ? depart : 'accueil', null);
  var ouv = $('#ouv');
  if (ouv) lancerGoutte(); else { H.classList.remove('ouverture-active'); lancerHeros(); }

  function lancerGoutte() {
    if (lenis) lenis.stop();
    var cv = $('.ouv-cv', ouv), cx = cv.getContext('2d'), nm = $('.ouv-nom', ouv);
    var W = innerWidth, Hh = innerHeight, r = Math.min(2, window.devicePixelRatio || 1), petit = W <= 760;
    cv.width = Math.round(W * r); cv.height = Math.round(Hh * r);
    var st = getComputedStyle(H);
    var C = { fond: st.getPropertyValue('--fond').trim(), clair: st.getPropertyValue('--laque-c').trim(), laque: st.getPropertyValue('--laque').trim(), fonce: st.getPropertyValue('--laque2').trim() };
    var gx = W / 2, Rmax = petit ? Math.min(W * 0.17, 72) : Math.min(W * 0.055, Hh * 0.11, 88), yImpact = Hh * 0.58;
    nm.style.top = Math.round(Hh * 0.6) + 'px';
    // les coulures du bord de la nappe : un tirage propre à cette prothésiste
    var g0 = graine(F.slug || 'k') >>> 0;
    var hasard = function () { g0 = (g0 + 0x6D2B79F5) | 0; var t = Math.imul(g0 ^ (g0 >>> 15), 1 | g0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var n = Math.max(4, Math.round(W / (petit ? 80 : 120))), pas = W / n, gouttes = [], Lmax = Hh * 0.2;
    for (var i = 0; i < n; i++) {
      var gw = (petit ? 22 : 30) + hasard() * (petit ? 18 : 26);
      gouttes.push({ cx: pas * i + pas * (0.25 + hasard() * 0.5), w: gw, L: Math.max(gw, (i % 3 === 1 ? 0.75 : 0.25 + hasard() * 0.35) * Lmax) });
    }
    var eDeux = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var eSort = function (x) { return 1 - Math.pow(1 - x, 3); };
    var borne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    function laqueV(y0, y1) { var gr = cx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, C.clair); gr.addColorStop(0.35, C.laque); gr.addColorStop(1, C.fonce); return gr; }
    // la goutte pendue au bord : une ampoule ronde reliée au bord par un col qui s'évase
    function goutte(R, yc, col, haut) {
      var cw = R * col;
      cx.beginPath();
      cx.moveTo(gx - cw - R * 1.1, haut);
      cx.bezierCurveTo(gx - cw * 0.9, haut, gx - cw * 0.55, yc - R * 1.2, gx - R * 0.98, yc - R * 0.2);
      cx.arc(gx, yc, R, Math.PI * 1.06, Math.PI * 1.94, true);
      cx.bezierCurveTo(gx + cw * 0.55, yc - R * 1.2, gx + cw * 0.9, haut, gx + cw + R * 1.1, haut);
      cx.closePath();
      cx.fillStyle = laqueV(haut, yc + R); cx.fill();
    }
    function bulle(R, yc, ey) {
      cx.save(); cx.translate(gx, yc); cx.scale(1 / Math.sqrt(ey), ey);
      cx.beginPath(); cx.arc(0, 0, R, 0, Math.PI * 2); cx.fillStyle = laqueV(-R, R); cx.fill();
      cx.restore();
    }
    function reflet(R, yc, al) {
      cx.save();
      var lu = cx.createRadialGradient(gx - R * 0.32, yc - R * 0.34, 0, gx - R * 0.32, yc - R * 0.34, R * 0.75);
      lu.addColorStop(0, 'rgba(255,255,255,' + (0.42 * al / 0.5) + ')'); lu.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = lu; cx.beginPath(); cx.arc(gx, yc, R, 0, Math.PI * 2); cx.fill();
      cx.globalAlpha = Math.min(1, al * 1.8); cx.fillStyle = '#fff';
      cx.beginPath(); cx.ellipse(gx - R * 0.4, yc - R * 0.32, R * 0.12, R * 0.26, -0.45, 0, Math.PI * 2); cx.fill();
      cx.beginPath(); cx.arc(gx - R * 0.12, yc - R * 0.62, R * 0.06, 0, Math.PI * 2); cx.fill();
      cx.globalAlpha = al * 0.7; cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1.5, R * 0.05); cx.lineCap = 'round';
      cx.beginPath(); cx.arc(gx, yc, R * 0.8, Math.PI * 0.2, Math.PI * 0.62); cx.stroke();
      cx.restore();
    }
    // le bord bas de la nappe, avec ses coulures (même dessin que les coulures du site)
    function nappe(bas, allonge, seul) {
      cx.beginPath(); cx.moveTo(0, -10); cx.lineTo(W, -10); cx.lineTo(W, bas);
      gouttes.slice().reverse().forEach(function (q) {
        var rr = q.w * 0.42, col = q.w * 0.33, y = bas + q.L * allonge;
        cx.lineTo(q.cx + q.w * 1.15, bas);
        cx.quadraticCurveTo(q.cx + q.w * 0.55, bas + 1, q.cx + col, bas + 12);
        cx.bezierCurveTo(q.cx + col, bas + 20, q.cx + col, y - rr * 2, q.cx + rr, y - rr);
        cx.arc(q.cx, y - rr, rr, 0, Math.PI, false);
        cx.bezierCurveTo(q.cx - col, y - rr * 2, q.cx - col, bas + 20, q.cx - col, bas + 12);
        cx.quadraticCurveTo(q.cx - q.w * 0.55, bas + 1, Math.max(0, q.cx - q.w * 1.15), bas);
      });
      cx.lineTo(0, bas); cx.closePath();
      if (seul) { cx.fillStyle = seul; cx.fill(); return; }
      cx.fillStyle = laqueV(bas - Hh, bas + Lmax); cx.fill();
      // les reflets blancs des gouttes
      cx.fillStyle = 'rgba(255,255,255,.42)';
      gouttes.forEach(function (q) { var y = bas + q.L * allonge; cx.beginPath(); cx.ellipse(q.cx - q.w * 0.14, y - q.w * 0.5, q.w * 0.08, q.w * 0.17, 0, 0, Math.PI * 2); cx.fill(); });
      // le lustre de la laque, une bande claire en biais
      var lu = cx.createLinearGradient(0, bas - Hh * 0.5, W, bas);
      lu.addColorStop(0, 'rgba(255,255,255,0)'); lu.addColorStop(0.46, 'rgba(255,255,255,0)'); lu.addColorStop(0.5, 'rgba(255,255,255,.22)'); lu.addColorStop(0.56, 'rgba(255,255,255,0)');
      cx.fillStyle = lu; cx.fillRect(0, Math.max(0, bas - Hh), W, Math.min(Hh, bas));
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ouv.classList.add('ouv-polices'); }); else ouv.classList.add('ouv-polices');
    lancerOuverture({
      el: ouv, duree: 1200, seuil: 0.4,
      images: $$('.page.active .heros img').slice(0, 2),
      rendu: function (a, b) {
        cx.setTransform(r, 0, 0, r, 0, 0);
        cx.clearRect(0, 0, W, Hh);
        // la nappe : elle remonte en coulures dès qu'elle couvre (jamais d'aplat plein qui dure) ; au-dessus de son bord,
        // le fond du chargement (ou la laque), au-dessous, l'accueil
        var xm = borne((b - 0.36) / 0.64), mt = 0.5 * xm + 0.5 * eDeux(xm), basN = Hh + Lmax * 0.5 - (Hh + Lmax * 2.1) * mt, al = 0.8 + 0.7 * mt;
        nappe(basN, al, C.fond);
        // un filet de laque au bord haut : la goutte en pend
        cx.fillStyle = laqueV(0, 8); cx.fillRect(0, 0, W, b > 0 ? 6 * (1 - borne(b / 0.3)) : 6);
        // 1. la goutte se forme et grossit avec le chargement
        var R = Rmax * (0.22 + 0.78 * eSort(a)), ycA = R * 1.25 + 8 + 26 * a;
        if (b < 0.3) {
          var ch = eDeux(borne(b / 0.3)) * eDeux(borne(b / 0.3));
          // le ménisque au bord haut (il reste un instant quand la goutte se détache)
          var men = 1 - borne(b / 0.12);
          if (b === 0) { goutte(R, ycA, 1.15, 0); reflet(R, ycA, 0.5); }
          else {
            goutte(R * 0.55 * (0.3 + 0.7 * men), R * 0.7 * men + 2, 1.1, 0);
            var yc = ycA + (yImpact - ycA) * ch;
            bulle(R, yc, 1 + 0.25 * ch); reflet(R, yc, 0.5);
          }
        }
        // 2. l'impact : la laque s'étale en flaque ronde et brillante, et sa partie basse coule déjà
        if (b >= 0.26) {
          var sp = eSort(borne((b - 0.26) / 0.3)), Rn = R + (Math.hypot(W, Hh) * 1.05) * sp;
          cx.save(); cx.beginPath(); cx.arc(gx, yImpact, Rn, 0, Math.PI * 2); cx.clip();
          nappe(basN, al);
          if (sp < 1) { cx.beginPath(); cx.arc(gx, yImpact, Rn * 0.96, Math.PI * 1.08, Math.PI * 1.42); cx.lineWidth = Math.max(3, Rn * 0.035); cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineCap = 'round'; cx.stroke(); }
          cx.restore();
        }
        // le nom, sous la goutte
        var sn = borne(b / 0.2);
        nm.style.opacity = (borne(a * 2.5) * (1 - sn)).toFixed(3);
        nm.style.transform = 'translate3d(0,' + (sn * 18).toFixed(1) + 'px,0)';
      },
      lance: function () { lancerHeros(true); },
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
})();

/* 10/12, passe qualité : FAQ qui s'ouvrent et se ferment en glissant (plus d'ouverture brutale),
   et espaces insécables devant : ; ? ! » (plus de ponctuation seule en début de ligne au téléphone). */
(function () {
  var SEL = '.faq summary';
  function insecables() {
    if (!document.body) return;
    var tw = document.createTreeWalker(document.body, 4), n, l = [];
    while ((n = tw.nextNode())) l.push(n);
    l.forEach(function (t) {
      if (!t.parentNode || /SCRIPT|STYLE|TEXTAREA/.test(t.parentNode.nodeName)) return;
      var v = t.nodeValue, w = v.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
      if (w !== v) t.nodeValue = w;
    });
  }
  if (document.readyState === 'complete') insecables(); else window.addEventListener('load', insecables);
  setTimeout(insecables, 1600);
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest(SEL);
    if (!s || !s.parentNode || s.parentNode.tagName !== 'DETAILS') return;
    ev.preventDefault();
    var d = s.parentNode;
    if (d._glisse) return;
    var r = d.querySelector(':scope > .acc-r');
    if (!r) { r = document.createElement('div'); r.className = 'acc-r'; r.style.display = 'flow-root'; while (s.nextSibling) r.appendChild(s.nextSibling); d.appendChild(r); }
    d._glisse = true;
    r.style.overflow = 'hidden';
    var fin = function () { r.style.height = ''; r.style.overflow = ''; r.style.transition = ''; r.style.opacity = ''; d.classList.remove('acc-ferme'); d._glisse = false; };
    if (!d.open) {
      d.open = true;
      var h = r.scrollHeight;
      r.style.height = '0px'; r.style.opacity = '0'; r.offsetHeight;
      r.style.transition = 'height .55s cubic-bezier(.25,.8,.25,1), opacity .5s ease .08s';
      r.style.height = h + 'px'; r.style.opacity = '1';
      setTimeout(fin, 580);
    } else {
      d.classList.add('acc-ferme');
      r.style.height = r.scrollHeight + 'px'; r.offsetHeight;
      r.style.transition = 'height .45s cubic-bezier(.4,0,.2,1), opacity .3s ease';
      r.style.height = '0px'; r.style.opacity = '0';
      setTimeout(function () { d.open = false; fin(); }, 470);
    }
  });
})();
